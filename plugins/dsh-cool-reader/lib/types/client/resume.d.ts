/**
 * Which book the Reader was last showing.
 *
 * The panel is unmounted whenever the reader switches to another page, so this
 * is the one piece of the page's own state that has to be written down: where
 * they were *inside* a book is the Host's record (see `ReadingProgress`), but
 * *which* book was open is a property of this reader on this machine.
 *
 * It lives in `localStorage` for the same reason the preferences do, and under
 * the same rule: a write that fails costs the restore, never a book.
 */
/** The book the Reader was last showing, or null when it was showing the shelf. */
export declare function readOpenBookId(): string | null;
/** Remember the book that is open, or null once the shelf is what is showing. */
export declare function writeOpenBookId(id: string | null): void;
//# sourceMappingURL=resume.d.ts.map