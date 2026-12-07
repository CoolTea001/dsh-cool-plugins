/**
 * The Host half's HTTP surface.
 *
 * The browser half has no Cordis context and no remote namespace of its own, so
 * every question it asks the Host crosses a same-origin route registered on the
 * `webServer` carrier. Each route answers JSON and never rejects: a transport or
 * service failure becomes an `{ ok: false }` result the page draws in its own
 * error state. The one exception is the raw route, which answers bytes rather
 * than JSON because its caller is an `<img>` that cannot read either.
 *
 * The Host stays authoritative about *which* workspace is browsed. A request may
 * name the session it belongs to, but never a directory: the root is read from
 * that session's own header, so a page cannot point the plugin at a tree the
 * session does not own. Five routes read; the save is the editor's one write,
 * and it accepts nothing but the text of one file already inside that workspace.
 *
 * The last four are the tree's context-menu commands — rename, create, delete,
 * reveal — and they are the only routes that change what is on disk. Each is a
 * path plus, for the two that need one, a single name: the fence that decides
 * whether the path is inside the session's workspace and whether the policy
 * allows a write lives in the module that performs the change, so a route here
 * carries the request and nothing else.
 */

import { RAW_ROUTE } from '../shared/kinds.js'
import { listDirectory, readFile, readImage, readWholeFile, saveFile, searchWorkspace } from './files.js'
import { createEntry, deleteEntry, renameEntry, revealEntry } from './changes.js'
import type {
  ListPayload,
  MutationPayload,
  ReadPayload,
  RevealPayload,
  SavePayload,
  SearchPayload,
  TextPayload,
} from '../shared/contract.js'

/**
 * Route table, kept in one place so the two halves cannot drift.
 *
 * Six read, one edits, four change the tree: the row commands the context menu
 * offers. Every one of them answers JSON and never rejects, and every one of
 * them is fenced by the session's own workspace and sandbox policy.
 */
export const ROUTES = {
  list: '/dsh-cool-file/api/list',
  search: '/dsh-cool-file/api/search',
  read: '/dsh-cool-file/api/read',
  text: '/dsh-cool-file/api/text',
  write: '/dsh-cool-file/api/write',
  raw: RAW_ROUTE,
  rename: '/dsh-cool-file/api/rename',
  create: '/dsh-cool-file/api/create',
  remove: '/dsh-cool-file/api/delete',
  reveal: '/dsh-cool-file/api/reveal',
} as const

/** Longest body the read routes accept; each is a path and a session id. */
const MAX_BODY_BYTES = 16 * 1024

/**
 * Longest body the save route accepts: the content cap, with room for the JSON
 * escaping of control characters (a newline doubles, a control byte becomes six)
 * plus the path and the freshness token.
 */
const MAX_WRITE_BODY_BYTES = 16 * 1024 * 1024

function sendJson(res: any, status: number, body: unknown): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(body))
}

/**
 * Answer 405 unless the request uses one of the allowed methods.
 *
 * @returns true when the handler may proceed.
 */
function methodAllowed(req: any, res: any, allowed: readonly string[]): boolean {
  if (allowed.includes(req.method)) return true
  sendJson(res, 405, { ok: false, error: 'method not allowed' })
  return false
}

/**
 * Read a JSON object body, bounded before it is parsed.
 *
 * @param req - the incoming request.
 * @param limit - largest body accepted, in bytes.
 * @returns the parsed body; `{}` for an empty one.
 * @throws when the body is too large or is not a JSON object.
 */
