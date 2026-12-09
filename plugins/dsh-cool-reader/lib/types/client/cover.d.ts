/**
 * How one book's cover is drawn, wherever it is drawn.
 *
 * Two shapes, one component: the artwork the book stored, or — when it stored
 * none — a bound cloth board with the title set as type. The card, the reading
 * view's head and the editor's preview all need the same answer, and the editor
 * needs it for a title the reader is still typing, so the board is driven by the
 * values it is given rather than by what is on disk.
 */
import type { ReactElement, ReactNode } from 'react';
import type { BookSummary } from './api.js';
/**
 * Pick a book's cloth from its id.
 *
 * A hash rather than a position: the shelf re-sorts as books are imported and
 * removed, and a colour keyed to the index would change on an unrelated import.
 * The id is the content hash, so one book keeps its binding for life — and a
 * reader renaming it does not re-bind it, which is the point.
 *
 * @param id - the book's stable id.
 * @returns one entry of {@link COVER_CLOTHS}.
 */
export declare function clothOf(id: string): string;
/**
 * Draw one book's cover from the summary the Host returned.
 *
 * The precedence — the reader's upload, then the book's own jacket, then the
 * cloth board — is the Host's answer in `coverKind`, not a decision taken here.
 * The page draws whichever image that says, and draws the board only when the
 * answer is that there is none to draw.
 *
 * @param props.book - the book, whose cover kind and version address its image.
 * @param props.badge - an overlay drawn on the artwork, such as the progress
 *   capsule.
 * @param props.title - overrides the book's title, for a draft being edited.
 * @param props.author - overrides the book's byline, for the same reason.
 * @param props.prefer - asks for a slot other than the one in effect; the
 *   editor uses it to preview the jacket a removal would fall back to.
 * @returns the artwork, or the cloth board when there is none to draw.
 */
export declare function BookCover(props: {
    book: BookSummary;
    badge?: ReactNode;
    title?: string;
    author?: string;
    prefer?: 'source';
}): ReactElement;
/**
 * The cover drawn for a book with no artwork: a bound cloth board.
 *
 * Everything inside is decorative — the card's own title below already names
 * the book — so the block is hidden from assistive technology and the byline is
 * dropped rather than announced twice.
 *
 * @param props.id - the book's id, which picks the cloth.
 * @param props.title - the title set on the board.
 * @param props.author - the byline; omitted when empty.
 * @param props.badge - an overlay drawn on the board.
 */
export declare function ClothCover(props: {
    id: string;
    title: string;
    author: string;
    badge?: ReactNode;
}): ReactElement;
//# sourceMappingURL=cover.d.ts.map