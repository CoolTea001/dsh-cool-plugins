/**
 * The wire contract shared by both halves of dsh-cool-reader.
 *
 * The Host owns every durable value: the library index, the normalized chapters,
 * and the images a chapter references. The browser half only ever sees these
 * detached records, so this module is the one place a field may be added without
 * the two sides drifting.
 *
 * The one idea worth stating here, because both halves depend on it: a book is
 * identified by its `contentHash`, and a position inside it is a character
 * offset into `Chapter.text`. Every feature that has to remember "where" —
 * progress, bookmarks, and later annotations and AI citations — speaks those two
 * values and nothing else.
 */

/** The formats this version can import. */
export type BookFormat = 'epub' | 'markdown' | 'text'

/** One book as the library grid needs it: everything except its chapters. */
export interface BookSummary {
  /** Stable id derived from the content hash; the directory name on disk. */
  id: string
  /** Display title. */
  title: string
  /** Author, when the source names one. */
  author: string
  /** Which parser produced this book. */
  format: BookFormat
  /** Number of chapters, also the length of the outline. */
  chapterCount: number
  /** Total characters of normalized text across every chapter. */
  chars: number
  /**
   * Which cover the card draws.
   *
   * A book has up to three faces, in this order: the one the reader uploaded,
   * the one its own metadata carried, and the cloth board drawn for a book with
   * neither. The order lives in the Host — the page only asks what won — so the
   * shelf and the reading view cannot disagree about which image is showing.
   */
  coverKind: CoverKind
  /**
   * ISO instant the cover in effect was written, or null with no stored cover.
   *
   * It is a version rather than a flag because a cover can be replaced: the
   * bytes behind one URL change, and a browser told to cache them for a year
   * would keep showing the old artwork. The cover's address carries this value,
   * so a new cover is a new URL and the immutable cache stays correct.
   */
  coverUpdatedAt: string | null
  /**
   * ISO instant the book's *own* cover was written, or null when it has none.
   *
   * The editor needs it while a reader is deciding: removing their upload falls
   * back to this image, and the preview has to show the artwork that will appear
   * rather than the board that would appear if the book had no cover at all.
   */
  sourceCoverUpdatedAt: string | null
  /** ISO instant the book was imported. */
  importedAt: string
  /** ISO instant the book was last opened, or null when never opened. */
  openedAt: string | null
  /** Saved position; null for a book that has never been opened. */
  progress: ReadingProgress | null
  /**
   * The hash of the source bytes. Re-importing identical bytes is refused as a
   * duplicate, and a changed hash is a different book rather than an update.
   */
  contentHash: string
  /**
   * Which fields the reader has written, as ISO instants.
   *
   * Editing changes what the shelf shows, never the book's identity: the id, the
   * content hash and the reading position all stay. These marks are what let the
   * library say a title was corrected by hand, and what would let a re-import
   * decide whether to keep the reader's wording over the file's.
   */
  editedAt: EditedFields
}

/** Which of a book's three faces the shelf draws. */
export type CoverKind =
  /** An image the reader uploaded, which wins over everything the book carried. */
  | 'uploaded'
  /** The cover the source file declared, kept even after an upload replaces it. */
  | 'source'
  /** Nothing to draw: the card falls back to the cloth board. */
  | 'none'

/** Which of a book's display fields the reader has overridden, and when. */
export interface EditedFields {
  title?: string
  author?: string
  cover?: string
}

/** A position in a book, independent of font size, window width and mode. */
export interface ReadingProgress {
  /** Index into the book's outline. */
  chapterIndex: number
  /** Character offset into that chapter's `text`. */
  offset: number
}

/**
 * Where a book stands, as the shelf's tabs divide it.
 *
 * One of the three from the reader's point of view, derived rather than stored:
 *
 * - `reading` — opened, and not at its end yet;
 * - `unread` — never opened, which is not the same as "opened and closed on the
 *   first page": an empty position is a fact, an unopened book is a question;
 * - `finished` — at the last chapter, which is the only end the stored position
 *   can prove.
 *
 * `finished` is checked before `reading` because a book read to its end is still
 * opened; the order here is the precedence.
 */
