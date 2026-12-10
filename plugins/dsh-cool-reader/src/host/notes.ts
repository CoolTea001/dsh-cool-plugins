/**
 * The note store: one `notes.json` inside each book's directory.
 *
 * A note is a passage plus the mark drawn on it and whatever the reader wrote
 * about it, and it belongs to the book it was made in — which is why it lives
 * beside `meta.json` rather than in a store of its own. Removing a book removes
 * the notes written in it, and a book directory copied to another machine
 * carries its notes with it.
 *
 * Two things this module deliberately does not do:
 *
 * 1. It does not locate a note in a chapter. Offsets are recorded, not verified
 *    against the chapter's current text: a book is immutable once imported
 *    (re-importing the same bytes is refused as a duplicate), so a stored offset
 *    that was right when it was written is still right. The `quote` beside it is
 *    what lets a future format change re-place a note, and it is kept folded so
 *    that comparison is a string comparison.
 * 2. It does not keep a cross-book index. Listing every note walks the book
 *    directories, exactly as the shelf does, so nothing on disk can disagree
 *    with what a list shows.
 *
 * Writes are serialized per book. Two notes added in quick succession — two
 * marks on neighbouring phrases — each read, change and rewrite the same
 * document, and without the queue the second write would silently drop the first.
 */

import {
  MAX_NOTE_CHARS,
  MAX_QUOTE_CHARS,
  NOTE_CONTEXT_CHARS,
  collapseWhitespace,
  isNoteKind,
  type Note,
  type NoteAnchor,
  type NoteDraft,
  type NoteView,
} from '../shared/contract.js'
import { readJson, writeFileAtomic } from './files.js'
import { isBookId, listBooks, readChapter, readMeta } from './library.js'
import { notesPath } from './paths.js'

/** What `notes.json` stores. */
interface NoteFile {
  /** The shape this document was written in, so a later version can migrate it. */
  version: number
  notes: Note[]
}

/** The version this module writes. */
const NOTE_FILE_VERSION = 2

/**
 * The kinds version 1 stored, and the mark each becomes.
 *
 * Version 1 made "a thought" a kind of its own, and writing about an underline
 * upgraded the record into one. A mark is now independent of whether it carries
 * words, so the upgrade has nowhere to live: the two old word-bearing kinds are
 * read as the mark they were drawn as.
 */
const LEGACY_KINDS: Readonly<Record<string, Note['kind']>> = {
  underline: 'underline',
  thought: 'underline',
  qa: 'wavy',
}

/** Whether a value is a note id this plugin would have written. */
export function isNoteId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]{8,32}$/u.test(value)
}

/**
 * One note's id.
 *
 * Random rather than derived from the anchor: two notes may sit on the same
 * passage — an underline and a thought about it — and an id that came from the
 * offset would make the second one overwrite the first.
 */
function newNoteId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Whether a value is an anchor this version can serve.
 *
 * Checked on shape, like every other record this plugin reads back: the file is
 * a plain document under `DSH_HOME`, so an earlier prototype or a hand edit can
 * leave something with other field names, and a record that fails this check is
 * skipped rather than handed to the page where a missing `start` would render as
 * a range over "undefined".
 */
function isAnchor(value: unknown): value is NoteAnchor {
  if (value === null || typeof value !== 'object') return false
  const anchor = value as Record<string, unknown>
  return Number.isInteger(anchor.chapterIndex)
    && Number.isInteger(anchor.start)
    && Number.isInteger(anchor.end)
    && (anchor.start as number) >= 0
    && (anchor.end as number) >= (anchor.start as number)
    && typeof anchor.quote === 'string'
    && typeof anchor.prefix === 'string'
    && typeof anchor.suffix === 'string'
}

/** Whether a stored record is one note this version understands. */
function isNote(value: unknown, bookId: string): value is Note {
  if (value === null || typeof value !== 'object') return false
  const note = value as Record<string, unknown>
  return isNoteId(note.id)
    && note.bookId === bookId
    && isAnchor(note.anchor)
    && typeof note.text === 'string'
    && typeof note.createdAt === 'string'
    && typeof note.updatedAt === 'string'
}

/**
 * Bring one stored record onto this version's kinds.
 *
 * @param value - a record from `notes.json`.
 * @param bookId - the book it was read from.
 * @returns the record as this version reads it, or null when it is unusable.
 */
