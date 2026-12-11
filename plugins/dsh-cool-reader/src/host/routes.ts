/**
 * The Host half's HTTP surface.
 *
 * The browser half has no Cordis context and no remote namespace of its own, so
 * every question it asks the Host crosses a same-origin route registered on the
 * `webServer` carrier. Each JSON route answers JSON and never rejects: a
 * transport or service failure becomes an `{ ok: false }` result the page draws
 * in its own error state.
 *
 * The import route is the exception, and it takes bytes rather than JSON: a book
 * is uploaded as its own body with the file name in the query, so a 30 MB EPUB
 * is parsed where it lands instead of being base64-inflated on the page first.
 *
 * The Host is authoritative about identity. The page names a book id and a
 * chapter index; it never names a directory, and an id that is not a content
 * hash this plugin wrote is refused before a path is built.
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  API_PATHS,
  MAX_AUTHOR_CHARS,
  MAX_BACKUP_BYTES,
  MAX_COVER_BYTES,
  MAX_NOTE_CHARS,
  MAX_QUOTE_CHARS,
  MAX_SOURCE_BYTES,
  MAX_TITLE_CHARS,
  MAX_TRANSLATION_LANGUAGE_CHARS,
  type BookSummary,
  type CoverPayload,
  type DeletePayload,
  type EditPayload,
  type FocusPayload,
  type ImportPayload,
  type ModelSettingsPayload,
  type ModelSettingsSaved,
  type LibraryPayload,
  type NoteDeletePayload,
  type NoteDraft,
  type NotePayload,
  type NotesPayload,
  type OpenPayload,
  type ProgressPayload,
  type ReadChapterPayload,
  type SessionDraft,
  type SessionPayload,
  type StatsPayload,
  type TranslationPayload,
  isDayKey,
  isNoteKind,
} from '../shared/contract.js'
import {
  bookExists,
  editMeta,
  isBookId,
  listBooks,
  markOpened,
  readChapter,
  readCover,
  readMeta,
  readOutline,
  removeBook,
  removeCover,
  replaceCover,
  scheduleProgress,
  flushProgressFor,
  toSummary,
} from './library.js'
import { importBook } from './import.js'
import { BackupError, backupFileName, packBackup, restoreBackup } from './backup.js'
import { isNoteId, listNotes, removeNote, saveNote, viewNotesOfBook } from './notes.js'
import { readStats, recordSession } from './stats.js'
import { analyseChapter, recordOf } from './analyse.js'
import { readFocus, writeFocus } from './focus.js'
import { translateChapter } from './translate.js'
import { readTranslation, writeTranslation } from './translations.js'
import { isFocusModel } from './models.js'
import { readEfforts, readModelSettings, readPinnedModel, writePinnedModel } from './settings.js'
import { mediaTypeOf, sniffImage } from './parsers/types.js'
import { readAsset } from './library.js'

/**
 * Longest JSON body any route here accepts.
 *
 * Sized for the largest body one of them may carry, which is a note: its quote
 * is bounded by {@link MAX_QUOTE_CHARS} and its text by {@link MAX_NOTE_CHARS},
 * and both travel as UTF-8 rather than as one byte per character. A Chinese
 * thought of that length is three bytes a character, so the cap has to cover the
 * text and its quote together with room for the anchor around them.
 */
const MAX_JSON_BODY_BYTES = Math.round((MAX_NOTE_CHARS + MAX_QUOTE_CHARS) * 3) + 16 * 1024

/** Send one JSON answer. */
export function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(body))
}

/** Answer 405 unless the request uses one of the allowed methods. */
function methodAllowed(req: IncomingMessage, res: ServerResponse, allowed: readonly string[]): boolean {
  if (allowed.includes(req.method ?? '')) return true
  sendJson(res, 405, { ok: false, error: 'method not allowed' })
  return false
}

/** Read a JSON object body, bounded before it is parsed. */
async function readJsonBody(req: IncomingMessage, limit: number): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk as Uint8Array)
    size += buffer.length
    if (size > limit) throw new Error('body is too large')
    chunks.push(buffer)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  if (text === '') return {}
  const parsed: unknown = JSON.parse(text)
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('body must be a JSON object')
  }
  return parsed as Record<string, unknown>
}