export type BookStatus = 'reading' | 'unread' | 'finished'

/**
 * How far through a book the reader is, as a share of its whole.
 *
 * The position is a chapter and a character offset, so the share is a chapter
 * position rather than a character count. It is an indicator — the card draws it
 * as a percentage — and not a claim about how much text is left.
 *
 * @param book - the summary the Host returned.
 * @returns a number in `[0, 1]`, 0 for a book with no position or no chapters.
 */
export function readFraction(book: BookSummary): number {
  const total = typeof book.chapterCount === 'number' && book.chapterCount > 0 ? book.chapterCount : 0
  const progress = book.progress ?? null
  if (progress === null || total === 0) return 0
  return Math.min(1, Math.max(0, (progress.chapterIndex + 1) / total))
}

/**
 * Which of the shelf's three states a book is in.
 *
 * This is the one place the rule is written: the tabs, the counts and the order
 * all read it, so a book cannot be counted as unread and drawn as finished.
 *
 * "Unread" is `openedAt === null` and not "no position yet": opening a book at
 * its first page writes a position, and a reader who opened a book and closed it
 * again has read it as far as they meant to. A book that was never opened is a
 * question the shelf has not been asked yet, which is a different thing.
 *
 * @param book - the summary the Host returned.
 * @returns `finished` for a book at its last chapter, `unread` for one never
 *   opened, and `reading` for everything else.
 */
export function statusOf(book: BookSummary): BookStatus {
  const total = typeof book.chapterCount === 'number' && book.chapterCount > 0 ? book.chapterCount : 0
  const progress = book.progress ?? null
  if (progress !== null && total > 0 && progress.chapterIndex >= total - 1) return 'finished'
  return book.openedAt === null ? 'unread' : 'reading'
}

/**
 * The mark a note paints on its passage.
 *
 * These are the three gestures the selection bar offers, and each one is drawn
 * differently on the page (see `highlights.ts`). A mark is the record: any of
 * the three may carry a thought, and writing one does not change the mark.
 */
export type NoteKind =
  /** A straight rule under the passage. */
  | 'underline'
  /** A wavy rule under it. */
  | 'wavy'
  /** A translucent wash behind it. */
  | 'highlight'

/**
 * Where in a book one note sits.
 *
 * The offsets index `Chapter.text` — the reading-order projection the Host
 * stored at import — and not the rendered DOM, which carries the whitespace
 * between an EPUB's tags. `quote` is kept beside them because it is what the
 * reader actually saw: when a chapter is re-read after an upgrade, it is the one
 * thing that can re-place a note whose offset no longer lands on the same words.
 */
export interface NoteAnchor {
  /** Index into the book's outline. */
  chapterIndex: number
  /** Character offset of the first selected character in `Chapter.text`. */
  start: number
  /** Character offset just past the last selected character. */
  end: number
  /** The selected words, folded to one line. */
  quote: string
  /** A little text before the selection, so a repeated phrase can be told apart. */
  prefix: string
  /** A little text after it, for the same reason. */
  suffix: string
}

/** One note as the Host stores it. */
export interface Note {
  /** Opaque id, unique within its book. */
  id: string
  /** The book this note belongs to. */
  bookId: string
  kind: NoteKind
  anchor: NoteAnchor
  /** What the reader wrote about the passage; empty for a bare mark. */
  text: string
  /** ISO instant the note was made. */
  createdAt: string
  /** ISO instant the note or its words were last changed. */
  updatedAt: string
}

/**
 * One note as a list draws it: the record, plus what the page would otherwise
 * have to fetch a book to find out.
 *
 * A notes page lists every book at once, so the title and chapter name travel
 * with the record rather than a second request per row.
 */
export interface NoteView extends Note {
  /** The book's current title, as the shelf draws it. */
  bookTitle: string
  /** The chapter's title at the time of reading, or the record's own fallback. */
  chapterTitle: string
}