function migrate(value: unknown, bookId: string): Note | null {
  if (!isNote(value, bookId)) return null
  const kind = (value as { kind: unknown }).kind
  const mapped = typeof kind === 'string' ? LEGACY_KINDS[kind] ?? kind : kind
  if (!isNoteKind(mapped)) return null
  return { ...value, kind: mapped }
}

/**
 * Fold notes that describe exactly the same passage into one.
 *
 * Before a passage was known to carry a single mark, marking the same words
 * twice stored two records. They paint as one line, so the reader sees nothing
 * wrong until they delete it: one record goes and the other keeps drawing the
 * mark, which reads as a delete that did not work.
 *
 * Collapsing here rather than at the point of write heals a document that
 * already carries such pairs — every read is followed by a write on the next
 * edit, and that write stores the folded set.
 *
 * Only identical ranges are folded at this level. Two notes that overlap without
 * matching are a reader's two marks on a shared clause, and telling one from a
 * defect needs the chapter's text to rebuild the merged quote; that decision is
 * {@link collapseOverlaps}'s, which runs where the text is at hand.
 *
 * @param notes - the notes as stored, oldest first.
 * @returns the notes with each passage represented once, in the stored order.
 */
function collapseExactDuplicates(notes: Note[]): Note[] {
  const byPassage = new Map<string, Note>()
  for (const note of notes) {
    const key = `${note.anchor.chapterIndex}:${note.anchor.start}:${note.anchor.end}`
    const kept = byPassage.get(key)
    if (kept === undefined) {
      byPassage.set(key, note)
      continue
    }
    // The last record names the mark the reader is looking at, and the earliest
    // is when they made it; the thought is whichever record actually carries one.
    const latest = note.updatedAt >= kept.updatedAt ? note : kept
    kept.kind = latest.kind
    kept.updatedAt = latest.updatedAt
    if (note.text.length > kept.text.length) kept.text = note.text
    if (note.createdAt < kept.createdAt) kept.createdAt = note.createdAt
  }
  return [...byPassage.values()]
}

/**
 * Read one book's notes, oldest first.
 *
 * A document that is missing or unreadable reads as "no notes": the alternative
 * is a page that refuses to open a book because one record in it is malformed.
 * A version 1 document is migrated as it is read — writing a note rewrites it as
 * the current version — because its kinds named how a passage was marked, which
 * is exactly the value the mark now stores.
 *
 * @param bookId - the book to read.
 */
export async function readNotes(bookId: string): Promise<Note[]> {
  if (!isBookId(bookId)) return []
  const file = await readJson<NoteFile>(notesPath(bookId))
  if (file === null || !Array.isArray(file.notes)) return []
  if (file.version !== NOTE_FILE_VERSION && file.version !== 1) return []
  const notes = file.notes
    .map((note) => migrate(note, bookId))
    .filter((note): note is Note => note !== null)
  return collapseExactDuplicates(notes)
}

/** The tail of each book's note queue, keyed by book id. */
const noteQueues = new Map<string, Promise<unknown>>()

/**
 * Run one read-modify-write of a book's notes with no other one interleaved.
 *
 * Per book, so two books never wait on each other, and the entry is dropped once
 * its work is the last on that chain — the same shape `withMeta` uses for
 * `meta.json`, for the same reason.
 *
 * @param bookId - the book to lock.
 * @param run - receives the current notes and returns the next ones to write.
 * @returns what `run` returned, or null when the book is gone.
 */
async function withNotes<T>(bookId: string, run: (notes: Note[]) => T | Promise<T>): Promise<T | null> {
  if (!isBookId(bookId)) return null
  const previous = noteQueues.get(bookId) ?? Promise.resolve()
  const work = previous.then(async () => {
    const notes = await readNotes(bookId)
    const result = await run(notes)
    const file: NoteFile = { version: NOTE_FILE_VERSION, notes }
    await writeFileAtomic(notesPath(bookId), JSON.stringify(file))
    return result
  })
  // The queue holds a promise that never rejects, so one failed write does not
  // poison the next one's chain.
  const guard = work.catch(() => null)
  noteQueues.set(bookId, guard)
  try {
    return await work
  } finally {
    if (noteQueues.get(bookId) === guard) noteQueues.delete(bookId)
  }
}

/**
 * Attach the book and chapter names a list draws.
 *
 * @param note - the stored record.
 * @param title - the book's current title.
 * @param chapterTitle - the chapter's title, or the record's own fallback.
 */
function toView(note: Note, bookTitle: string, chapterTitle: string): NoteView {
  return { ...note, bookTitle, chapterTitle }
}

