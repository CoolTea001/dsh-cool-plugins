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
import type { IncomingMessage, ServerResponse } from 'node:http';
/** Send one JSON answer. */
export declare function sendJson(res: ServerResponse, status: number, body: unknown): void;
/**
 * Reject a cross-site request.
 *
 * These routes read and write this user's own library, so a page on another
 * origin has no business asking. A same-origin `fetch` omits `Origin` on some
 * requests, so an absent header is allowed.
 */
export declare function sameOrigin(req: IncomingMessage): boolean;
/**
 * Register every route on the browser HTTP carrier.
 *
 * @param ctx - the Host plugin context.
 * @returns the disposer that removes the routes with the plugin.
 */
export declare function registerRoutes(ctx: any): () => void;
//# sourceMappingURL=routes.d.ts.map