/** What one note write carries. An absent `id` is a new note. */
export interface NoteDraft {
  id?: string
  bookId: string
  kind: NoteKind
  anchor: NoteAnchor
  text: string
}

/** The notes answer. */
export interface NotesPayload {
  ok: true
  notes: NoteView[]
}

/**
 * The answer to one note write: the note as it now reads.
 *
 * `dropped` names the notes this write folded into `note` — a passage carries
 * one mark, so re-marking it restates the record rather than stacking a second
 * one. The page needs the ids to take those rows out of the notes it holds; it
 * is optional because it is empty for the ordinary write, not because a Host
 * may omit it.
 */
export interface NotePayload {
  ok: true
  note: NoteView
  dropped?: string[]
}

/** The note delete answer. */
export interface NoteDeletePayload {
  ok: true
}

/**
 * One passage the AI reading companion asked the reader to slow down on.
 *
 * The offsets are the same character positions a note uses, so a highlight is
 * drawn from them the same way.
 */
export interface FocusSpan {
  /** Character offset of the first marked character in `Chapter.text`. */
  start: number
  /** Character offset just past the last marked character. */
  end: number
}

/**
 * One chapter's focus marks, as the Host stores and serves them.
 *
 * `textHash` is what makes the record reusable: a chapter's text never changes
 * after import, so the hash is a cheap way to refuse a record that was written
 * for a different chapter than the one being read now.
 */
export interface FocusRecord {
  /** Index into the book's outline. */
  chapterIndex: number
  /** Hash of the `Chapter.text` these spans were located in. */
  textHash: string
  /** Model route that produced them, so a changed model can be told apart. */
  model: string
  /** The marked passages, in reading order and never overlapping. */
  spans: FocusSpan[]
  /** ISO instant the record was written. */
  generatedAt: string
}

/** The focus answer. */
export interface FocusPayload {
  ok: true
  /** The marks for the chapter asked about. Empty when nothing was worth marking. */
  focus: FocusRecord
}

/**
 * Most of a chapter the focus marks may cover, as a share of its characters.
 *
 * A ceiling rather than a target: a model that answers with most of the chapter
 * has marked nothing, because a page that is nearly all dashed reads as a page
 * with no marks at all. 0.3 is high enough for the "one dense paragraph plus two
 * sentences" shape of a good answer and tight enough to make a whole-page answer
 * visibly wrong.
 */
export const MAX_FOCUS_SHARE = 0.3

/**
 * Chapter length below which {@link MAX_FOCUS_SHARE} is not applied, in characters.
 *
 * Thirty percent of a short chapter is smaller than the sentence the model would
 * legitimately mark, so the share rule would reject every answer to it and report
 * "nothing to focus on" about a passage it was told to focus on. A chapter under
 * this length is short enough to read at a glance anyway, so the span count is
 * the whole cap. 400 characters is roughly one page at the default size.
 */
export const MIN_SHARE_CHAPTER_CHARS = 400

/**
 * Most passages one chapter may carry.
 *
 * A count cap beside the share cap, because six ten-character marks can be a
 * useful list where six paragraphs is not — and because the page draws each one,
 * so an unbounded answer is an unbounded paint.
 */
export const MAX_FOCUS_SPANS = 12

/**
 * Shortest passage worth marking, in characters.
 *
 * Below this a mark lands on a word or a fragment of one, and a dashed line under
 * three characters reads as a rendering fault rather than as a hint.
 */
export const MIN_FOCUS_SPAN_CHARS = 8

/**
 * One chapter's translation, as the Host stores and serves it.
 *
 * `blocks` is aligned with the chapter's own block list — `Chapter.text` split
 * on newlines — rather than holding offsets: the two halves derive the block
 * boundaries from the same string with the same rule, so an index is enough to
 * pair a translation with the paragraph it belongs to, and a re-import that
 * changed the text is refused by `textHash` before any index is trusted.
 *
 * `language` is stored because a reader may ask for another one: a record for
 * French is not an answer to a request for Japanese, and the hash alone cannot
 * tell them apart.
 */
