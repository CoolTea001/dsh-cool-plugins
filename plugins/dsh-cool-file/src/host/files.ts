/**
 * Workspace reads — and the editor's one guarded write — for the Files tab.
 *
 * Two questions the page asks, and one answer it gives: what a directory holds,
 * what a text file says (paged for the preview, whole for the editor), and the
 * text the editor wants written back. Reads are answered through the composed
 * `workspaceFiles` service, so the session's own workspace root is the only
 * directory a page can reach and every listing stays inside it. The write is the
 * exception: that service is read-only, so saving goes through `ctx.fs`, fenced
 * by the session's own sandbox policy and guarded by the freshness token the
 * editor was handed. A session that is not live yet still owns a durable header,
 * and that header's `cwd` is what lets a reopened page answer for its workspace
 * on the first request.
 *
 * A session the Host cannot name at all falls back to the executor's default
 * directory, which is at least a directory that exists; the page then shows
 * whatever that directory holds rather than an empty tab.
 */

import { IMAGE_MAX_BYTES, imageMediaTypeOf } from '../shared/kinds.js'
import { ignoredNames } from './gitignore.js'
import { isHiddenName, platformHiddenNames } from './hidden.js'
import { absoluteOf, hasCode, messageOf, policyFor, readPath, resolveRoot, resolveWorkspace } from './scope.js'
import { desktopFacts, writableWorkspace } from './changes.js'
import type { FileEntry, ListPayload, ReadPayload, SavePayload, SearchMatch, SearchPayload, TextPayload } from '../shared/contract.js'

/** How many lines one preview asks for; the service's own cap still applies. */
const READ_LINES = 5000

/**
 * Largest file the editor will open or overwrite, in bytes.
 *
 * The preview pages its answer, so it can show the head of any file; the editor
 * cannot — it hands back a whole document, and a whole document is what must be
 * written. A cap keeps a mistaken click on a 500 MB log from pinning the Host
 * and the browser at once. Refusing is the honest answer: the page says the file
 * is too large and leaves it in preview.
 */
const EDIT_BYTES = 2 * 1024 * 1024

/** Copy may read a whole text file without making it editable in the browser. */
const COPY_BYTES = 16 * 1024 * 1024

/** Longest search query a route accepts; it is one ripgrep argument, not a document. */
const MAX_SEARCH_QUERY = 256

/**
 * The workspace's display name for the page's breadcrumb.
 *
 * The registry title is authoritative: a Workspace can be renamed, and the
 * directory basename would then disagree with the name the sidebar shows. A
 * composition without a registry, or a directory it has not registered, falls
 * back to the root's own basename so the page still names the project instead
 * of a generic word.
 *
 * @param ctx - the Host plugin context.
 * @param root - the session's absolute workspace root.
 * @returns the name to draw, or undefined when neither source has one.
 */
async function workspaceName(ctx: any, root: string): Promise<string | undefined> {
  const registry = ctx.get('workspaceRegistry')
  if (registry !== undefined && typeof registry.resolveByPath === 'function') {
    try {
      const resolved = await registry.resolveByPath(root)
      const title = resolved?.title
      if (typeof title === 'string' && title.trim() !== '') return title
    } catch {
      /* an unreadable registry falls back to the directory's own name */
    }
  }
  const base = root.split(/[\\/]/).filter((segment) => segment !== '').pop()
  return base === undefined || base === '' ? undefined : base
}

/**
 * The direct children of one workspace directory.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the directory as a workspace path; empty or absent for the root.
 * @returns the listing, or an `ok: false` answer.
 */
