/**
 * The dialog that changes what one book is called, who it is by, and what it
 * looks like on the shelf.
 *
 * It is the shell's own `Modal`, so the portal, the mask, the focus trap,
 * Escape and returning focus to the menu row that opened it are the platform's.
 * What this module decides is the three fields, the instant check the fields
 * carry, and the order the Host is asked in.
 *
 * The cover is uploadable without leaving the card: the artwork on the left is
 * a button and a drop target at once, and a picked image is previewed locally
 * before anything is sent. That preview is the reason the draft is drawn through
 * `ClothCover` as well as `BookCover` — a book with no stored cover still has to
 * show the title being typed, and a book whose cover is being replaced has to
 * show the new one immediately.
 *
 * Saving is two requests, and the order is deliberate: the text is written
 * first, then the image. A failed upload therefore leaves the words saved and
 * says so, which is recoverable; the reverse would report "save failed" for a
 * change that had already landed and invite the reader to type it all again.
 */
import { type ReactElement } from 'react';
import { type BookSummary } from '../shared/contract.js';
import type { Translate } from './locales.js';
/** What the dialog is editing, and what it reports back. */
export interface BookEditorProps {
    t: Translate;
    /** The book as the shelf last read it. */
    book: BookSummary;
    onClose: () => void;
    /** Receives the book as the Host now stores it, so the card can update in place. */
    onSaved: (book: BookSummary) => void;
}
/**
 * Edit one book.
 *
 * @param props - the book, the translator, and the two commands.
 * @returns the modal, which is open for as long as it is mounted.
 */
export declare function BookEditor({ t, book, onClose, onSaved }: BookEditorProps): ReactElement;
//# sourceMappingURL=editor.d.ts.map