export interface TranslationRecord {
  /** Index into the book's outline. */
  chapterIndex: number
  /** Hash of the `Chapter.text` these blocks were produced from. */
  textHash: string
  /** The language the blocks were translated into, as the reader named it. */
  language: string
  /** Model route that produced them, so a changed model can be told apart. */
  model: string
  /** One translated block per block of `Chapter.text`, in reading order. */
  blocks: string[]
  /** ISO instant the record was written. */
  generatedAt: string
}

/** The translation answer. */
export interface TranslationPayload {
  ok: true
  translation: TranslationRecord
}

/**
 * Longest language name a translation request may carry, in characters.
 *
 * The reader types this rather than picking it from a list, so it is bounded
 * where it is used: a language is a name or a tag — `简体中文`, `Japanese`,
 * `pt-BR` — and a paragraph pasted in by mistake is refused before it becomes
 * the model's instruction.
 */
export const MAX_TRANSLATION_LANGUAGE_CHARS = 60

/**
 * Most blocks one chapter may be split into for translation.
 *
 * A book projected as one paragraph per line is already at a few hundred blocks
 * a chapter; past this the answer is being assembled from so many pieces that a
 * silent misalignment between request and response becomes likely, so the
 * chapter is refused rather than translated in a shape that cannot be checked.
 */
export const MAX_TRANSLATION_BLOCKS = 600

/**
 * The model route this plugin's AI features are told to use, or null to follow
 * DSH's current default.
 *
 * Null is a state rather than an absence: a reader who has never chosen a model
 * follows whatever DSH is set to, and that default is what the settings dialog
 * shows them. Choosing one pins it for this plugin — the Host does not write
 * DSH's own selection, because a book's companion is not the conversation's
 * model.
 */
export interface FocusModel {
  /** Registered provider id. */
  provider: string
  /** Provider-owned model id. */
  model: string
  /** Adapter-owned reasoning level, when the route pins one. */
  reasoningEffort?: string
}

/**
 * One provider's models, as the picker lists them.
 *
 * The same shape `@dsh-cool/ui` reads, restated here because the wire contract is
 * this package's alone: the Host normalizes what `ctx.llm` answers, and the page
 * never sees the service directly.
 */
export interface FocusModelGroup {
  provider: string
  name: string
  models: readonly { id: string; name: string }[]
}

/** The settings answer: what the picker draws and what is stored. */
export interface ModelSettingsPayload {
  ok: true
  /** The route this plugin stores, or null while it follows DSH's default. */
  model: FocusModel | null
  /** DSH's current default route, or null when it names none. */
  defaultModel: FocusModel | null
  /** Every route that may be picked. */
  groups: readonly FocusModelGroup[]
}

/** The answer to a settings write. */
export interface ModelSettingsSaved {
  ok: true
  model: FocusModel | null
}

/** The answer to an effort read. */
export interface FocusEffortsPayload {
  ok: boolean
  error?: string
  efforts?: readonly string[]
}

/** One entry in the table of contents. */
export interface OutlineEntry {
  /** Index of the chapter this entry points at. */
  chapterIndex: number
  /** Display text. */
  title: string
  /** Nesting depth, 0 for a top-level entry. */
  depth: number
}

/** One chapter, already normalized by the Host. */
export interface Chapter {
  /** Index into the book's outline. */
  index: number
  /** Chapter title, from the TOC item or the first heading. */
  title: string
  /** Sanitized HTML the reading view renders as-is. */
  html: string
  /**
   * The text a reader would see, in reading order. Every offset a bookmark or
   * annotation stores is an index into this string.
   */
  text: string
  /** Character count of `text`, repeated so a caller need not measure. */
  chars: number
}

/** One chapter plus what the view needs to draw around it. */
export interface ChapterPayload {
  chapter: Chapter
  /** Total chapters, so the view can say "3 of 12" without a second read. */
  chapterCount: number
  /** Title of the previous and next chapter, or null at either end. */
  previous: string | null
  next: string | null
}

/** The failure shape every route shares. */
export interface Failure {
  ok: false
  error: string
}