export async function listDirectory(ctx: any, sessionId: unknown, rawPath: unknown): Promise<ListPayload> {
  const path = readPath(rawPath)
  if (path === undefined) return { ok: false, error: 'The path must be a workspace-relative path' }

  const files = ctx.get('workspaceFiles')
  if (files === undefined) return { ok: false, error: 'The workspace file service is not mounted' }
  const access = await resolveWorkspace(ctx, sessionId)
  if (access === undefined) return { ok: false, error: 'This session has no working directory to browse' }

  const workspace = await workspaceName(ctx, access.root)

  try {
    // DSH 0.4 expects an authorized { sessionId, roots } scope and an absolute
    // location; the old (scope, relativePath) call fails inside scope.roots.
    const listing = access.current
      ? await files.list(
        access.scope,
        { path: absoluteOf(access.root, path) },
        new AbortController().signal,
      )
      : await files.list(access.scope, path === '' ? '.' : path, undefined)
    const entries: any[] = Array.isArray(listing.entries) ? listing.entries : []
    // The platform's own hidden mark is not part of a listing, so it is asked
    // for once per level rather than once per child. The directory the answer
    // actually came from is the one to probe: a symlinked level resolves to its
    // target, and the names to judge are that target's children.
    const absolute = typeof listing.path === 'string' ? absoluteOf(access.root, listing.path) : access.root
    const names = entries.map((entry: any): string => String(entry.name))
    // The two questions are independent — a hidden entry is not an ignored one —
    // and both answer for the whole level, so they are asked together rather than
    // one child at a time. Each one runs its own helper process, so pairing them
    // is the difference between one round trip and two.
    const [marked, excluded] = await Promise.all([
      platformHiddenNames(ctx, absolute),
      ignoredNames(ctx, absolute, names),
    ])
    return {
      ok: true,
      path: typeof listing.path === 'string' ? listing.path : path,
      root: access.root,
      ...(workspace === undefined ? {} : { workspace }),
      entries: entries.map((entry: any, index: number): FileEntry => {
        const name = names[index] ?? String(entry.name)
        return {
          name,
          type: entry.type === 'directory' || entry.type === 'file' ? entry.type : 'other',
          ...(typeof entry.size === 'number' ? { size: entry.size } : {}),
          hidden: isHiddenName(name) || marked.has(name),
          ...(excluded.has(name) ? { ignored: true } : {}),
        }
      }),
      truncated: listing.truncated === true,
      // The two facts the row commands are drawn from. Both are answers about
      // the Host, not about the directory just listed, so they are asked once
      // per listing rather than once per row: `writable` is the session policy
      // the mutations run under, and `desktop` is whether a native reveal
      // exists at all.
      writable: writableWorkspace(ctx, sessionId),
      desktop: desktopFacts(ctx),
    }
  } catch (error) {
    return { ok: false, error: messageOf(error) }
  }
}

/**
 * Search the session's workspace by entry name or relative path.
 *
 * The scan itself is the composed `workspaceFiles` service's: it runs the
 * packaged ripgrep over the workspace with the project's own ignore rules, so
 * one request is a bounded scan rather than a crawl this route would have to
 * reimplement. The route validates the query, names the session's scope, and
 * keeps the answer to the payload shape the page knows: paths, types, and the
 * two independent cut-off flags.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawQuery - the search text; trimmed, and refused when empty.
 * @param includeHidden - whether hidden files and directories may match.
 * @returns the matches, or an `ok: false` answer.
 */
export async function searchWorkspace(
  ctx: any,
  sessionId: unknown,
  rawQuery: unknown,
  includeHidden: unknown,
): Promise<SearchPayload> {
  const query = typeof rawQuery === 'string' ? rawQuery.trim() : ''
  if (query === '') return { ok: false, error: 'The search query must not be empty' }
  if (query.length > MAX_SEARCH_QUERY) {
    return { ok: false, error: `The search query must be at most ${MAX_SEARCH_QUERY} characters` }
  }

  const files = ctx.get('workspaceFiles')
  if (files === undefined) return { ok: false, error: 'The workspace file service is not mounted' }
  const access = await resolveWorkspace(ctx, sessionId)
  if (access === undefined) return { ok: false, error: 'This session has no working directory to browse' }

  try {
    const request = {
      query,
      excludedPaths: [],
      includeHidden: includeHidden === true,
      respectGitignore: true,
    }
    const signal = new AbortController().signal
    const result = access.current
      ? await files.search(access.scope, { path: access.root }, request, signal)
      : await files.search(access.scope, request, signal)
    const matches: SearchMatch[] = Array.isArray(result?.matches)
      ? result.matches
        .filter((match: any): boolean => typeof match?.path === 'string' && match.path !== '')
        .map((match: any): SearchMatch => ({
          path: match.path,
          type: match.type === 'directory' || match.type === 'other' ? match.type : 'file',
        }))
      : []
    return {
      ok: true,
      matches,
      truncated: result?.truncated === true,
      incomplete: result?.incomplete === true,
    }
  } catch (error) {
    return { ok: false, error: messageOf(error) }
  }
}

