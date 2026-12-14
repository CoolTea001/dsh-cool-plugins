/**
 * The shelf's settings dialog.
 *
 * It holds the things a reader can change about the shelf itself rather than
 * about a book: which model the companion calls, whether titles are drawn under
 * the covers, which language it translates into, and whether the library is
 * carried away as one archive and brought back. All four are the shell's own
 * `Modal` and controls, so the mask, the focus trap, Escape and the action row
 * are the product's; what this module owns is the sections and what each one
 * does with a refusal.
 *
 * The title switch writes through immediately. It is a display preference on
 * this machine, so there is nothing to lose by leaving the dialog with it, and
 * an OK button on a one-field form would only be a second click for the same
 * change. The backup pair is different: exporting downloads a file, so it says
 * so while it runs, and importing rewrites the shelf, so it is the one action
 * here that reports a result.
 */
import { type ReactElement } from 'react';
import type { Translate } from './locales.js';
import { type RestorePayload } from '../shared/contract.js';
/** The props the shelf hands the dialog. */
export interface ShelfSettingsProps {
    t: Translate;
    /** Whether shelf titles are currently hidden. */
    hideTitles: boolean;
    /** Called with the state the switch asks for, and remembered by the page. */
    onHideTitles: (next: boolean) => void;
    /** The language the companion translates into, or the empty string to follow DSH. */
    language: string;
    /** Called with the language the field now names, trimmed and bounded. */
    onLanguage: (next: string) => void;
    /**
     * Called after a restore answers, with what it did. The shelf re-reads only
     * when a book was written; see `library.tsx`.
     */
    onRestored: (payload: RestorePayload) => void;
    onClose: () => void;
}
/**
 * Render the shelf's settings dialog.
 *
 * @param props - the current preference, the two commands and the close seat.
 * @returns the modal, open for as long as it is mounted.
 */
export declare function ShelfSettings(props: ShelfSettingsProps): ReactElement;
//# sourceMappingURL=settings.d.ts.map