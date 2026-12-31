/**
 * Where the Git plugin exposes its entry points.
 *
 * The two locations are independent switches so a reader can keep the
 * Conversation tab without placing Git in the right sidebar, or the reverse.
 * Both start enabled so installing the plugin keeps its existing tab visible.
 */
/** One toggle in the plugin details page. */
export type EntryLocation = 'conversationTab' | 'rightSidebar';
/** The chosen entry locations. */
export interface EntryPrefs {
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