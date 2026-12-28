/**
 * The diff pane's media view: the before and after versions of one changed path.
 *
 * The bytes are not fetched through the JSON routes — the browser's own image,
 * video, and audio elements own decoding, seeking, and playback — so this file
 * only builds the two raw addresses and draws the state each element cannot
 * tell the page itself: loading, and a decode that failed.
 *
 * A missing side is not an error. A new file has no before picture and a
 * deleted one has no after picture, so the empty card says which of the two it
 * is rather than showing a broken element.
 */
import { type ReactElement } from 'react';
import type { MediaKind, MediaSide, MediaVersion } from '../shared/media.js';
import type { Translate } from './locales.js';
/** How one side of the comparison is built by its owner. */
export interface MediaComparisonProps {
    readonly t: Translate;
    readonly kind: MediaKind;
    /** The changed path, shown in each element's accessible name. */
    readonly path: string;
    /** The before version's raw address, or undefined when the file was added. */
    readonly oldSrc?: string;
    /** The after version's raw address, or undefined when the file was deleted. */
    readonly newSrc?: string;
}
/**
 * Draw the before and after versions of one changed media path.
 *
 * @param props - the kind, the addresses of the sides that exist, and the page's copy.
 * @returns the comparison.
 */
export declare function MediaComparison({ t, kind, path, oldSrc, newSrc }: MediaComparisonProps): ReactElement;
/**
 * One side's media address, for the pane that owns the selection.
 *
 * A small wrapper keeps the call sites from having to remember the key spelling
 * of `side`/`which` and lets the session id be omitted when there is none.
 *
 * @param path - the repository-relative path of that version.
 * @param side - the diff side or commit the preview belongs to.
 * @param which - the before or after version.
 * @param extra - the commit hash and cache-busting revision, when they apply.
 * @param sessionId - the session whose repository holds the path, when known.
 * @returns the raw address the element should fetch.
 */
export declare function mediaAddress(path: string, side: MediaSide, which: MediaVersion, extra: {
    readonly hash?: string;
    readonly rev?: number;
}, sessionId: string | undefined): string;
//# sourceMappingURL=media.d.ts.map