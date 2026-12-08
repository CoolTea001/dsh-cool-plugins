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
  type BookSummary,
  type Chapter,
  type ImportPayload,
  type ImportResult,
  type LibraryPayload,
  type OpenPayload,
  type OutlineEntry,
  type ProgressPayload,
} from '../shared/contract.js'

/** Any answer: the success payload, or the one failure shape. */
type Answer<T> = T | { ok: false; error: string }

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
async function postJson<T>(url: string, body: unknown): Promise<Answer<T>> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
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

/** Record a reading position. */
export function saveProgress(bookId: string, chapterIndex: number, offset: number): Promise<Answer<ProgressPayload>> {
  return postJson<ProgressPayload>(API_PATHS.progress, { bookId, chapterIndex, offset })
}

/** Remove one book from the library. */
export function deleteBook(bookId: string): Promise<Answer<{ ok: true }>> {
  return postJson(API_PATHS.remove, { bookId })
}

/** The address of a book's cover image. */
export function coverUrl(bookId: string): string {
  return `${API_PATHS.cover}?bookId=${encodeURIComponent(bookId)}`
}

/** The address of one stored image inside a book. */
export function assetUrl(bookId: string, name: string): string {
  return `${API_PATHS.asset}?bookId=${encodeURIComponent(bookId)}&name=${encodeURIComponent(name)}`
}

/** Re-export the types the views read, so a view imports from one module. */
export type { BookSummary, Chapter, ImportResult, OutlineEntry }