/**
 * Read one book's notes with the names a list needs.
 *
 * @param bookId - the book to read.
 * @returns the notes, oldest first.
 */
export async function viewNotesOfBook(bookId: string): Promise<NoteView[]> {
  const meta = await readMeta(bookId)
  if (meta === null) return []
  const notes = await readNotes(bookId)
  return notes
    .map((note) => toView(note, meta.title, chapterTitleOf(meta.outline, note.anchor.chapterIndex)))
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
}

/**
 * Read every note in the library, newest first.
 *
 * The order is the one a notes page wants: the most recent thing written is the
 * thing being looked for. The shelf's own order (most recently opened) would put
 * a book the reader has not annotated above the note they just made.
 *
 * @param bookId - one book to limit the answer to, or undefined for all of them.
 */
export async function listNotes(bookId?: string): Promise<NoteView[]> {
  const books = bookId === undefined
    ? await listBooks()
    : await listBooks().then((all) => all.filter((book) => book.id === bookId))
  const perBook = await Promise.all(books.map(async (book) => {
    // A summary carries no outline, so the chapter names come from the record
    // itself. One read per annotated book: a notes page shows a handful of books
    // and never the whole shelf's worth of chapters.
    const meta = await readMeta(book.id)
    const notes = await readNotes(book.id)
    return notes.map((note) => toView(note, book.title, chapterTitleOf(meta?.outline ?? [], note.anchor.chapterIndex)))
  }))
  return perBook.flat().sort((left, right) => right.createdAt.localeCompare(left.createdAt))
}

/**
 * The title of one chapter.
 *
 * @param outline - the book's outline; a summary from an older Host may carry
 *   none, which is why the caller passes what it has rather than assuming.
 * @param chapterIndex - the chapter to name.
 */
function chapterTitleOf(outline: readonly { chapterIndex: number; title: string }[], chapterIndex: number): string {
  const entry = outline.find((candidate) => candidate.chapterIndex === chapterIndex)
  return entry?.title ?? ''
}

/**
 * Read a note body, or report why it cannot be stored.
 *
 * The limit depends on the kind because the field's job does: a thought is prose
 * about a passage, and a `qa` note's text is the question it answers. An
 * underline carries no text at all.
 *
 * @param kind - the note being written.
 * @param value - what the caller sent.
 * @returns the text to store, or the refusal.
 */
/**
 * Read a note body, or report why it cannot be stored.
 *
 * Every mark may carry words or none: a bare mark says "this passage mattered",
 * and the same mark with a body says what the reader thought of it. An empty one
 * is therefore a mark, not a refusal.
 *
 * @param value - what the caller sent.
 * @returns the text to store, or the refusal.
 */
function noteText(value: unknown): { text: string } | { refusal: string } {
  if (value === undefined || value === null) return { text: '' }
  if (typeof value !== 'string') return { refusal: 'the note must be text' }
  if ([...value].length > MAX_NOTE_CHARS) return { refusal: `the note is longer than ${MAX_NOTE_CHARS} characters` }
  return { text: value.trim() }
}

/**
 * Fold one anchor, or report why it cannot be stored.
 *
 * The offsets are trusted as numbers but bounded by their own consistency: a
 * range that ends before it starts is a note that would draw nothing, and one
 * longer than {@link MAX_QUOTE_CHARS} is a selection of a whole chapter rather
 * than the passage the bar was offered for.
 *
 * @param value - what the caller sent.
 * @param context - the text the note keeps around its quote, which the caller
 *   may not send.
 */
function anchorOf(value: unknown): { anchor: NoteAnchor } | { refusal: string } {
  if (!isAnchor(value)) return { refusal: 'the note has no usable position' }
  const quote = collapseWhitespace(value.quote)
  if (quote === '') return { refusal: 'the note quotes nothing' }
  if ([...quote].length > MAX_QUOTE_CHARS) return { refusal: `the quote is longer than ${MAX_QUOTE_CHARS} characters` }
  return {
    anchor: {
      chapterIndex: value.chapterIndex,
      start: value.start,
      end: value.end,
      quote,
      prefix: collapseWhitespace(value.prefix).slice(-NOTE_CONTEXT_CHARS),
      suffix: collapseWhitespace(value.suffix).slice(0, NOTE_CONTEXT_CHARS),
    },
  }
}

/**
 * Whether two anchors of one chapter share any character.
 *
 * A note's range is half-open, so two ranges that meet exactly — one ending
 * where the next begins — do not overlap: a reader marking two clauses of a
 * sentence back to back asked for two marks, and folding them into one would
 * draw a single line across both.
 *
 * @param left - one range.
 * @param right - the other.
 */