/** Read a binary body, bounded. */
async function readBinaryBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk as Uint8Array)
    size += buffer.length
    if (size > limit) throw new Error(`The file is larger than ${Math.round(limit / 1024 / 1024)} MB.`)
    chunks.push(buffer)
  }
  return Buffer.concat(chunks)
}

/**
 * Reject a cross-site request.
 *
 * These routes read and write this user's own library, so a page on another
 * origin has no business asking. A same-origin `fetch` omits `Origin` on some
 * requests, so an absent header is allowed.
 */
export function sameOrigin(req: IncomingMessage): boolean {
  const origin = req.headers?.origin
  if (typeof origin !== 'string' || origin === '' || origin === 'null') return true
  const host = req.headers?.host
  if (typeof host !== 'string' || host === '') return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/** Answer the library list. */
async function handleLibrary(res: ServerResponse): Promise<void> {
  const payload: LibraryPayload = { ok: true, books: await listBooks() }
  sendJson(res, 200, payload)
}

/**
 * Import one uploaded file.
 *
 * The file name arrives in the query rather than in a multipart part, because a
 * single-body upload needs no boundary parsing and the name is only ever used
 * for its suffix and as a fallback title.
 */
async function handleImport(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const query = new URL(typeof req.url === 'string' ? req.url : '/', 'http://localhost').searchParams
  const name = query.get('name') ?? ''
  if (name.trim() === '') {
    sendJson(res, 400, { ok: false, error: 'a file name is required' })
    return
  }
  let bytes: Buffer
  try {
    // Room for the suffix and a name, over the cap the importer itself enforces.
    bytes = await readBinaryBody(req, MAX_SOURCE_BYTES + 1024)
  } catch (error) {
    sendJson(res, 413, { ok: false, error: error instanceof Error ? error.message : 'the file is too large' })
    return
  }
  const result = await importBook(name, bytes)
  const payload: ImportPayload = { ok: true, results: [result] }
  sendJson(res, 200, payload)
}

/** Open one book: its summary and outline, recording that it was opened. */
async function handleOpen(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  if (!isBookId(id)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }
  // A position still waiting on its debounce is the one the reader left, so it
  // is written before the meta is read rather than after: reopening a book
  // seconds after leaving it must not restore the place before that update.
  await flushProgressFor(id)
  const meta = await readMeta(id)
  if (meta === null) {
    sendJson(res, 404, { ok: false, error: 'this book is no longer in the library' })
    return
  }
  const summary = (await markOpened(id)) ?? toSummary(meta)
  const payload: OpenPayload = { ok: true, book: summary, outline: await readOutline(id) }
  sendJson(res, 200, payload)
}

/** Read one chapter. */
async function handleChapter(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  const index = body.chapterIndex
  if (!isBookId(id) || typeof index !== 'number' || !Number.isInteger(index)) {
    sendJson(res, 400, { ok: false, error: 'unknown chapter' })
    return
  }
  const chapter = await readChapter(id, index)
  if (chapter === null) {
    sendJson(res, 404, { ok: false, error: 'this chapter is no longer available' })
    return
  }
  const meta = await readMeta(id)
  const count = meta?.chapterCount ?? index + 1
  const payload: ReadChapterPayload = {
    ok: true,
    chapter,
    chapterCount: count,
    previous: index > 0 ? meta?.outline[index - 1]?.title ?? null : null,
    next: index + 1 < count ? meta?.outline[index + 1]?.title ?? null : null,
  }
  sendJson(res, 200, payload)
}

/** Record a reading position. */
async function handleProgress(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  const chapterIndex = body.chapterIndex
  const offset = body.offset
  if (!isBookId(id) || typeof chapterIndex !== 'number' || typeof offset !== 'number') {
    sendJson(res, 400, { ok: false, error: 'unknown position' })
    return
  }
  if (!Number.isInteger(chapterIndex) || !Number.isFinite(offset)) {
    sendJson(res, 400, { ok: false, error: 'unknown position' })
    return
  }
  // The position is written when the reader settles rather than on every scroll,
  // and opening a book writes through immediately; see `library.ts`.
  scheduleProgress(id, { chapterIndex, offset })
  const meta = await readMeta(id)
  if (meta === null) {
    sendJson(res, 404, { ok: false, error: 'this book is no longer in the library' })
    return
  }
  const payload: ProgressPayload = {
    ok: true,
    book: { ...toSummary(meta), progress: { chapterIndex, offset: Math.max(0, Math.trunc(offset)) } },
  }
  sendJson(res, 200, payload)
}

/** Remove one book. */
async function handleDelete(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  if (!isBookId(id)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }
  if (!(await bookExists(id))) {
    sendJson(res, 404, { ok: false, error: 'this book is no longer in the library' })
    return
  }
  await removeBook(id)
  const payload: DeletePayload = { ok: true }
  sendJson(res, 200, payload)
}

/**
 * Change what one book is called, who it is by, or whether it has a cover.
 *
 * The title may not be blanked: a card with no name is not a book, and the
 * shelf would draw an empty slot its own search could not find. The author may
 * be, because a Markdown or text book never had one. Both limits are the
 * contract's, so the dialog's live check and this refusal are the same rule.
 *
 * Removing the cover is a flag rather than a third route: it is one of the
 * three fields the dialog edits, and it belongs in the same write that changes
 * the other two, so a save cannot half-apply.
 */
async function handleEdit(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  if (!isBookId(id)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }

  const change: { title?: string; author?: string } = {}
  const refused = fieldOf(body.title, MAX_TITLE_CHARS, true)
    ?? fieldOf(body.author, MAX_AUTHOR_CHARS, false)
  if (refused !== null) {
    sendJson(res, 400, { ok: false, error: refused })
    return
  }
  if (body.title !== undefined) change.title = body.title as string
  if (body.author !== undefined) change.author = body.author as string
  const removed = body.removeCover === true

  const touchesFields = change.title !== undefined || change.author !== undefined
  if (!touchesFields && !removed) {
    sendJson(res, 400, { ok: false, error: 'nothing to change' })
    return
  }

  let book: BookSummary | null = touchesFields ? await editMeta(id, change) : null
  if (touchesFields && book === null) {
    sendJson(res, 404, { ok: false, error: 'this book is no longer in the library' })
    return
  }
  if (removed) {
    book = await removeCover(id)
  } else if (book === null) {
    // Only the cover was asked about, so the summary of the fields is read here.
    const meta = await readMeta(id)
    book = meta === null ? null : toSummary(meta)
  }
  if (book === null) {
    sendJson(res, 404, { ok: false, error: 'this book is no longer in the library' })
    return
  }
  const payload: EditPayload = { ok: true, book }
  sendJson(res, 200, payload)
}

/**
 * Read one text field, or report why it cannot be stored.
 *
 * A field that is absent means "leave it alone"; a field that is present but
 * is not a string is a caller that meant to change it and got the shape wrong,
 * which is a refusal rather than a silent no-op.
 *
 * @param value - what the body carried.
 * @param limit - the most characters the field may hold.
 * @param required - whether the field must keep something after folding.
 * @returns the refusal, or null when the value is acceptable.
 */
function fieldOf(value: unknown, limit: number, required: boolean): string | null {
  if (value === undefined) return null
  if (typeof value !== 'string') return 'the field must be text'
  if ([...value.trim()].length > limit) return `the field is longer than ${limit} characters`
  if (required && value.trim() === '') return 'the title cannot be empty'
  return null
}

/**
 * Answer the notes list, for one book or for the whole library.
 *
 * One route for both because they differ only by a filter the Host applies: a
 * second path would have to repeat the same aggregation and would let the two
 * answers drift about ordering.
 */
async function handleNotes(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const bookId = body.bookId
  // An absent book is the whole library. A present one that is not an id is a
  // caller that meant to filter and got the shape wrong, which is a refusal
  // rather than a list of everything.
  if (bookId !== undefined && bookId !== null && !isBookId(bookId)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }
  const notes = typeof bookId === 'string' ? await viewNotesOfBook(bookId) : await listNotes()
  const payload: NotesPayload = { ok: true, notes }
  sendJson(res, 200, payload)
}

/**
 * Create or update one note.
 *
 * The body is passed to the store as a draft rather than field by field here:
 * every check it needs — the kind, the lengths, the anchor's own consistency —
 * belongs with the format that has to honour it, and a second copy of those
 * rules in this file is a second place to keep in step.
 */
async function handleNoteSave(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const bookId = body.bookId
  const kind = body.kind
  if (!isBookId(bookId)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }
  if (!isNoteKind(kind)) {
    sendJson(res, 400, { ok: false, error: 'unknown note kind' })
    return
  }
  if (body.id !== undefined && body.id !== null && !isNoteId(body.id)) {
    sendJson(res, 400, { ok: false, error: 'unknown note' })
    return
  }

  const draft: NoteDraft = {
    bookId,
    kind,
    anchor: body.anchor as NoteDraft['anchor'],
    text: typeof body.text === 'string' ? body.text : '',
    ...(typeof body.id === 'string' ? { id: body.id } : {}),
  }
  const written = await saveNote(draft)
  if (written.ok !== true) {
    // The store's refusals are about the request rather than about the server:
    // a note the page offered that cannot be stored is that page's error.
    sendJson(res, 400, { ok: false, error: written.error })
    return
  }
  const payload: NotePayload = { ok: true, note: written.note, dropped: written.dropped }
  sendJson(res, 200, payload)
}

/** Remove one note from one book. */
async function handleNoteRemove(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const bookId = body.bookId
  const noteId = body.noteId
  if (!isBookId(bookId) || !isNoteId(noteId)) {
    sendJson(res, 400, { ok: false, error: 'unknown note' })
    return
  }
  if (!(await removeNote(bookId, noteId))) {
    sendJson(res, 404, { ok: false, error: 'this note is no longer there' })
    return
  }
  const payload: NoteDeletePayload = { ok: true }
  sendJson(res, 200, payload)
}

/**
 * Store one reading session.
 *
 * The day arrives with the report rather than being derived here: it is the
 * reader's own calendar date, and a Host in another time zone that bucketed by
 * its own clock would file an evening's reading under the wrong day for every
 * reader east of it. See `stats.ts`.
 *
 * A session that cannot be stored is refused rather than accepted silently: the
 * page reports only what it measured, so a malformed one is a page that is out
 * of step with this Host, and a zero-length one is a page reporting an idle tab.
 */
async function handleSession(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const bookId = body.bookId
  if (!isBookId(bookId)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }
  if (!isDayKey(body.day) || typeof body.startedAt !== 'string' || typeof body.endedAt !== 'string') {
    sendJson(res, 400, { ok: false, error: 'unknown session' })
    return
  }
  const draft: SessionDraft = {
    bookId,
    day: body.day,
    startedAt: body.startedAt,
    endedAt: body.endedAt,
    activeMs: typeof body.activeMs === 'number' ? body.activeMs : 0,
    chapterIndex: typeof body.chapterIndex === 'number' ? body.chapterIndex : 0,
  }
  if (!(await recordSession(draft))) {
    sendJson(res, 400, { ok: false, error: 'unknown session' })
    return
  }
  const payload: SessionPayload = { ok: true }
  sendJson(res, 200, payload)
}

/**
 * Serve, or produce, one chapter's AI focus marks.
 *
 * Two behaviours behind one route because the page asks the same question —
 * "what should I slow down on here" — and the difference between "already
 * known" and "ask the model" is the Host's business, not the page's. `refresh`
 * is what the page sets when the reader has just turned the switch on and the
 * stored answer is for an older version of the prompt.
 *
 * A chapter with nothing worth marking is a successful answer with no spans, and
 * it is stored like any other: the model found nothing, and asking again would
 * spend another call to find nothing again.
 */
async function handleFocus(ctx: any, body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  const index = body.chapterIndex
  if (!isBookId(id) || typeof index !== 'number' || !Number.isInteger(index)) {
    sendJson(res, 400, { ok: false, error: 'unknown chapter' })
    return
  }
  const chapter = await readChapter(id, index)
  if (chapter === null) {
    sendJson(res, 404, { ok: false, error: 'this chapter is no longer available' })
    return
  }
  if (body.refresh !== true) {
    const stored = await readFocus(id, index, chapter.text)
    if (stored !== null) {
      const payload: FocusPayload = { ok: true, focus: stored }
      sendJson(res, 200, payload)
      return
    }
  }

  const meta = await readMeta(id)
  const pinned = await readPinnedModel()
  const answer = await analyseChapter(ctx, pinned, meta?.title ?? chapter.title, chapter)
  const record = recordOf(chapter, answer)
  await writeFocus(id, record)
  const payload: FocusPayload = { ok: true, focus: record }
  sendJson(res, 200, payload)
}

/**
 * Serve, or produce, one chapter's translation.
 *
 * The same two behaviours as the focus route, keyed by the language as well as
 * the book and chapter: a record for French is not an answer to a request for
 * Japanese, so the cache is only used when it names the language asked for. A
 * `refresh` skips the cache, which is what the page sets when the reader asked
 * for a chapter to be translated again.
 *
 * The block count is checked against the chapter inside `translateChapter`: an
 * answer that does not line up one-to-one with the chapter is refused here with
 * the reason, rather than stored in a shape the page would draw under the wrong
 * paragraphs.
 */
async function handleTranslate(ctx: any, body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const id = body.bookId
  const index = body.chapterIndex
  const language = typeof body.language === 'string' ? body.language.trim() : ''
  if (!isBookId(id) || typeof index !== 'number' || !Number.isInteger(index)) {
    sendJson(res, 400, { ok: false, error: 'unknown chapter' })
    return
  }
  if (language === '' || language.length > MAX_TRANSLATION_LANGUAGE_CHARS) {
    sendJson(res, 400, { ok: false, error: 'unknown language' })
    return
  }
  const chapter = await readChapter(id, index)
  if (chapter === null) {
    sendJson(res, 404, { ok: false, error: 'this chapter is no longer available' })
    return
  }
  if (body.refresh !== true) {
    const stored = await readTranslation(id, index, chapter.text, language)
    if (stored !== null) {
      const payload: TranslationPayload = { ok: true, translation: stored }
      sendJson(res, 200, payload)
      return
    }
  }

  const pinned = await readPinnedModel()
  const record = await translateChapter(ctx, pinned, language, chapter)
  await writeTranslation(id, record)
  const payload: TranslationPayload = { ok: true, translation: record }
  sendJson(res, 200, payload)
}

/**
 * Answer the model settings: what is pinned, what DSH's default is, and every
 * route the picker may offer.
 */
async function handleModelSettings(ctx: any, res: ServerResponse): Promise<void> {
  const payload: ModelSettingsPayload = await readModelSettings(ctx)
  sendJson(res, 200, payload)
}

/**
 * Store the model route this plugin calls.
 *
 * A null is refused rather than treated as "clear": the page has no control that
 * unpicks a route, so the only way back to following DSH's default is a fresh
 * profile. Accepting the write would leave a route in the contract that nothing
 * can reach.
 */
async function handleModelSave(body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const raw = body.model
  if (!isFocusModel(raw)) {
    sendJson(res, 400, { ok: false, error: 'invalid model route' })
    return
  }
  const payload: ModelSettingsSaved = await writePinnedModel(raw)
  sendJson(res, 200, payload)
}

/** Answer the reasoning levels one model route offers. */
async function handleModelEfforts(ctx: any, body: Record<string, unknown>, res: ServerResponse): Promise<void> {
  const provider = body.provider
  const model = body.model
  if (typeof provider !== 'string' || provider === '' || typeof model !== 'string' || model === '') {
    sendJson(res, 400, { ok: false, error: 'invalid model route' })
    return
  }
  sendJson(res, 200, await readEfforts(ctx, provider, model))
}

/** Answer the statistics: per-day reading time and the library's note count. */
async function handleStats(res: ServerResponse): Promise<void> {
  const payload: StatsPayload = await readStats()
  sendJson(res, 200, payload)
}

/**
 * Store a new cover for one book.
 *
 * The bytes arrive as the body with the book id in the query, the same shape
 * the import uses and for the same reason: an image is not JSON, and base64 in
 * a JSON body would inflate it by a third and encode it on the page thread
 * first. The extension is decided here by sniffing the bytes rather than taken
 * from the caller or from a file name, so a name cannot choose where on disk
 * the bytes land.
 */
async function handleCoverUpload(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const query = new URL(typeof req.url === 'string' ? req.url : '/', 'http://localhost').searchParams
  const id = query.get('bookId') ?? ''
  if (!isBookId(id)) {
    sendJson(res, 400, { ok: false, error: 'unknown book' })
    return
  }

  let bytes: Buffer
  try {
    bytes = await readBinaryBody(req, MAX_COVER_BYTES)
  } catch (error) {
    sendJson(res, 413, { ok: false, error: error instanceof Error ? error.message : 'the image is too large' })
    return
  }
  if (bytes.length === 0) {
    sendJson(res, 400, { ok: false, error: 'the image is empty' })
    return
  }
  const sniffed = sniffImage(bytes)
  if (sniffed === null) {
    sendJson(res, 415, { ok: false, error: 'the cover must be a PNG, JPEG, GIF, WebP or BMP image' })
    return
  }

  const book = await replaceCover(id, { data: bytes, extension: sniffed.extension })
  if (book === null) {
    sendJson(res, 404, { ok: false, error: 'this book is no longer in the library' })
    return
  }
  const payload: CoverPayload = { ok: true, book }
  sendJson(res, 200, payload)
}

/**
 * Answer one image request with the stored bytes.
 *
 * The caller is an `<img>` element, which cannot read a JSON answer and cannot
 * send a body, so this takes its ids from the query and answers bytes.
 */
async function handleAsset(req: IncomingMessage, res: ServerResponse, body: boolean): Promise<void> {
  const query = new URL(typeof req.url === 'string' ? req.url : '/', 'http://localhost').searchParams
  const bookId = query.get('bookId') ?? ''
  const name = query.get('name') ?? ''

  let data: Uint8Array | null
  let extension: string
  if (body) {
    // `slot=source` asks for the jacket the book came with even while an upload
    // is in effect, which is what the editor previews before removing one.
    const slot = query.get('slot') === 'source' ? 'source' : undefined
    const cover = await readCover(bookId, slot)
    data = cover?.data ?? null
    extension = cover?.extension ?? ''
  } else {
    data = await readAsset(bookId, name)
    extension = name.slice(name.lastIndexOf('.'))
  }

  if (data === null) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
    res.end('not found')
    return
  }
  res.writeHead(200, {
    'content-type': mediaTypeOf(extension),
    'content-length': String(data.length),
    // An asset name is its content hash, so its bytes can never change. A cover
    // can — a reader may replace it — which is why the page addresses one by
    // `coverUpdatedAt` as well as by id; a new cover is a new URL, and this
    // answer stays cacheable without ever going stale under the reader's feet.
    'cache-control': 'private, max-age=31536000, immutable',
    // An SVG served from this origin could otherwise carry script into the page;
    // this makes the browser treat the answer as a passive image.
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    'x-content-type-options': 'nosniff',
  })
  res.end(req.method === 'HEAD' ? undefined : Buffer.from(data))
}

