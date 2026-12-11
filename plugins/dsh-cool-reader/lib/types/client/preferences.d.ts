/**
 * The reader's own reading preferences, and where they are remembered.
 *
 * They live in `localStorage` rather than on the Host: they are a property of
 * this reader on this machine, not of a book, and a preference that failed to
 * save should not stop a book from opening.
 *
 * The page colour used to live here too. It is gone with the page surface: the
 * reading view is transparent so a theme wallpaper shows through, which leaves
 * only the values that still describe the text itself.
 */
/**
 * Everything the reading view needs beyond the book itself.
 *
 * `hideTitles` is the shelf's own setting rather than the reading view's, and it
 * lives here for the same reason the other two do: it is this reader's choice on
 * this machine, and the shelf has no Host record to keep it on.
 */
export interface Preferences {
    fontSize: number;
    lineHeight: number;
    /** Whether the shelf draws each book's title under its cover. */
    hideTitles: boolean;
    /**
     * Whether the AI companion marks the passages worth a slower read.
     *
     * Off by default because turning it on sends the chapter to a model. It is
     * this reader's choice on this machine, like the two above, so it lives here
     * rather than on the Host.
     */
    focusReading: boolean;
    /**
     * Whether the companion translates each chapter as it is read.
     *
     * Separate from {@link focusReading} because the two cost different things: the
     * marks are one call per chapter, and a translation is a whole chapter's worth
     * of output. A reader may want one without the other, and the settings popover
     * offers them as two switches for that reason.
     */
    translateReading: boolean;
    /**
     * The language the companion translates into, as the reader named it.
     *
     * A free-text name rather than an enum: the model is asked in prose, and a
     * reader who wants `文言文` or `pt-BR` should be able to say so. The empty
     * string means "follow the reading interface's language", which is the default
     * and is resolved where a translation is requested — see `resolveLanguage` in
     * `reading.tsx`.
     */
    translationLanguage: string;
    /**
     * How a translated chapter is laid out.
     *
     * `only` draws the translation in place of the original, `original` draws the
     * chapter as it was imported, and `both` pairs every paragraph with its
     * translation. The choice belongs to the reader and survives the switch being
     * turned off, so turning it back on does not reset the layout they settled on.
     */
    translationMode: TranslationMode;
}
/** The three layouts a translated chapter can be drawn in. */
export type TranslationMode = 'only' | 'original' | 'both';
/** Every mode, in the order the bar offers them. */
export declare const TRANSLATION_MODES: readonly TranslationMode[];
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