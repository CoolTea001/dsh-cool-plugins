/**
 * Per-console command activity.
 *
 * The shell reports accepted commands and prompt returns as private OSC
 * markers. This module removes those markers from the PTY byte stream, keeps
 * the last command per console, and fans the current activity out to every
 * open sidebar. A command is displayed without a prompt, in one line; it is
 * never inferred from terminal output or from individual keystrokes.
 */
/** Where the terminal plugin keeps state that belongs to it rather than a workspace. */
export declare const STATE_DIR: string;
/** One shell history file per console, named after its console id. */
export declare const HISTORY_DIR: string;
/** The activity a sidebar renders for one console. */
export type TerminalActivityPhase = 'running' | 'idle' | 'never';
/** One console's command phase plus its current or most recent command. */
export interface TerminalActivity {
    readonly phase: TerminalActivityPhase;
    readonly command?: string;
}
/** One semantic event recovered from the private OSC marker. */
export type ActivityMarker = {
    readonly type: 'run';
    readonly command?: string;
} | {
    readonly type: 'idle';
};
/** A filesystem-safe, collision-free stem for one console id. */
export declare function historyStem(consoleId: string): string;
/** The shell history file shared with a console's shell process. */
export declare function historyFilePath(consoleId: string): string;
/**
 * Read the latest command from a console's legacy shell history.
 *
 * New commands arrive through the shell markers, so this is only the seed for
 * consoles opened before activity tracking existed. zsh's extended format
 * prefixes each entry with `: timestamp:elapsed;`; bash stores one entry per
 * line and may prefix it with a timestamp comment.
 */
export declare function readLastHistoryCommand(consoleId: string): string | undefined;
/**
 * Split private activity markers out of a PTY byte stream.
 *
 * Chunks arrive at arbitrary byte boundaries, so a partial introducer or
 * partial marker is carried into the next call. Everything outside a marker
 * is returned byte-for-byte in `output`, in order.
 */
export declare class ActivityOutputParser {
    private pending;
    push(chunk: Buffer): {
        output: Buffer;
        markers: ActivityMarker[];
    };
}
/** One shared activity tracker for every live console and sidebar. */
export declare class ActivityTracker {
    private readonly lastCommands;
    private readonly running;
    private readonly known;
    private readonly streams;
    private keepalive;
    /** Whether a console's phase or preview differs from what was last sent. */
    snapshotFor(consoleId: string): TerminalActivity;
    /** Seed old histories lazily and return the requested consoles' states. */
    seed(consoleIds: readonly string[]): Record<string, TerminalActivity>;
    /** A command started in one live session. */
    setRunning(consoleId: string, sessionId: string, command?: string): void;
    /** The shell returned to its prompt in one live session. */
    setIdle(consoleId: string, sessionId: string): void;
    /** A history-derived command, used for shells without a preexec marker. */
    setLastCommand(consoleId: string, command: string): void;
    /** A live shell ended; its command is no longer running. */
    sessionEnded(consoleId: string, sessionId: string): void;
    /** Attach a sidebar's SSE stream and give it the current snapshot. */
    attachStream(res: any): void;
    /** Close every sidebar stream and release the keepalive timer. */
    dispose(): void;
    private remember;
    private publishIfChanged;
    private ensureKeepalive;
    private stopKeepalive;
}
//# sourceMappingURL=activity.d.ts.map