function overlaps(left: NoteAnchor, right: NoteAnchor): boolean {
  return left.chapterIndex === right.chapterIndex
    && left.start < right.end
    && right.start < left.end
}

/**
 * The range covering every one of the given anchors.
 *
 * @param anchors - ranges of one chapter, at least one.
 */
function spanOf(anchors: readonly NoteAnchor[]): { start: number; end: number } {
  return {
    start: Math.min(...anchors.map((anchor) => anchor.start)),
    end: Math.max(...anchors.map((anchor) => anchor.end)),
  }
}

/**
 * Rewrite one note's quote and context to describe its current range.
 *
 * The draft's quote only ever described the words the reader just selected, so
 * it stops being true the moment a write widens the range: the sheet would then
 * quote a passage shorter than the mark it draws. Rebuilding it from the chapter
 * keeps the record honest.
 *
 * @param note - the note to re-describe, changed in place.
 * @param chapterText - the chapter's text.
 */
function requote(note: Note, chapterText: string): void {
  const { start, end } = note.anchor
  note.anchor = {
    ...note.anchor,
    quote: collapseWhitespace(chapterText.slice(start, end)).slice(0, MAX_QUOTE_CHARS),
    prefix: collapseWhitespace(chapterText.slice(Math.max(0, start - NOTE_CONTEXT_CHARS), start)),
    suffix: collapseWhitespace(chapterText.slice(end, end + NOTE_CONTEXT_CHARS)),
  }
}

/**
 * Fold every note of the chapter that overlaps the one just written into it.
 *
 * A passage carries one mark. Selecting the same words again, or a stretch that
 * crosses a mark already there, restates that mark rather than stacking a second
 * one on it: the type of the last write wins, the range becomes the union, and
 * whatever was written about the passage survives — a thought belongs to the
 * words, not to the line drawn under them.
 *
 * The union is transitive (three marks stacked on one sentence overlap in a
 * chain, and the outer two may not touch), so the span grows until no further
 * note joins it.
 *
 * The merge needs the chapter's own text: the surviving note's `quote` has to
 * describe its new, wider range, and the draft's quote only ever described the
 * part the reader just selected. A chapter that cannot be read means the book is
 * broken past reading, so the notes are left as they are rather than given a
 * quote that does not match its offsets.
 *
 * @param notes - the book's notes, changed in place.
 * @param survivor - the note the write just produced, already carrying the union
 *   of its own range and the range of the mark it landed on.
 * @param chapterText - the chapter's text, or null when it could not be read.
 * @returns the ids of the notes that were folded in and are now gone.
 */
function collapseOverlaps(notes: Note[], survivor: Note, chapterText: string | null): string[] {
  const absorbed: Note[] = []
  let span = spanOf([survivor.anchor])
  let grew = true
  while (grew) {
    grew = false
    for (const note of notes) {
      if (note === survivor || absorbed.includes(note)) continue
      if (!overlaps(note.anchor, { ...survivor.anchor, ...span })) continue
      absorbed.push(note)
      span = spanOf([{ ...survivor.anchor, ...span }, note.anchor])
      grew = true
    }
  }
  if (absorbed.length === 0) return []
  if (chapterText === null) return []

  // The reader may have saved a bare mark over a passage they had already
  // written about, so the longest body in the cluster is the one that survives.
  const widest = absorbed.reduce<string>(
    (best, note) => (note.text.length > best.length ? note.text : best),
    survivor.text,
  )
  const first = [survivor, ...absorbed].reduce(
    (earliest, note) => (note.createdAt < earliest ? note.createdAt : earliest),
    survivor.createdAt,
  )

  survivor.anchor = { ...survivor.anchor, ...span }
  requote(survivor, chapterText)
  survivor.text = widest
  survivor.createdAt = first
  const gone = absorbed.map((note) => note.id)
  for (const note of absorbed) notes.splice(notes.indexOf(note), 1)
  return gone
}

/** The result of one note write. */
export type NoteWrite =
  | { ok: true; note: NoteView; dropped: string[] }
  | { ok: false; error: string }

/**
 * Create or update one note.
 *
 * An absent `id` creates. A present one must name a note of this book, because
 * an id that no longer exists is a page editing a row that was deleted in
 * another window, and silently creating a second note from that edit is worse
 * than the refusal.
 *
 * The mark and the body are independent: writing a thought about a passage keeps
 * whichever mark it already had, and changing the mark of a passage keeps what
 * was written about it.
 *
 * A write that lands on a passage which already carries a note restates that
 * note rather than adding a second one; see {@link collapseOverlaps}.
 *
 * @param draft - the note to write.
 */
