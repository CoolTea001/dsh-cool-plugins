/**
 * The small sheet that holds the passage a mark was made on, what the reader
 * wrote about it, and the three things that can be done to it.
 *
 * Clicking a marked passage opens it. The sheet reads top to bottom in the order
 * a reader would: the quotation, then the label with the one action that changes
 * the note, then the thought itself — either as text or as the field being
 * edited — and finally the two ways out, deleting the mark or closing the card.
 *
 * Saving the field writes the words and keeps the mark; deleting the mark
 * removes the record and the words with it. Those are the only two writes, and
 * both belong to the reading view, which owns the notes this card is drawn from.
 *
 * It is deliberately not the shell's `Modal`. That dialog portals to the body,
 * centres over the whole window and traps focus — all of which is right for
 * "edit this book" and wrong here, where the sheet has to sit beside the passage
 * being annotated so the reader can still see the words they are writing about.
 * It does keep the two behaviours a dialog owes a keyboard user: Escape closes
 * it, and closing returns focus to whatever opened it.
 */
import { type ReactElement } from 'react';
import { type NoteView } from '../shared/contract.js';
import type { Translate } from './locales.js';
/** Props the reading view hands the sheet. */
export interface NoteSheetProps {
    t: Translate;
    /** The note being shown, with the mark it carries and the words written about it. */
    note: NoteView;
    /** The reading view's box, which the sheet is positioned inside. */
    container: HTMLElement | null;
    /** Where the passage sits, so the sheet opens beside it. */
    anchorRect: DOMRect;
    onClose: () => void;
    /** Save a body for the note being shown, or for the one being composed. */
    onSave: (text: string) => Promise<string | null>;
    /** Drop the mark and whatever was written about it. */
    onRemove: () => Promise<string | null>;
}
/**
 * Render the note sheet.
 *
 * @param props - the note, the passage, and the two writes.
 */
export declare function NoteSheet({ t, note, container, anchorRect, onClose, onSave, onRemove }: NoteSheetProps): ReactElement;
//# sourceMappingURL=note-sheet.d.ts.map