/** The library answer. */
export interface LibraryPayload {
  ok: true
  books: BookSummary[]
}

/** One book's metadata and outline. */
export interface OpenPayload {
  ok: true
  book: BookSummary
  outline: OutlineEntry[]
}

/** The chapter answer. */
export interface ReadChapterPayload {
  ok: true
  chapter: Chapter
  chapterCount: number
  previous: string | null
  next: string | null
}

/** The result of importing one file. */
export interface ImportResult {
  /** Original file name, for the per-file row. */
  name: string
  /** What happened to this file. */
  status: 'added' | 'duplicate' | 'failed'
  /** The stored book, when it was added. */
  book?: BookSummary
  /** The existing book, when the bytes were already in the library. */
  existing?: BookSummary
  /** Why it failed, when it did. */
  error?: string
}

/** The import answer: one result per file, never a whole-batch failure. */
export interface ImportPayload {
  ok: true
  results: ImportResult[]
}

/**
 * One stretch of reading: a book open, visible and being read.
 *
 * It exists because `meta.json` keeps only the latest position. A progress
 * record answers where the reader is and never how long it took to get there, so
 * "how long did I read this week" has no source unless the time is recorded as
 * it passes. Sessions are appended, so the history outlives the position that is
 * rewritten on every page turn.
 */
export interface ReadingSession {
  /**
   * The reader's own calendar day, `YYYY-MM-DD`.
   *
   * The page computes it rather than the Host: "today" is the browser's local
   * date, and a Host bucketing by its own clock would file an evening's reading
   * under the wrong day for a reader whose machine is in another zone.
   */
  day: string
  /** ISO instant the session began. */
  startedAt: string
  /** ISO instant it ended. */
  endedAt: string
  /**
   * Milliseconds the page was visible, focused and being read.
   *
   * Not the span between {@link startedAt} and {@link endedAt}: a book left open
   * in front of an idle reader is not reading, so the page stops counting once
   * the last interaction is older than its idle cap.
   */
  activeMs: number
  /** The chapter on screen when the session ended. */
  chapterIndex: number
}

/** One session as the page reports it, with the book it belongs to. */
export interface SessionDraft extends ReadingSession {
  bookId: string
}

/** One calendar day's reading time, as the statistics page draws it. */
export interface ReadingDay {
  /** `YYYY-MM-DD` in the reader's own calendar. */
  day: string
  /** Active milliseconds across every book read that day. */
  ms: number
}

/** The statistics answer. */
export interface StatsPayload {
  ok: true
  /** Per-day totals, oldest first. A day with no reading is absent. */
  days: ReadingDay[]
}

/** The session write answer. */
export interface SessionPayload {
  ok: true
}

/** The progress write answer. */
export interface ProgressPayload {
  ok: true
  book: BookSummary
}

/** The answer to an edit: the book as it now reads on the shelf. */
export interface EditPayload {
  ok: true
  book: BookSummary
}

/** The answer to a cover change. */
export interface CoverPayload {
  ok: true
  book: BookSummary
}

/** What one edit request may change. An absent field is left as it is. */
export interface EditRequest {
  bookId: string
  /** The new title, already normalized by {@link normalizeTitle}. */
  title?: string
  /** The new author, already normalized by {@link normalizeAuthor}. */
  author?: string
  /** Remove the stored cover. Mutually exclusive with an uploaded one. */
  removeCover?: boolean
}

/** The delete answer. */
export interface DeletePayload {
  ok: true
}

/** Every route below this prefix is owned by this plugin. */
export const API_PREFIX = '/dsh-cool-reader/api'

