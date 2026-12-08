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
  MAX_SOURCE_BYTES,
  type DeletePayload,
  type ImportPayload,
  type ImportResult,
  type LibraryPayload,
  type OpenPayload,
  type ProgressPayload,
  type ReadChapterPayload,
} from '../shared/contract.js'
import {
  bookExists,
  isBookId,
  listBooks,
  markOpened,
  readChapter,
  readCover,
  readMeta,
  readOutline,
  removeBook,
  scheduleProgress,
  flushProgressFor,
  toSummary,
  writeProgress,
} from './library.js'
import { importBook } from './import.js'
import { mediaTypeOf } from './parsers/types.js'
import { readAsset } from './library.js'

/** Longest JSON body any route here accepts; each carries ids and numbers. */
const MAX_JSON_BODY_BYTES = 16 * 1024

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
    const cover = await readCover(bookId)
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
    // The bytes never change once stored — an asset name is its content hash and
    // a cover is written with its book — so the browser may keep it.
    'cache-control': 'private, max-age=31536000, immutable',
    // An SVG served from this origin could otherwise carry script into the page;
    // this makes the browser treat the answer as a passive image.
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    'x-content-type-options': 'nosniff',
  })
  res.end(req.method === 'HEAD' ? undefined : Buffer.from(data))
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
    route(API_PATHS.remove, (req: any, res: any) => handle(req, res, (body) => handleDelete(body, res))),
    route(API_PATHS.cover, (req: any, res: any) => {
      if (!methodAllowed(req, res, ['GET', 'HEAD'])) return
      return handleAsset(req, res, true)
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