/**
 * One page of one workspace text file.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the file as a workspace path.
 * @returns the page, or an `ok: false` answer.
 */
export async function readFile(ctx: any, sessionId: unknown, rawPath: unknown): Promise<ReadPayload> {
  const path = readPath(rawPath)
  if (path === undefined || path === '') return { ok: false, error: 'The path must name a workspace file' }

  const files = ctx.get('workspaceFiles')
  if (files === undefined) return { ok: false, error: 'The workspace file service is not mounted' }
  const access = await resolveWorkspace(ctx, sessionId)
  if (access === undefined) return { ok: false, error: 'This session has no working directory to browse' }

  try {
    const page = access.current
      ? await files.read(
        access.scope,
        { path: absoluteOf(access.root, path) },
        { limit: READ_LINES },
        new AbortController().signal,
      )
      : await files.read(access.scope, path, { limit: READ_LINES }, undefined)
    return {
      ok: true,
      path,
      text: page.text,
      lines: page.lines,
      eof: page.eof === true,
      ...(typeof page.bytes === 'number' ? { bytes: page.bytes } : {}),
    }
  } catch (error) {
    return { ok: false, error: messageOf(error) }
  }
}

/**
 * The complete raw text of one workspace file, for the editor.
 *
 * The preview's paged read is the wrong input for an editor — it is a window,
 * and it drops the terminator after the last line — so this is a second read of
 * the file as it is stored. The freshness token travels with it: a save quotes
 * that token, and the backend refuses the write if the file moved on in between.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the file as a workspace path.
 * @param purpose - editing retains the browser editor's cap; copying can read a
 *   larger UTF-8 file because it never paints that file as an editable document.
 * @returns the text, or an `ok: false` answer.
 */
export async function readWholeFile(
  ctx: any,
  sessionId: unknown,
  rawPath: unknown,
  purpose: 'edit' | 'copy' = 'edit',
): Promise<TextPayload> {
  const path = readPath(rawPath)
  const limit = purpose === 'copy' ? COPY_BYTES : EDIT_BYTES
  if (path === undefined || path === '') return { ok: false, error: 'The path must name a workspace file' }

  const root = await resolveRoot(ctx, sessionId)
  if (root === undefined) return { ok: false, error: 'This session has no working directory to browse' }

  const fs = ctx.get('fs')
  if (fs === undefined) return { ok: false, error: 'The filesystem service is not mounted' }

  try {
    const target = await fs.resolve(path, { cwd: root })
    const info = await fs.stat(target)
    if (info === undefined) {
      return { ok: false, reason: 'missing', error: 'This file no longer exists' }
    }
    if (info.type !== 'file') return { ok: false, error: 'This path is not a regular file' }
    if (typeof info.size === 'number' && info.size > limit) {
      return {
        ok: false,
        reason: 'too-large',
        error: purpose === 'copy'
          ? `This file is larger than ${limit} bytes and cannot be copied`
          : `This file is larger than ${limit} bytes and can only be previewed`,
      }
    }
    const data: Uint8Array = await fs.readBytes(target, undefined, limit)
    if (data.includes(0)) return { ok: false, reason: 'not-text', error: 'This file is not a text file' }
    let text: string
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(data)
    } catch {
      return { ok: false, reason: 'not-text', error: 'This file is not UTF-8 text' }
    }
    return { ok: true, path, text, bytes: data.length, version: String(info.version) }
  } catch (error) {
    return { ok: false, error: messageOf(error) }
  }
}

/**
 * The raw bytes of one workspace image, for the preview's `<img>`.
 *
 * The text routes answer JSON; this one answers a body, because what the page
 * wants is the picture itself. Three fences keep it as narrow as the reads: the
 * path must stay inside the workspace, the name must be an extension the shared
 * kind table calls an image — which is the same table the page used to decide to
 * ask — and the file must sit under the image cap, checked before it is read so
 * an oversized file is refused rather than buffered and dropped.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the file as a workspace path.
 * @returns the media type and bytes, or a failure the route answers with.
 */
export async function readImage(
  ctx: any,
  sessionId: unknown,
  rawPath: unknown,
): Promise<
  { ok: true; mediaType: string; data: Uint8Array } | { ok: false; error: string; reason?: 'too-large' }
