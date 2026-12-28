/**
 * Which changed paths the Git tab draws as media rather than as text.
 *
 * Both halves read this table: the page asks it which preview a row earns, and
 * the Host's media route asks it which extensions its raw-bytes answer may
 * serve. One list means a path the page previews and a path the server refuses
 * cannot drift apart.
 *
 * A kind is decided by the path's extension alone — before a byte is requested —
 * because the media type is also what the raw response declares. Formats the
 * browser cannot decode (TIFF, for example) are deliberately absent: listing
 * one would offer a reader a pane that can never fill, and would take away the
 * source diff that is the only useful answer for it.
 */
import { type DiffSide } from './contract.js';
/** Whether the preview draws a picture, a video, or an audio player. */
export type MediaKind = 'image' | 'video' | 'audio';
/** Which version of a changed path a media request asks for. */
export type MediaVersion = 'old' | 'new';
/** Which change a media request belongs to: a diff side, or one commit. */
export type MediaSide = DiffSide | 'commit';
/** The MIME type and pane kind one media path earns. */
export interface MediaType {
    readonly kind: MediaKind;
    readonly mime: string;
}
/**
 * Largest media file the preview will serve, in bytes.
 *
 * The Host refuses to send more of a Git object or worktree file than this, and
 * the page words a failure from the browser's own element; one generous bound
 * keeps a screenshot or a short clip previewable without letting a binary blob
 * take the Host process down.
 */
export declare const MAX_MEDIA_BYTES: number;
/**
 * The media type one path earns, when it is a media path at all.
 *
 * @param path - a `/`-joined repository path.
 * @returns the kind and MIME type, or undefined for a non-media path.
 */
export declare function mediaTypeOf(path: string): MediaType | undefined;
/** One media URL request: the version, and what it belongs to. */
export interface MediaUrlRequest {
    /** Repository-relative path of the version to read. */
    readonly path: string;
    readonly side: MediaSide;
    readonly which: MediaVersion;
    /** The commit to read, required only for `side: 'commit'`. */
    readonly hash?: string;
    /**
     * Cache-busting revision for this URL.
     *
     * The bytes are answered `no-store` because they describe the working tree or
     * the index, which change as the reader stages and edits; a refreshed answer
     * still changes this token so an `<img>` whose `src` did not change re-fetches.
     */
    readonly rev?: number;
}
/**
 * The same-origin address of one media version.
 *
 * @param request - the path, side, version, and optional commit and revision.
 * @param sessionId - the session whose repository holds the path, when known.
 * @returns the address the media element should fetch.
 */
export declare function mediaUrl(request: MediaUrlRequest, sessionId: string | undefined): string;
//# sourceMappingURL=media.d.ts.map