/** Route paths, kept in one place so both halves address the same surface. */
export const API_PATHS = {
  library: `${API_PREFIX}/library`,
  import: `${API_PREFIX}/import`,
  open: `${API_PREFIX}/open`,
  chapter: `${API_PREFIX}/chapter`,
  progress: `${API_PREFIX}/progress`,
  edit: `${API_PREFIX}/edit`,
  remove: `${API_PREFIX}/delete`,
  cover: `${API_PREFIX}/cover`,
  asset: `${API_PREFIX}/asset`,
  notes: `${API_PREFIX}/notes`,
  note: `${API_PREFIX}/note`,
  noteRemove: `${API_PREFIX}/note/delete`,
  session: `${API_PREFIX}/session`,
  stats: `${API_PREFIX}/stats`,
  focus: `${API_PREFIX}/focus`,
  translate: `${API_PREFIX}/translate`,
  model: `${API_PREFIX}/model`,
  modelEfforts: `${API_PREFIX}/model/efforts`,
  backup: `${API_PREFIX}/backup`,
  restore: `${API_PREFIX}/restore`,
} as const

/**
 * What an exported backup says about itself, in the archive's root manifest.
 *
 * A restorer reads this before anything else, so a ZIP that happens to be some
 * other program's file is refused for being the wrong format rather than
 * reported as a library of damaged books.
 */
export const BACKUP_FORMAT = 'dsh-cool-reader-backup'

/** The backup layout this version writes. A newer one is refused, not guessed. */
export const BACKUP_VERSION = 1

/** The manifest's path inside the archive. */
export const BACKUP_MANIFEST = 'backup.json'

/** The one directory inside the archive: a copy of the books root's subdirectories. */
export const BACKUP_BOOKS_DIR = 'books'

/** The suffix a backup is downloaded and picked with. */
export const BACKUP_EXTENSION = '.zip'

/**
 * Largest backup accepted for restore, in bytes.
 *
 * A library of a few hundred books with their notes compresses to a few
 * megabytes; the bound exists because the archive is unpacked whole in memory
 * and a file of the wrong size should be refused before that, not during it.
 */
export const MAX_BACKUP_BYTES = 128 * 1024 * 1024

/** Largest single file a backup may unpack to, in bytes. A chapter is far smaller. */
export const MAX_BACKUP_ENTRY_BYTES = 64 * 1024 * 1024

/** Largest total a backup may unpack to, in bytes. */
export const MAX_BACKUP_UNPACKED_BYTES = 512 * 1024 * 1024

/** Most entries a backup may carry. A generous library is a few thousand files. */
export const MAX_BACKUP_ENTRIES = 20_000

/** One book a restore could not write back. */
export interface RestoreFailure {
  /** The book id the archive named. */
  id: string
  /** Why it was refused, worded for the reader. */
  error: string
}

/**
 * The restore answer.
 *
 * Books already in the library are skipped rather than overwritten: a backup is
 * a recovery path, and a restore that replaced a newer reading position with an
 * older copy would lose exactly what it was meant to protect.
 */
export interface RestorePayload {
  ok: true
  /** Books written back. */
  restored: number
  /** Books skipped because the library already had their id. */
  skipped: number
  /** Books the archive carried but this version could not store. */
  failed: RestoreFailure[]
}

/** Suffixes this version accepts, mapped to the parser each one uses. */
export const FORMAT_OF_SUFFIX: Readonly<Record<string, BookFormat>> = {
  '.epub': 'epub',
  '.md': 'markdown',
  '.markdown': 'markdown',
  '.txt': 'text',
}

/**
 * Largest source file accepted, in bytes.
 *
 * A 30 MB EPUB is a large trade book with images; past this the import is
 * refused with its own message rather than filling the disk.
 */
export const MAX_SOURCE_BYTES = 64 * 1024 * 1024

/**
 * Longest title an edit may store, in characters.
 *
 * A shelf card clamps to two lines and the cover to four, so this is not a
 * layout limit — it is a limit on what a title can be. 200 covers a long
 * subtitle with its edition note; past it the field was almost certainly
 * pasted a paragraph.
 */
export const MAX_TITLE_CHARS = 200

/**
 * Longest author an edit may store, in characters.
 *
 * Shorter than the title because a byline is a name, at most with a
 * nationality prefix and a list of co-authors. A book without an author is
 * allowed: Markdown and plain text carry no metadata, and forcing one in would
 * be inventing a fact.
 */
export const MAX_AUTHOR_CHARS = 120