/**
 * Answer the library as a downloadable archive.
 *
 * The body is the archive itself rather than JSON, and the filename is set here
 * because only the Host knows the day the backup was taken. `no-store` keeps the
 * library out of any intermediate cache: it is the reader's whole shelf.
 */
async function handleBackup(res: ServerResponse): Promise<void> {
  const bytes = await packBackup()
  const name = backupFileName()
  res.writeHead(200, {
    'content-type': 'application/zip',
    'content-length': String(bytes.byteLength),
    'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
    'cache-control': 'no-store',
  })
  res.end(bytes)
}

/**
 * Read one uploaded backup back into the library.
 *
 * The bytes arrive as the body, the same shape an import uses and for the same
 * reason: an archive is not JSON, and there is nothing to gain from encoding it
 * as one. A file this module refuses is a 400 rather than a 500 — the fault is
 * in the file the reader picked, not in the Host.
 */
async function handleRestore(req: IncomingMessage, res: ServerResponse): Promise<void> {
  let bytes: Buffer
  try {
    bytes = await readBinaryBody(req, MAX_BACKUP_BYTES)
  } catch (error) {
    sendJson(res, 413, { ok: false, error: error instanceof Error ? error.message : 'the backup is too large' })
    return
  }
  try {
    sendJson(res, 200, await restoreBackup(bytes))
  } catch (error) {
    if (!(error instanceof BackupError)) throw error
    sendJson(res, 400, { ok: false, error: error.message })
  }
}