> {
  const path = readPath(rawPath)
  if (path === undefined || path === '') return { ok: false, error: 'The path must name a workspace file' }

  const mediaType = imageMediaTypeOf(path)
  if (mediaType === undefined) return { ok: false, error: 'This file is not an image' }

  const root = await resolveRoot(ctx, sessionId)
  if (root === undefined) return { ok: false, error: 'This session has no working directory to browse' }

  const fs = ctx.get('fs')
  if (fs === undefined) return { ok: false, error: 'The filesystem service is not mounted' }

  try {
    const target = await fs.resolve(path, { cwd: root })
    const info = await fs.stat(target)
    if (info === undefined) return { ok: false, error: 'This file no longer exists' }
    if (info.type !== 'file') return { ok: false, error: 'This path is not a regular file' }
    if (typeof info.size === 'number' && info.size > IMAGE_MAX_BYTES) {
      return { ok: false, reason: 'too-large', error: `This image is larger than ${IMAGE_MAX_BYTES} bytes` }
    }
    return { ok: true, mediaType, data: await fs.readBytes(target, undefined, IMAGE_MAX_BYTES) }
  } catch (error) {
    return { ok: false, error: messageOf(error) }
  }
}

/**
 * How many lines a stored text holds, by the read service's own convention: a
 * final newline terminates the last line instead of starting an empty one.
 */
function lineCount(text: string): number {
  if (text === '') return 0
  const trimmed = text.endsWith('\n') ? text.slice(0, -1) : text
  let lines = 1
  for (let at = trimmed.indexOf('\n'); at !== -1; at = trimmed.indexOf('\n', at + 1)) lines += 1
  return lines
}

/**
 * A stored text in the form the editor holds it: CRLF folded to LF.
 *
 * The comparison below crosses an editor that normalizes line endings on the way
 * in and a file that may store the other convention; folding both sides is what
 * keeps a CRLF document from reading as a conflict with its own save.
 */
function normalizedText(text: string): string {
  return text.replace(/\r\n/g, '\n')
}

/** How many times one save re-reads after losing the write race. */
const SAVE_ATTEMPTS = 3

/**
 * The text a file holds right now, or undefined when it cannot be read as text.
 *
 * The answer is what the guard compares, so "undefined" has to mean "this cannot
 * be judged", not "probably fine": a file the editor opened as text that now
 * holds NUL bytes, or is past the edit cap, or is no longer UTF-8, was replaced
 * by something else and the caller refuses the save.
 *
 * @param fs - the composed filesystem service.
 * @param target - the resolved file.
 * @param limit - largest body worth reading, in bytes.
 * @returns the decoded text, or undefined when it cannot be read as UTF-8.
 */
async function comparableText(fs: any, target: any, limit: number): Promise<string | undefined> {
  try {
    const data: Uint8Array = await fs.readBytes(target, undefined, limit)
    if (data.includes(0)) return undefined
    return new TextDecoder('utf-8', { fatal: true }).decode(data)
  } catch {
    return undefined
  }
}

/**
 * Replace one workspace text file with what the editor holds.
 *
 * Three fences stand between the page and the disk. The path must stay inside
 * the workspace (the same grammar the reads use); the content must be UTF-8 text
 * within the edit cap; and the write is guarded against concurrent edits, so a
 * file the agent — or another editor — changed since it was opened is refused
 * with `reason: 'stale'` instead of silently losing that change.
 *
 * ## Why the guard is the baseline text and not the version token
 *
 * The backend's version token is `dev:ino:size:mtimeNs:ctimeNs`, and macOS
 * rewrites an extended attribute (`com.apple.macl`) asynchronously after a file
 * inside a protected folder — Desktop, Documents, Downloads — is replaced. That
 * re-stamp bumps only the ctime: the bytes, the size and the mtime are the ones
 * this very save wrote. A token-only guard cannot tell that apart from a real
 * edit, so opening a file, saving it, and saving again reported "changed on
 * disk" about a change the page had just made itself, and no amount of waiting
 * helped — the token returned by a successful save was already stale by the time
 * it reached the page.
 *
 * So the guard is the text the editor based its draft on (`rawBase`): the file
 * is compared as content, and a file whose text still matches may be written
 * over no matter how its metadata moved. The token is still used, but only as
 * the write's own compare-and-swap: it names the exact version the comparison
 * observed, so a write that lands after some other change is refused by the
 * backend instead of published. Losing that race re-reads and re-compares, which
 * is what makes a metadata-only bump after this plugin's own write harmless.
 *
 * A request with no baseline — an older page — keeps the token-only behaviour it
 * had, so the route stays safe for a client that does not send one.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the file as a workspace path.
 * @param rawText - the complete new content.
 * @param rawVersion - the freshness token the editor's read returned.
 * @param rawBase - the text the editor's draft is based on, when it sent one.
 * @returns the save outcome, or an `ok: false` answer.
 */