/**
 * Largest cover image an edit may upload, in bytes.
 *
 * A jacket at print resolution is a few megabytes; 8 MB is a generous 1600px
 * JPEG and still small enough that a mistaken pick is refused before it is
 * buffered in full rather than after.
 */
export const MAX_COVER_BYTES = 8 * 1024 * 1024

/**
 * The image suffixes a cover may be stored under.
 *
 * SVG is deliberately absent. A cover is served from this origin, and an SVG is
 * a document that can carry script; the asset route already sends a
 * script-blocking `content-security-policy`, but a format the Host never has to
 * defend against is better than one it does.
 */
export const COVER_EXTENSIONS: readonly string[] = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp']

/**
 * Fold a title into the one line a shelf card draws.
 *
 * Shared rather than written twice so the dialog's instant feedback and the
 * Host's own check cannot disagree about what was saved: a line break pasted
 * from a shop page, a run of spaces, and a title that is only whitespace are
 * the same question on both sides.
 *
 * @param raw - what the field held.
 * @returns the title to store, which may be empty when nothing usable remains.
 */
export function normalizeTitle(raw: string): string {
  return collapse(raw)
}

/**
 * Fold an author into the one line a byline draws.
 *
 * @param raw - what the field held.
 * @returns the byline to store; empty is a book whose author is unknown.
 */
export function normalizeAuthor(raw: string): string {
  return collapse(raw)
}

/**
 * Strip control characters and fold every run of whitespace into one space.
 *
 * Exported because a note's `quote` is folded by the same rule before it is
 * stored: the reader selects across a line break that the chapter's projection
 * turned into a single space, and the two have to agree for the quote to be
 * findable in `Chapter.text` later.
 */
export function collapseWhitespace(raw: string): string {
  return raw
    // Control characters arrive from pasted metadata, not from a keyboard, and
    // would render as a box rather than as text.
    .replace(/[\u0000-\u001f\u007f]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

/** {@link collapseWhitespace}, under the name the metadata fields use. */
function collapse(raw: string): string {
  return collapseWhitespace(raw)
}

/**
 * Longest note body the Host stores, in characters.
 *
 * A thought is a reaction to a passage, not an essay; 20 000 characters is a
 * long review and still small enough that one note cannot bloat the book's
 * record on disk.
 */
export const MAX_NOTE_CHARS = 20_000

/**
 * Longest passage a note may quote, in characters.
 *
 * It is bounded here rather than at the call: a selection the size of a chapter
 * is a different gesture from the one the bar offers, and the note store would
 * carry it forever.
 */
export const MAX_QUOTE_CHARS = 4_000

/**
 * How much surrounding text a note keeps on either side of its quote.
 *
 * Enough to tell two identical sentences apart in one chapter, and little
 * enough that a hundred notes do not accumulate a copy of the book.
 */
export const NOTE_CONTEXT_CHARS = 48

/** Whether a value is one of the note kinds this version understands. */
export function isNoteKind(value: unknown): value is NoteKind {
  return value === 'underline' || value === 'wavy' || value === 'highlight'
}

/** A calendar day key, as the page writes it. */
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/u

/**
 * Whether a value is a `YYYY-MM-DD` calendar day.
 *
 * The day is a string rather than a timestamp because it is a *calendar*
 * question: "how long did I read on the 9th" has no instant as its answer, and
 * a bucket keyed by an instant would split one evening across two days for a
 * reader in a zone whose midnight is not the Host's.
 */
export function isDayKey(value: unknown): value is string {
  return typeof value === 'string' && DAY_PATTERN.test(value)
}

/**
 * Longest single reading session the Host records, in milliseconds.
 *
 * A session is flushed by the page every minute and on every hide, so nothing
 * legitimate reaches this bound. It is here because the value arrives over HTTP
 * and one malformed report of a year of reading would poison the totals the
 * statistics page draws: past this the figure is a clock or a client fault rather
 * than time spent reading.
 */
export const MAX_SESSION_MS = 12 * 60 * 60 * 1000
