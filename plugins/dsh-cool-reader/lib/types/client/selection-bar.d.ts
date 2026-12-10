/**
 * The bar that appears over a selected passage.
 *
 * It is drawn by the reading view rather than by the page's dock because it
 * belongs to the selection: it is raised where the reader's pointer finished,
 * it goes away when the selection does, and it never exists without one.
 *
 * The buttons are words, not glyphs. Three icons for "underline", "wavy" and
 * "highlighter" would each have to be learned, while the three phrases say what
 * they do — and this bar is the first thing a reader meets in the feature, so it
 * is the wrong place for a legend.
 *
 * Placement is computed against the reading view's own box rather than the
 * window's, because the view is a panel that other chrome sits around: a bar
 * positioned by viewport coordinates would drift by however much that chrome
 * occupies, which on macOS is the title-bar clearance.
 */
import { type ReactElement } from 'react';
import type { NoteKind } from '../shared/contract.js';
import type { Translate } from './locales.js';
/** Props the reading view hands the bar. */
export interface SelectionBarProps {
    t: Translate;
    /** The selection's first line, in viewport coordinates. */
    rect: DOMRect;
    /** The reading view's own box, which the bar is positioned inside. */
    container: HTMLElement | null;
    /** Mark the passage, without writing anything about it. */
    onMark: (kind: NoteKind) => void;
    /** The reader dismissed the bar without choosing. */
    onDismiss: () => void;
}
/**
 * Render the selection bar.
 *
 * @param props - the selection, the container, and the mark command.
 */
export declare function SelectionBar({ t, rect, container, onMark, onDismiss }: SelectionBarProps): ReactElement;
//# sourceMappingURL=selection-bar.d.ts.map