export async function saveNote(draft: NoteDraft): Promise<NoteWrite> {
  if (!isBookId(draft.bookId)) return { ok: false, error: 'unknown book' }
  if (!isNoteKind(draft.kind)) return { ok: false, error: 'unknown note kind' }
  const meta = await readMeta(draft.bookId)
  if (meta === null) return { ok: false, error: 'this book is no longer in the library' }

  const folded = anchorOf(draft.anchor)
  if ('refusal' in folded) return { ok: false, error: folded.refusal }

  const body = noteText(draft.text)
  if ('refusal' in body) return { ok: false, error: body.refusal }

  const chapterTitle = chapterTitleOf(meta.outline, folded.anchor.chapterIndex)
  const written = await withNotes(draft.bookId, async (notes) => {
    const now = new Date().toISOString()
    const existing = draft.id === undefined ? undefined : notes.find((note) => note.id === draft.id)
    if (draft.id !== undefined && existing === undefined) return null

    // A new mark on words that already carry one restates that record rather
    // than creating a second and folding the first into it: the id, and with it
    // the sheet the reader has open, has to stay the same across a re-mark.
    const carried = existing ?? notes.find((note) => overlaps(note.anchor, folded.anchor))
    // Overlapping ranges are joined, not replaced. Selecting the second half of
    // a marked sentence and re-marking it has to widen the mark back over the
    // first half as well: the reader pointed at that sentence, and adopting only
    // the part they swept this time would silently shrink the mark they had
    // already made, leaving the earlier words unmarked with nothing said.
    const union = carried === undefined
      ? folded.anchor
      : {
          ...folded.anchor,
          ...spanOf([carried.anchor, folded.anchor]),
        }
    // The quote has to describe the range the note ends up covering, and only
    // the chapter can supply it. Two record quotes are at hand and neither is
    // necessarily right: the draft's describes the words the reader swept this
    // time, and the record's describes the range it had before. Whichever of
    // them already equals the union is kept — the ordinary re-mark, and the
    // ordinary new mark, both cost no read — and every other case is rebuilt.
    const widens = !(
      (carried !== undefined && carried.anchor.start === union.start && carried.anchor.end === union.end)
      || (folded.anchor.start === union.start && folded.anchor.end === union.end)
    )
    const joins = notes.some((note) => note !== carried && overlaps(note.anchor, union))
    let survivor: Note
    if (carried === undefined) {
      survivor = {
        id: newNoteId(),
        bookId: draft.bookId,
        kind: draft.kind,
        anchor: union,
        text: body.text,
        createdAt: now,
        updatedAt: now,
      }
      notes.push(survivor)
    } else {
      survivor = carried
      // An empty body is a bare mark, not a command to erase what was written:
      // marking a passage again restates the mark, and only the sheet edits the
      // words. Deleting them is `removeNote`'s job, and it takes the mark too.
      // A write that names the record is the sheet, which owns the body.
      if (body.text !== '' || draft.id !== undefined) survivor.text = body.text
      survivor.kind = draft.kind
      survivor.anchor = union
      survivor.updatedAt = now
    }

    const chapter = widens || joins ? await readChapter(draft.bookId, folded.anchor.chapterIndex) : null
    const chapterText = chapter?.text ?? null
    // A widened range was given the draft's quote, which covered only the part
    // the reader had selected, so it is rebuilt even when nothing was absorbed.
    if (chapterText !== null && widens) requote(survivor, chapterText)
    const dropped = collapseOverlaps(notes, survivor, chapterText)
    return { note: survivor, dropped }
  })

  if (written === null) return { ok: false, error: 'this note is no longer there' }
  return { ok: true, note: toView(written.note, meta.title, chapterTitle), dropped: written.dropped }
}

/**
 * Remove one note.
 *
 * @param bookId - the book it belongs to.
 * @param noteId - the note to drop.
 * @returns whether a note was there to drop.
 */
export async function removeNote(bookId: string, noteId: string): Promise<boolean> {
  if (!isBookId(bookId) || !isNoteId(noteId)) return false
  const removed = await withNotes(bookId, (notes) => {
    const at = notes.findIndex((note) => note.id === noteId)
    if (at < 0) return false
    notes.splice(at, 1)
    return true
  })
  return removed === true
}
