/**
 * The reading view: one book, one chapter at a time.
 *
 * A chapter arrives as HTML the Host already sanitized, so this view's only job
 * is to draw it inside the reader's own typography and remember where the reader
 * is. The book's own stylesheet was dropped at import; everything visible here
 * comes from this plugin's stylesheet.
 *
 * The page carries no surface of its own: the chapter is one centred measure
 * over the panel's transparent canvas, so a theme wallpaper shows through it.
 * Every control therefore lives in the dock — the dark capsule floating over the
 * bottom edge — rather than in a header or a contents rail, and the contents
 * themselves are a popover raised from that dock.
 *
 * Position is stored as a character offset into the chapter's text, never as a
 * scroll pixel or a page number: those change with font size, window width and
 * mode, and a book that forgets where its reader was whenever a window is
 * resized is worse than one that starts at the current chapter.
 *
 * Images in a chapter arrive as stored asset names; they are rewritten to the
 * asset route as the chapter is drawn.
 *
 * The prose scrolls through an edge fade rather than being cut off. That is
 * `@dsh-cool/ui`'s `PanelShadow`: a mask on the scroller, so the rows lose alpha
 * and the wallpaper behind them shows through, and it appears only while the
 * fold really hides a line. A painted gradient in the page's own colour could
 * not do that here — the page has no colour to paint with.
 */
import { type BookSummary, type NoteAnchor, type OutlineEntry } from './api.js';
import { type Preferences } from './preferences.js';
import type { Translate } from './locales.js';
/** Props the reading view takes from the page that owns it. */
export interface ReadingViewProps {
    t: Translate;
    book: BookSummary;
    outline: OutlineEntry[];
    preferences: Preferences;
    onPreferences: (next: Preferences) => void;
    onBack: () => void;
    /**
     * The note to open on arrival, from the notes page.
     *
     * It is an anchor rather than a note id because the arrival has to scroll to a
     * character, and the note may have been deleted between the click and the
     * load — in which case the reader still lands on the passage they asked for.
     */
    focus?: NoteAnchor | null;
}
/**
 * The reading view.
 *
 * @param props - the book, its outline, and the reader's preferences.
 */
export declare function ReadingView(props: ReadingViewProps): JSX.Element;
//# sourceMappingURL=reading.d.ts.map