/**
 * The Reader panel.
 *
 * The page is the whole of the main area and has two states: the library grid,
 * and one book's reading view. They are states of one panel rather than two, so
 * opening a book is a move inside the page and going back returns to the grid
 * exactly as it was left.
 *
 * It is a global panel reached from the sidebar, not a conversation tab: a book
 * belongs to no session, and the library is the same wherever the reader is
 * working.
 *
 * The page owns no book data of its own. Every value is a plain record fetched
 * from the Host over this package's own same-origin routes (see `api.ts`); the
 * local state is which view is showing, which book is open, which chapter is
 * loaded, the import rows currently on screen, and the reading preferences.
 *
 * Reading preferences — font size and line height — live in `localStorage`
 * rather than on the Host: they are a property of this reader on this machine,
 * not of a book, and a preference that failed to save should not stop a book
 * from opening.
 *
 * The book that is open lives there too, and for a harder reason: this panel is
 * unmounted whenever the reader switches to another page, so `view` is rebuilt
 * from nothing on the way back. Where they were *inside* the book is the Host's
 * record; *which* book it was has to be written down here, or every visit would
 * open on the shelf again.
 */
import type { Translate } from './locales.js';
/** Props the shell hands a root-scoped `main` panel whose registration names this locale. */
interface ReaderViewProps {
    /** The translate seat, bound to this plugin's namespace by the shell. */
    t: Translate;
}
/**
 * The Reader panel.
 *
 * @param props - the shell's injected seats.
 */
export declare function ReaderView({ t }: ReaderViewProps): JSX.Element;
export {};
//# sourceMappingURL=library.d.ts.map