/**
 * Client half of the package-private bridge to the Host routes.
 *
 * Every JSON route answers JSON and never rejects: a transport failure becomes
 * an `{ ok: false }` result the page draws in its own error state, so the page
 * has exactly one failure shape no matter how the answer went wrong.
 *
 * The import is the one call that does not speak JSON on the way out: a book is
 * sent as its own body, so a 30 MB EPUB is not base64-inflated on the page
 * thread before it reaches the Host.
 */

import {
  API_PATHS,
  MAX_COVER_BYTES,
  type BookSummary,
  type Chapter,
  type CoverPayload,
  type EditPayload,
  type FocusEffortsPayload,
  type FocusModel,
  type FocusPayload,
  type ModelSettingsPayload,
  type ModelSettingsSaved,
  type ImportPayload,
  type ImportResult,
  type LibraryPayload,
  type NoteDeletePayload,
  type NoteDraft,
  type NotePayload,
  type NotesPayload,
  type OpenPayload,
  type ProgressPayload,
  type RestorePayload,
  type SessionDraft,
  type SessionPayload,
  type StatsPayload,
  type TranslationPayload,
} from '../shared/contract.js'

/** Any answer: the success payload, or the one failure shape. */
export type Answer<T> = T | { ok: false; error: string }

/** Read one JSON answer from a GET route. */
async function getJson<T>(url: string): Promise<Answer<T>> {
  try {
    const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store' })
    const payload: unknown = await response.json().catch(() => null)
    if (payload === null || typeof payload !== 'object') {
      return { ok: false, error: `HTTP ${response.status}` }
    }
    return payload as Answer<T>
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/** POST one JSON body and read a JSON answer. */
async function postJson<T>(url: string, body: unknown, keepalive = false): Promise<Answer<T>> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      // A report sent while the page is being torn down is dropped unless the
      // browser is told to finish it after the document is gone.
      ...(keepalive ? { keepalive: true } : {}),
    })
    const payload: unknown = await response.json().catch(() => null)
    if (payload === null || typeof payload !== 'object') {
      return { ok: false, error: `HTTP ${response.status}` }
    }
    return payload as Answer<T>
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/** Read the whole library. */
export function fetchLibrary(): Promise<Answer<LibraryPayload>> {
  return getJson<LibraryPayload>(API_PATHS.library)
}

/**
 * Import one file.
 *
 * @param file - the file the reader picked or dropped.
 */
export async function importFile(file: File): Promise<ImportResult> {
  const url = `${API_PATHS.import}?name=${encodeURIComponent(file.name)}`
  try {
    const response = await fetch(url, {
      method: 'POST',
      // `application/octet-stream` tells the Host to treat the body as bytes
      // rather than trying to parse it as a document.
      headers: { 'content-type': 'application/octet-stream' },
      body: file,
      credentials: 'same-origin',
    })
    const payload = (await response.json().catch(() => null)) as ImportPayload | { ok: false; error: string } | null
    if (payload === null || typeof payload !== 'object') {
      return { name: file.name, status: 'failed', error: `HTTP ${response.status}` }
    }
    if (payload.ok !== true) {
      return { name: file.name, status: 'failed', error: payload.error }
    }
    return payload.results[0] ?? { name: file.name, status: 'failed', error: 'the import returned no result' }
  } catch (error) {
    return { name: file.name, status: 'failed', error: error instanceof Error ? error.message : String(error) }
  }
}

/** Open one book, recording that it was opened. */
export function openBook(bookId: string): Promise<Answer<OpenPayload>> {
  return postJson<OpenPayload>(API_PATHS.open, { bookId })
}

/** Read one chapter. */
export function readChapter(bookId: string, chapterIndex: number): Promise<Answer<{
  ok: true
  chapter: Chapter
  chapterCount: number
  previous: string | null
  next: string | null
}>> {
  return postJson(API_PATHS.chapter, { bookId, chapterIndex })
}

/**
 * Ask for one chapter's AI focus marks.
 *
 * The Host serves its stored answer unless `refresh` is set, so a chapter the
 * reader returns to costs no model call. A mark set that was produced by an
 * older prompt is replaced only when the reader asks for it again.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter to mark.
 * @param refresh - ask the model again instead of taking the stored answer.
 */
export function fetchFocus(bookId: string, chapterIndex: number, refresh = false): Promise<Answer<FocusPayload>> {
  return postJson<FocusPayload>(API_PATHS.focus, { bookId, chapterIndex, refresh })
}

/**
 * Ask for one chapter's translation.
 *
 * `refresh` skips the Host's cache, which is what the page sets when the reader
 * asked for a chapter that has already been translated to be translated again —
 * after naming a different language, or after a model change they want applied.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter on screen.
 * @param language - the language to translate into, as the reader named it.
 * @param refresh - whether to bypass the stored record.
 */
