/**
 * The shell Toast presentation of the archive-then-purge deletion flow: the
 * undo message while a purge is pending, and the failure notice when an undo
 * or purge request fails.
 *
 * It lives in `shell.overlay` so the Toast and its timer survive the Settings
 * panel closing and the Session menu unmounting. Each new delete remounts the
 * Toast through its key, which restarts the hold the purge timer mirrors.
 */
import { type ReactElement } from 'react';
import { type Translate } from './locales.js';
/** The locale seat the Toast words its messages through. */
export interface SessionDeleteToastProps {
    readonly t: Translate;
}
/**
 * Render the undo Toast or the failure notice, whichever is current.
 *
 * @param props - the locale seat.
 * @returns the Toast, or null while there is nothing to report.
 */
export declare function SessionDeleteToast({ t }: SessionDeleteToastProps): ReactElement | null;
//# sourceMappingURL=delete-toast.d.ts.map