async function readBody(req: any, limit: number): Promise<Record<string, unknown>> {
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

/**
 * Reject a cross-site request.
 *
 * These routes expose a session's workspace to whoever can reach the server, so
 * a page on another origin has no business asking. A same-origin `fetch` omits
 * `Origin` on some requests, so an absent header is allowed.
 */
function sameOrigin(req: any): boolean {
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

/**
 * Run one answer and send it as JSON.
 *
 * @param req - the incoming request.
 * @param res - the response to write.
 * @param run - the answer, given the parsed body.
 * @param limit - largest body accepted, in bytes.
 */
async function handle(
  req: any,
  res: any,
  run: (
    body: Record<string, unknown>,
  ) => Promise<ListPayload | SearchPayload | ReadPayload | TextPayload | SavePayload | MutationPayload | RevealPayload>,
  limit: number = MAX_BODY_BYTES,
): Promise<void> {
  if (!methodAllowed(req, res, ['POST'])) return
  let body: Record<string, unknown>
  try {
    body = await readBody(req, limit)
  } catch (error) {
    sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : 'bad request' })
    return
  }
  sendJson(res, 200, await run(body))
}

/**
 * Answer one image request with the file's own bytes.
 *
 * A `GET` with the path in the query string, because the caller is an `<img>`
 * element and not this plugin's `fetch`: an image address cannot carry a body,
 * and a browser will not let script read the answer either way. Everything else
 * is the same fence the JSON routes stand behind — the same cross-origin
 * refusal, the same workspace-confined path — and a failure is answered with a
 * status and a short text body, which is what an `<img>` turns into its own
 * broken-image state rather than into a picture.
 *
 * @param ctx - the Host plugin context.
 * @param req - the incoming request; its query names the session and the file.
 * @param res - the response to write.
 */
async function handleRaw(ctx: any, req: any, res: any): Promise<void> {
  if (!methodAllowed(req, res, ['GET', 'HEAD'])) return
  const query = new URL(typeof req.url === 'string' ? req.url : '/', 'http://localhost').searchParams
  const answer = await readImage(ctx, query.get('sessionId') ?? undefined, query.get('path') ?? '')
  if (answer.ok !== true) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
    res.end(answer.error)
    return
  }
  res.writeHead(200, {
    'content-type': answer.mediaType,
    'content-length': String(answer.data.length),
    'cache-control': 'no-store',
    // An SVG served from this origin could otherwise carry script into the page;
    // this header makes the browser treat the answer as a passive image, which is
    // all the preview ever needs it to be.
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    'x-content-type-options': 'nosniff',
  })
  res.end(req.method === 'HEAD' ? undefined : Buffer.from(answer.data))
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

  // Registered eagerly, so a route is answering from the moment the plugin is
  // applied; the returned disposer is what the plugin's own effect owns.
  const disposers = [
    route(ROUTES.list, (req, res) => handle(req, res, (body) => listDirectory(ctx, body.sessionId, body.path))),
    route(ROUTES.search, (req, res) =>
      handle(req, res, (body) => searchWorkspace(ctx, body.sessionId, body.query, body.includeHidden))),
    route(ROUTES.read, (req, res) => handle(req, res, (body) => readFile(ctx, body.sessionId, body.path))),
    route(ROUTES.text, (req, res) => handle(req, res, (body) => readWholeFile(ctx, body.sessionId, body.path, body.purpose === 'copy' ? 'copy' : 'edit'))),
    route(ROUTES.write, (req, res) =>
      handle(
        req,
        res,
        (body) => saveFile(ctx, body.sessionId, body.path, body.text, body.version, body.base),
        MAX_WRITE_BODY_BYTES,
      ),
    ),
    route(ROUTES.raw, (req, res) => handleRaw(ctx, req, res)),
    route(ROUTES.rename, (req, res) => handle(req, res, (body) => renameEntry(ctx, body.sessionId, body.path, body.name))),
    route(ROUTES.create, (req, res) =>
      handle(req, res, (body) =>
        createEntry(ctx, body.sessionId, body.path, body.name, body.kind === 'directory' ? 'directory' : 'file'))),
    route(ROUTES.remove, (req, res) => handle(req, res, (body) => deleteEntry(ctx, body.sessionId, body.path))),
    route(ROUTES.reveal, (req, res) => handle(req, res, (body) => revealEntry(ctx, body.sessionId, body.path))),
  ]

  return () => {
    for (const dispose of disposers) dispose()
  }
}
