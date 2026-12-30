/**
 * Terminal state shared by every surface of the plugin.
 *
 * The Conversation tab, the global panel, and the right-sidebar tab are three
 * views of one account. Keeping the workspace consoles, selection, expansion,
 * filter, and saved commands in one external store is what makes a change in
 * one surface visible in the others without a reload.
 */
import { type CommandDef } from './commands.js';
import { type TerminalAccount, type TerminalSelection } from './terminals.js';
/** One consistent snapshot of the plugin's shared UI state. */
export interface TerminalState {
    readonly account: TerminalAccount;
    readonly selection: TerminalSelection | null;
    readonly expanded: readonly string[];
    readonly showAll: boolean;
    readonly commands: CommandDef[];
}
/** The stable store passed to every terminal surface. */
export interface TerminalStateStore {
    getSnapshot(): TerminalState;
    subscribe(listener: () => void): () => void;
    setAccount(next: TerminalAccount | ((current: TerminalAccount) => TerminalAccount)): void;
    setSelection(next: TerminalSelection | null | ((current: TerminalSelection | null) => TerminalSelection | null)): void;
    setExpanded(next: readonly string[] | ((current: readonly string[]) => readonly string[])): void;
    setShowAll(next: boolean | ((current: boolean) => boolean)): void;
    setCommands(next: CommandDef[] | ((current: CommandDef[]) => CommandDef[])): void;
}
/**
 * Create one store over the persisted terminal preferences.
 * @returns the store every surface shares for this plugin lifetime.
 */
export declare function createTerminalStateStore(): TerminalStateStore;
//# sourceMappingURL=terminal-state.d.ts.map