export function fetchTranslation(
  bookId: string,
  chapterIndex: number,
  language: string,
  refresh = false,
): Promise<Answer<TranslationPayload>> {
  return postJson<TranslationPayload>(API_PATHS.translate, { bookId, chapterIndex, language, refresh })
}

/**
 * Read the model settings: the pinned route, DSH's default, and the catalog.
 *
 * Read on every open of the dialog rather than cached: models appear, disappear,
 * and become available as providers are configured, and a list read before a
 * sign-in would offer routes the Host cannot call.
 */
export function fetchModelSettings(): Promise<Answer<ModelSettingsPayload>> {
  return getJson<ModelSettingsPayload>(API_PATHS.model)
}

/**
 * Store the route the AI companion calls.
 *
 * @param model - the route to pin.
 */
export function saveModelSettings(model: FocusModel): Promise<Answer<ModelSettingsSaved>> {
  return postJson<ModelSettingsSaved>(API_PATHS.model, { model })
}

/**
 * Ask the Host which reasoning levels one route offers.
 *
 * Read per model rather than shipped with the catalog: effort metadata is
 * adapter-owned, and a row's level control is the only thing that needs it.
 */
export function fetchModelEfforts(provider: string, model: string): Promise<Answer<FocusEffortsPayload>> {
  return postJson<FocusEffortsPayload>(API_PATHS.modelEfforts, { provider, model })
}

/** Record a reading position. */
export function saveProgress(bookId: string, chapterIndex: number, offset: number): Promise<Answer<ProgressPayload>> {
  return postJson<ProgressPayload>(API_PATHS.progress, { bookId, chapterIndex, offset })
}

/**
 * Change a book's title, author, or both.
 *
 * @param bookId - the book to edit.
 * @param change - the fields to write; an absent one is left as it is.
 */
export function editBook(
  bookId: string,
  change: { title?: string; author?: string },
): Promise<Answer<EditPayload>> {
  return postJson<EditPayload>(API_PATHS.edit, { bookId, ...change })
}

/** Remove a book's cover image. */
export function removeBookCover(bookId: string): Promise<Answer<EditPayload>> {
  return postJson<EditPayload>(API_PATHS.edit, { bookId, removeCover: true })
}

/**
 * Replace a book's cover.
 *
 * The image is sent as the body rather than base64 inside JSON, the same way an
 * import is: the bytes are already in the page, and encoding them would grow
 * the request by a third and block the page while it did.
 *
 * An oversized pick is refused here rather than sent and refused by the Host:
 * a request whose body can only be rejected wastes the upload it took.
 *
 * @param bookId - the book whose cover is being replaced.
 * @param file - the image the reader picked.
 */
export async function uploadCover(bookId: string, file: File): Promise<Answer<CoverPayload>> {
  if (file.size > MAX_COVER_BYTES) {
    return { ok: false, error: `The image is larger than ${Math.round(MAX_COVER_BYTES / 1024 / 1024)} MB.` }
  }
  const url = `${API_PATHS.cover}?bookId=${encodeURIComponent(bookId)}`
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream' },
      body: file,
      credentials: 'same-origin',
    })
    const payload: unknown = await response.json().catch(() => null)
    if (payload === null || typeof payload !== 'object') {
      return { ok: false, error: `HTTP ${response.status}` }
    }
    return payload as Answer<CoverPayload>
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/** Remove one book from the library. */
export function deleteBook(bookId: string): Promise<Answer<{ ok: true }>> {
  return postJson(API_PATHS.remove, { bookId })
}

/**
 * Read the notes of one book, or of the whole library.
 *
 * @param bookId - the book to limit the answer to; omitted reads every note.
 */
export function fetchNotes(bookId?: string): Promise<Answer<NotesPayload>> {
  return postJson<NotesPayload>(API_PATHS.notes, bookId === undefined ? {} : { bookId })
}

/**
 * Create or update one note.
 *
 * @param draft - the note to write; an absent `id` creates.
 */
export function saveNote(draft: NoteDraft): Promise<Answer<NotePayload>> {
  return postJson<NotePayload>(API_PATHS.note, draft)
}

/** Remove one note from one book. */
export function removeNote(bookId: string, noteId: string): Promise<Answer<NoteDeletePayload>> {
  return postJson<NoteDeletePayload>(API_PATHS.noteRemove, { bookId, noteId })
}

/**
 * Record one reading session.
 *
 * @param draft - the session as the reading view measured it.
 * @param keepalive - whether the page is going away and the request must outlive
 *   it; see {@link postJson}.
 */
export function saveSession(draft: SessionDraft, keepalive = false): Promise<Answer<SessionPayload>> {
  return postJson<SessionPayload>(API_PATHS.session, draft, keepalive)
}

