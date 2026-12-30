/**
 * Where the terminal plugin exposes its entry points.
 *
 * Each location is an independent switch because a reader may want the
 * workspace panel without a conversation tab, or a conversation tab without a
 * right-sidebar shortcut. The defaults keep every existing entry visible.
 */
/** One toggle in the plugin details page. */
export type EntryLocation = 'leftSidebar' | 'conversationTab' | 'rightSidebar';
/** The chosen entry locations. */
export interface EntryPrefs {
    readonly leftSidebar: boolean;
    readonly conversationTab: boolean;
    readonly rightSidebar: boolean;
}
/** Every location shown while nothing has been saved. */
export declare const DEFAULT_ENTRY_PREFS: EntryPrefs;
/**
 * Read the current switches, loading them once.
 * @returns the same object until a switch changes.
 */
export declare function getEntryPrefs(): EntryPrefs;
/**
 * Change one switch and persist the whole set.
 * @param location - the switch to update.
 * @param enabled - whether the entry should be shown there.
 */
export declare function setEntryLocation(location: EntryLocation, enabled: boolean): void;
/** Subscribe to switch changes. */
export declare function subscribeEntryPrefs(listener: () => void): () => void;
//# sourceMappingURL=entry-prefs.d.ts.map