/**
 * Per-console command history for Windows cmd.exe, whose own history lives
 * only in memory for one shell process. Entries persist in localStorage under
 * the console id so reopening a console restores the commands it ran.
 */
/** Commands kept per console; older entries fall off after this many. */
export declare const HISTORY_LIMIT = 500;
/** The console's history list plus the current Up/Down traversal position. */
export interface HistoryState {
    readonly entries: readonly string[];
    /** 0..entries.length; entries.length means editing the live draft. */
    readonly index: number;
    /** What was typed before Up started traversing the history. */
    readonly draft: string;
}
/** One Up/Down step: the new state and the line text it recalls. */
export interface HistoryMove {
    readonly state: HistoryState;
    readonly text: string;
}
/** True for the Windows shell whose history has to be kept by the client. */
export declare function usesClientHistory(windows: boolean, shell: string): boolean;
/** A history positioned at the live draft, with nothing recalled yet. */
export declare function createHistory(entries?: readonly string[]): HistoryState;
/**
 * Up recalls older commands. An edited recalled line becomes the draft that
 * Down restores, matching the line editors' history behaviour. Null when there
 * is nothing to recall, so the caller can let the shell handle the key.
 */
export declare function historyUp(state: HistoryState, currentText: string): HistoryMove | null;
/**
 * Down moves towards the live draft and finally restores it. Null while
 * already on the draft, where the shell may handle Down itself.
 */
export declare function historyDown(state: HistoryState, currentText: string): HistoryMove | null;
/** Record a submitted command and leave any history traversal. */
export declare function rememberCommand(state: HistoryState, text: string): HistoryState;
/** Stop browsing old entries and point at an empty live draft. */
export declare function resetHistory(state: HistoryState): HistoryState;
/** Read one console's persisted entries, tolerating absent or damaged storage. */
export declare function loadConsoleHistory(consoleId: string): string[];
/** Persist one console's entries; storage failures degrade to session memory. */
export declare function saveConsoleHistory(consoleId: string, entries: readonly string[]): void;
//# sourceMappingURL=history.d.ts.map