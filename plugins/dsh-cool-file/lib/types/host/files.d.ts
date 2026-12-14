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
import type { ListPayload, ReadPayload, SavePayload, SearchPayload, TextPayload } from '../shared/contract.js';
/**
 * The direct children of one workspace directory.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the directory as a workspace path; empty or absent for the root.
 * @returns the listing, or an `ok: false` answer.
 */
export declare function listDirectory(ctx: any, sessionId: unknown, rawPath: unknown): Promise<ListPayload>;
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
export declare function searchWorkspace(ctx: any, sessionId: unknown, rawQuery: unknown, includeHidden: unknown): Promise<SearchPayload>;
/**
 * One page of one workspace text file.
 *
 * @param ctx - the Host plugin context.
 * @param sessionId - the session the page belongs to, when it named one.
 * @param rawPath - the file as a workspace path.
 * @returns the page, or an `ok: false` answer.
 */
export declare function readFile(ctx: any, sessionId: unknown, rawPath: unknown): Promise<ReadPayload>;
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
export declare function readWholeFile(ctx: any, sessionId: unknown, rawPath: unknown, purpose?: 'edit' | 'copy'): Promise<TextPayload>;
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
export declare function readImage(ctx: any, sessionId: unknown, rawPath: unknown): Promise<{
    ok: true;
    mediaType: string;
    data: Uint8Array;
} | {
    ok: false;
    error: string;
    reason?: 'too-large';
}>;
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
export declare function saveFile(ctx: any, sessionId: unknown, rawPath: unknown, rawText: unknown, rawVersion: unknown, rawBase: unknown): Promise<SavePayload>;
//# sourceMappingURL=files.d.ts.map