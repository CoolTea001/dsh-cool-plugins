/**
 * The reader's own reading preferences, and where they are remembered.
 *
 * They live in `localStorage` rather than on the Host: they are a property of
 * this reader on this machine, not of a book, and a preference that failed to
 * save should not stop a book from opening.
 *
 * The page colour used to live here too. It is gone with the page surface: the
 * reading view is transparent so a theme wallpaper shows through, which leaves
 * only the two values that still describe the text itself.
 */
/** Everything the reading view needs beyond the book itself. */
export interface Preferences {
    fontSize: number;
    lineHeight: number;
}
/** Font sizes the two controls step through, in px. */
export declare const FONT_SIZES: number[];
/** Line heights the control steps through. */
export declare const LINE_HEIGHTS: number[];
/** The defaults a first-time reader gets. */
export declare const DEFAULT_PREFERENCES: Preferences;
/** Read the stored preferences, falling back to the defaults on anything odd. */
export declare function readPreferences(): Preferences;
/**
 * Remember the preferences.
 *
 * Storage is written on every change rather than on unmount, so a closed tab
 * keeps the last choice; a full or disabled storage keeps the preference for
 * this mount and gives it up on reload rather than breaking reading.
 */
export declare function writePreferences(preferences: Preferences): void;
//# sourceMappingURL=preferences.d.ts.map