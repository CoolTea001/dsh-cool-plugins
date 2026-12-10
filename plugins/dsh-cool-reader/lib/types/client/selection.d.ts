/**
 * Reading a text selection into the anchor a note stores.
 *
 * The selection is the reader's, but the record is the chapter's: what survives
 * a re-render, a chapter change and a restart is a character range into
 * `Chapter.text`, never a live `Range`. This module is that conversion, and it is
 * the only place a selection is allowed to become one.
 *
 * Two details it has to get right:
 *
 * - The range may start or end in the whitespace between two blocks — a reader
 *   drags across a paragraph break — and `offsetsOfRange` answers null for a
 *   point it cannot place. A selection that cannot be placed is not offered at
 *   all, rather than offered and silently dropped when it is saved.
 * - The bar sits over the *first* line of the selection, not over its bounding
 *   box: a selection that reaches the bottom of the window has a bounding box
 *   whose bottom is off-screen, and a bar placed under it would be invisible.
 */
import { type NoteAnchor } from '../shared/contract.js';
import { type TextMap } from './text-map.js';
/** One live selection, in the coordinates a note stores. */
export interface SelectionRead {
    /** The passage, ready to be saved. */
    anchor: NoteAnchor;
    /** The selection's first line, in viewport coordinates. */
    rect: DOMRect;
}
/**
 * Read the current selection, if it is one the bar should offer for.
 *
 * A selection longer than {@link MAX_QUOTE_CHARS} is refused here rather than
 * offered and rejected on save: the cap is the record's, and a reader who
 * selected a whole chapter should learn that before they pick an action, not
 * after they have typed a thought about it.
 *
 * @param page - the element holding the chapter's markup.
 * @param map - the chapter's offset map.
 * @param chapterIndex - the chapter on screen.
 * @returns the anchor and where to draw the bar, or null when there is nothing
 *   to offer: no selection, a selection outside the chapter, a selection of
 *   whitespace only, or one longer than a note may quote.
 */
export declare function readSelection(page: HTMLElement, map: TextMap, chapterIndex: number): SelectionRead | null;
/**
 * Drop whatever is selected.
 *
 * The bar's buttons act on the selection they were opened for, so the selection
 * is cleared as part of acting: leaving it behind means a later click anywhere in
 * the page would offer the same bar again for a passage already annotated, and
 * keeps the browser's own blue wash over text this page now marks itself.
 */
export declare function clearSelection(): void;
//# sourceMappingURL=selection.d.ts.map