/** Read the reading statistics. */
export function fetchStats(): Promise<Answer<StatsPayload>> {
  return getJson<StatsPayload>(API_PATHS.stats)
}

/**
 * Download the whole library as one archive.
 *
 * The answer is the archive itself rather than JSON, so this is the one call
 * here that reads bytes; a failure still has to reach the page as text, which is
 * why the status is checked before the body is.
 *
 * @returns the archive, with the filename the Host chose when it sent one.
 */
export async function fetchBackup(): Promise<{ ok: true; blob: Blob; fileName: string } | { ok: false; error: string }> {
  try {
    const response = await fetch(API_PATHS.backup, { credentials: 'same-origin', cache: 'no-store' })
    if (!response.ok) {
      const text = await response.text().catch(() => '')
      return { ok: false, error: text === '' ? `HTTP ${response.status}` : text }
    }
    return {
      ok: true,
      blob: await response.blob(),
      fileName: fileNameOf(response.headers.get('content-disposition')) ?? 'cool-reader-backup.zip',
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/** The archive's own filename, when the Host sent one. */
function fileNameOf(disposition: string | null): string | null {
  if (disposition === null) return null
  const encoded = /filename\*=UTF-8''([^;]+)/iu.exec(disposition)?.[1]
  if (encoded !== undefined) {
    try {
      return decodeURIComponent(encoded)
    } catch {
      // A malformed escape is not worth losing the download over.
    }
  }
  const plain = /filename="?([^";]+)"?/iu.exec(disposition)?.[1]
  return plain === undefined || plain === '' ? null : plain
}

/**
 * Send one archive back to the Host to be restored.
 *
 * The file is the body rather than base64 inside JSON, the same way an import
 * is: an archive is already compressed, and encoding it would grow the request
 * by a third.
 *
 * @param file - the archive the reader picked.
 */
export async function restoreBackup(file: File): Promise<Answer<RestorePayload>> {
  try {
    const response = await fetch(API_PATHS.restore, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream' },
      body: file,
      credentials: 'same-origin',
    })
    const payload: unknown = await response.json().catch(() => null)
    if (payload === null || typeof payload !== 'object') {
      return { ok: false, error: `HTTP ${response.status}` }
    }
    return payload as Answer<RestorePayload>
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/**
 * The address of a book's cover image.
 *
 * Both the slot and its version are required, not defaulted: a summary from a
 * Host that predates this shape carries neither, and an `undefined` version
 * would otherwise render as `v=undefined` — an address that answers nothing and
 * draws as a broken image rather than as the book's cloth board.
 *
 * A summary with no `coverKind` at all comes from such a Host, and is answered
 * the old way instead of being treated as "no cover": the bytes are still there
 * under the old name, and the address without a version is the one that Host
 * serves. It renders unversioned, which is the cache behaviour that Host had
 * anyway. Once it is restarted the modern path takes over.
 *
 * @param book - the book, whose `coverKind` says whether there is one and whose
 *   `coverUpdatedAt` versions the address.
 * @param prefer - the slot to address. The default is the one in effect; the
 *   editor asks for the source jacket while previewing a removal.
 * @returns the URL, or null when that slot holds no image.
 */
export function coverUrl(book: BookSummary, prefer?: 'source'): string | null {
  const kind = prefer === 'source' ? 'source' : book.coverKind
  const id = `bookId=${encodeURIComponent(book.id)}`

  if (kind === 'uploaded' || kind === 'source') {
    const version = kind === 'source' ? book.sourceCoverUpdatedAt : book.coverUpdatedAt
    if (typeof version !== 'string' || version === '') return null
    // The slot is named rather than inferred, because a book can have an upload
    // out of effect (the preview case) and the two slots are different files.
    const slot = kind === 'source' ? '&slot=source' : ''
    return `${API_PATHS.cover}?${id}${slot}&v=${encodeURIComponent(version)}`
  }

  // No slot at all: either a book with no cover, or a Host older than this shape.
  // The old summary answers with `hasCover`, and its image is unversioned.
  const legacy = (book as BookSummary & { hasCover?: boolean }).hasCover
  if (kind === undefined && legacy === true && prefer !== 'source') {
    return `${API_PATHS.cover}?${id}`
  }
  return null
}

/** The address of one stored image inside a book. */
export function assetUrl(bookId: string, name: string): string {
  return `${API_PATHS.asset}?bookId=${encodeURIComponent(bookId)}&name=${encodeURIComponent(name)}`
}

/** Re-export the types the views read, so a view imports from one module. */
export type {
  BookSummary,
  Chapter,
  FocusPayload,
  FocusSpan,
  ImportResult,
  Note,
  NoteAnchor,
  NoteDraft,
  NoteKind,
  NoteView,
  OutlineEntry,
  ReadingDay,
  TranslationPayload,
} from '../shared/contract.js'