/**
 * Register every route on the browser HTTP carrier.
 *
 * @param ctx - the Host plugin context.
 * @returns the disposer that removes the routes with the plugin.
 */
export function registerRoutes(ctx: any): () => void {
  const server = ctx.get('webServer')
  if (server === undefined) return () => {}

  const guard = (handler: (req: any, res: any) => void | Promise<void>) => (req: any, res: any) => {
    if (!sameOrigin(req)) {
      sendJson(res, 403, { ok: false, error: 'cross-origin request refused' })
      return
    }
    return handler(req, res)
  }

  const route = (path: string, handler: (req: any, res: any) => void | Promise<void>): (() => void) =>
    server.register({ kind: 'exact', path, handler: guard(handler) })

  /** Run one JSON answer and send it, or report why the answer could not run. */
  const handle = async (
    req: any,
    res: any,
    run: (body: Record<string, unknown>) => Promise<void>,
  ): Promise<void> => {
    if (!methodAllowed(req, res, ['POST'])) return
    let body: Record<string, unknown>
    try {
      body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : 'bad request' })
      return
    }
    try {
      await run(body)
    } catch (error) {
      sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'internal error' })
    }
  }

  const disposers = [
    route(API_PATHS.library, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD'])) return
      return handleLibrary(res)
    }),
    route(API_PATHS.import, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['POST'])) return
      return handleImport(req, res)
    }),
    route(API_PATHS.open, (req: any, res: any) => handle(req, res, (body) => handleOpen(body, res))),
    route(API_PATHS.chapter, (req: any, res: any) => handle(req, res, (body) => handleChapter(body, res))),
    route(API_PATHS.progress, (req: any, res: any) => handle(req, res, (body) => handleProgress(body, res))),
    route(API_PATHS.edit, (req: any, res: any) => handle(req, res, (body) => handleEdit(body, res))),
    route(API_PATHS.remove, (req: any, res: any) => handle(req, res, (body) => handleDelete(body, res))),
    route(API_PATHS.notes, (req: any, res: any) => handle(req, res, (body) => handleNotes(body, res))),
    route(API_PATHS.note, (req: any, res: any) => handle(req, res, (body) => handleNoteSave(body, res))),
    route(API_PATHS.noteRemove, (req: any, res: any) => handle(req, res, (body) => handleNoteRemove(body, res))),
    // The model call runs inside this handler, so its failure reaches the page as
    // the route's own `{ ok: false }` rather than as a dropped request: a switch a
    // reader turned on has to say why nothing was marked.
    route(API_PATHS.focus, (req: any, res: any) => handle(req, res, (body) => handleFocus(ctx, body, res))),
    route(API_PATHS.translate, (req: any, res: any) => handle(req, res, (body) => handleTranslate(ctx, body, res))),
    route(API_PATHS.model, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD', 'POST'])) return
      if (req.method === 'GET' || req.method === 'HEAD') {
        // Returned rather than dropped, so a caller that awaits the handler sees
        // the answer written; a route that answered "later" would race its own test.
        return handleModelSettings(ctx, res).catch((error) => {
          sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'internal error' })
        })
      }
      return handle(req, res, (body) => handleModelSave(body, res))
    }),
    route(API_PATHS.modelEfforts, (req: any, res: any) => handle(req, res, (body) => handleModelEfforts(ctx, body, res))),
    route(API_PATHS.session, (req: any, res: any) => handle(req, res, (body) => handleSession(body, res))),
    route(API_PATHS.stats, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD'])) return
      return handleStats(res)
    }),
    route(API_PATHS.backup, async (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD'])) return
      try {
        await handleBackup(res)
      } catch (error) {
        sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'internal error' })
      }
    }),
    route(API_PATHS.restore, async (req: any, res: any) => {
      if (!methodAllowed(req, res, ['POST'])) return
      try {
        await handleRestore(req, res)
      } catch (error) {
        sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'internal error' })
      }
    }),
    // The cover answers the two shapes the page sends it: a GET from an `<img>`,
    // which cannot carry a body, and a POST when the reader replaces it.
    route(API_PATHS.cover, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD', 'POST'])) return
      return req.method === 'POST' ? handleCoverUpload(req, res) : handleAsset(req, res, true)
    }),
    route(API_PATHS.asset, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD'])) return
      return handleAsset(req, res, false)
    }),
  ]

  return () => {
    for (const dispose of disposers) dispose()
  }
}

