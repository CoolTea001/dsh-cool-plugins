/**
 * Copy shortcuts for the terminal's xterm.js selection.
 *
 * xterm.js maps Ctrl+C straight to the PTY's interrupt byte, so selected text
 * has to be claimed before xterm sees the key. Windows consoles copy on plain
 * Ctrl+C when text is selected; elsewhere plain Ctrl+C must keep interrupting,
 * while Ctrl+Shift+C is the copy gesture. Keying on `code` keeps the physical
 * shortcut working on non-Latin layouts.
 */
export declare function copiesSelection(event: KeyboardEvent, windows: boolean): boolean;
/**
 * Whether Ctrl+V should reach the browser's native paste event instead of
 * xterm's quoted-insert byte. Windows consoles bind plain Ctrl+V to paste;
 * elsewhere it stays the terminal's literal-next key. Ctrl+Shift+V is left
 * alone everywhere because xterm does not consume it, so the browser's paste
 * event already reaches the terminal.
 */
export declare function pastesWithCtrlV(event: KeyboardEvent, windows: boolean): boolean;
/** The slice of xterm's Terminal the copy shortcut needs. */
export interface TerminalClipboardTarget {
    attachCustomKeyEventHandler(handler: (event: KeyboardEvent) => boolean): void;
    hasSelection(): boolean;
    getSelection(): string;
    clearSelection(): void;
}
/**
 * Route terminal clipboard gestures before xterm turns them into PTY bytes.
 *
 * Copying claims the selection-copy gesture; a successful write clears the
 * selection so the next Ctrl+C reaches the shell again, while a failed write
 * keeps it for another try. Pasting on Windows stops xterm from consuming
 * Ctrl+V without preventing the browser's default action: xterm's own paste
 * listener then reads the clipboard from the resulting paste event.
 */
export declare function attachClipboardShortcuts(term: TerminalClipboardTarget, windows: boolean, copy: (text: string) => Promise<boolean>): void;
//# sourceMappingURL=clipboard.d.ts.map