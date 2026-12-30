/**
 * Coordination between the primary terminal page and its right-sidebar mirror.
 *
 * Both surfaces connect to the same Host PTY by console id. The PTY has one
 * geometry, while each surface has its own container, so the primary surface
 * chooses the geometry and the right-sidebar surface renders at that geometry
 * instead of fighting it with a second resize.
 */
/** One terminal grid size. */
export interface TerminalSize {
    readonly cols: number;
    readonly rows: number;
}
/** Shared presence and geometry state for the two terminal surfaces. */
export interface TerminalViewSync {
    setPrimary(id: symbol, active: boolean): void;
    isPrimaryActive(): boolean;
    subscribePrimary(listener: () => void): () => void;
    publishGeometry(id: string, size: TerminalSize): void;
    geometryOf(id: string): TerminalSize | undefined;
    geometrySnapshot(): Readonly<Record<string, TerminalSize>>;
    subscribeGeometry(listener: () => void): () => void;
}
/**
 * Create the coordination store shared by the main and rightbar terminal views.
 * @returns the store used for the plugin lifetime.
 */
export declare function createTerminalViewSync(): TerminalViewSync;
//# sourceMappingURL=terminal-sync.d.ts.map