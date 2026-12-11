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

/**
 * Everything the reading view needs beyond the book itself.
 *
 * `hideTitles` is the shelf's own setting rather than the reading view's, and it
 * lives here for the same reason the other two do: it is this reader's choice on
 * this machine, and the shelf has no Host record to keep it on.
 */
export interface Preferences {
  fontSize: number
  lineHeight: number
  /** Whether the shelf draws each book's title under its cover. */
  hideTitles: boolean
}

/** Where the reader's preferences are remembered. */
const PREFERENCES_KEY = 'dsh.cool-reader.preferences.v1'

/** Font sizes the two controls step through, in px. */
export const FONT_SIZES = [15, 16, 17, 18, 20, 22, 25]

/** Line heights the control steps through. */
export const LINE_HEIGHTS = [1.6, 1.75, 1.85, 2, 2.15]

/** The defaults a first-time reader gets. */
export const DEFAULT_PREFERENCES: Preferences = { fontSize: 17, lineHeight: 1.85, hideTitles: false }

/** Read the stored preferences, falling back to the defaults on anything odd. */
export function readPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY)
    if (raw === null) return { ...DEFAULT_PREFERENCES }
    const parsed = JSON.parse(raw) as Partial<Preferences>
    const fontSize = typeof parsed.fontSize === 'number' && FONT_SIZES.includes(parsed.fontSize)
      ? parsed.fontSize
      : DEFAULT_PREFERENCES.fontSize
    const lineHeight = typeof parsed.lineHeight === 'number' && LINE_HEIGHTS.includes(parsed.lineHeight)
      ? parsed.lineHeight
      : DEFAULT_PREFERENCES.lineHeight
    // A document written before the shelf had this setting carries no field, and
    // reading it as "on" would hide every title for a reader who never asked.
    const hideTitles = parsed.hideTitles === true
    return { fontSize, lineHeight, hideTitles }
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

/**
 * Remember the preferences.
 *
 * Storage is written on every change rather than on unmount, so a closed tab
 * keeps the last choice; a full or disabled storage keeps the preference for
 * this mount and gives it up on reload rather than breaking reading.
 */
export function writePreferences(preferences: Preferences): void {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences))
  } catch {
    // See the doc comment: nothing here may stop a reader from reading.
  }
}