export async function saveFile(
  ctx: any,
  sessionId: unknown,
  rawPath: unknown,
  rawText: unknown,
  rawVersion: unknown,
  rawBase: unknown,
): Promise<SavePayload> {
  const path = readPath(rawPath)
  if (path === undefined || path === '') return { ok: false, error: 'The path must name a workspace file' }
  if (typeof rawText !== 'string') return { ok: false, error: 'The content must be text' }

  const bytes = Buffer.byteLength(rawText, 'utf8')
  if (bytes > EDIT_BYTES) return { ok: false, error: `The content is larger than ${EDIT_BYTES} bytes` }

  const root = await resolveRoot(ctx, sessionId)
  if (root === undefined) return { ok: false, error: 'This session has no working directory to browse' }

  const fs = ctx.get('fs')
  if (fs === undefined) return { ok: false, error: 'The filesystem service is not mounted' }

  const base = typeof rawBase === 'string' ? normalizedText(rawBase) : undefined
  const policy = policyFor(ctx, sessionId)

  try {
    const target = await fs.resolve(path, { cwd: root })
    // `rawVersion` alone guards a client that sends no baseline; the loop below
    // replaces it with the version the comparison itself observed.
    let version = typeof rawVersion === 'string' && rawVersion !== '' ? rawVersion : undefined

    for (let attempt = 0; attempt < SAVE_ATTEMPTS; attempt += 1) {
      const before = await fs.stat(target)
      if (before === undefined) return { ok: false, reason: 'missing', error: 'This file no longer exists' }
      if (before.type !== 'file') return { ok: false, error: 'This path is not a regular file' }

      if (base !== undefined) {
        // The observed version and the observed text have to come from the same
        // instant: a stat, the read, then the stat again. A version that moved in
        // between means the text answers for a state that no longer exists, and
        // only a fresh pass can say whether it is a real edit.
        const text = await comparableText(fs, target, EDIT_BYTES)
        const after = await fs.stat(target)
        if (after === undefined) return { ok: false, reason: 'missing', error: 'This file no longer exists' }
        if (String(before.version) !== String(after.version)) {
          version = undefined
          continue
        }
        // A file the editor opened as text that can no longer be read as text was
        // replaced by something else — a binary, or a body past the edit cap.
        // That is a change, and guessing on it is what a guard exists to prevent.
        if (text === undefined || normalizedText(text) !== base) {
          return { ok: false, reason: 'stale', error: 'The file changed on disk since it was opened' }
        }
        version = String(after.version)
      } else if (version === undefined) {
        // No baseline and no quoted token: guard the write by the version observed
        // here, so even a client that sent neither still races safely.
        version = String(before.version)
      }

      const expected = version === undefined ? undefined : { kind: 'replaceIfVersion' as const, version }
      try {
        const outcome = await fs.writeText(target, rawText, expected, undefined, policy)
        return { ok: true, path, lines: lineCount(rawText), bytes, version: String(outcome.version) }
      } catch (error) {
        // The text comparison passed but the write lost to another change between
        // the two: with a baseline another pass re-reads and decides again; without
        // one there is nothing to compare, so the refusal stands.
        if (!hasCode(error, 'FS_STALE_VERSION')) return { ok: false, error: messageOf(error) }
        if (base === undefined) return { ok: false, reason: 'stale', error: 'The file changed on disk since it was opened' }
        version = undefined
      }
    }
    return { ok: false, reason: 'stale', error: 'The file kept changing while it was being saved' }
  } catch (error) {
    if (hasCode(error, 'FS_STALE_VERSION')) {
      return { ok: false, reason: 'stale', error: 'The file changed on disk since it was opened' }
    }
    return { ok: false, error: messageOf(error) }
  }
}
