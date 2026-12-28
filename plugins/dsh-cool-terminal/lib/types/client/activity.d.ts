/**
 * Sidebar-facing command activity.
 *
 * The Host is the source of truth. This module only validates payloads,
 * normalizes command previews, and keeps a small localStorage cache so a page
 * refresh does not flash every card back to “never ran” before the snapshot
 * arrives.
 */
/** One console's command phase. */
export type TerminalActivityPhase = 'running' | 'idle' | 'never';
/** One console's phase plus the command that should be previewed. */
export interface TerminalActivity {
    readonly phase: TerminalActivityPhase;
    readonly command?: string;
}
/** The value used until the Host has answered for a console. */
export declare const NEVER_ACTIVITY: TerminalActivity;
/** Validate an untrusted activity payload. */
export declare function parseActivity(value: unknown): TerminalActivity | undefined;
/** Read the cached map; malformed entries are simply ignored. */
export declare function loadActivityCache(): Record<string, TerminalActivity>;
/** Persist the map, keeping the most recently inserted entries. */
export declare function saveActivityCache(activities: Readonly<Record<string, TerminalActivity>>): void;
/**
 * Collapse a command onto one readable line.
 *
 * Preview formatting is deliberately cosmetic: the untouched command stays in
 * the Host's record and in a title tooltip. Newlines become a visible return
 * marker rather than silently concatenating two commands into one word.
 */
export declare function previewCommand(command: string): string;
//# sourceMappingURL=activity.d.ts.map