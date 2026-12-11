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

import { MAX_TRANSLATION_LANGUAGE_CHARS } from '../shared/contract.js'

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
  /**
   * Whether the AI companion marks the passages worth a slower read.
   *
   * Off by default because turning it on sends the chapter to a model. It is
   * this reader's choice on this machine, like the two above, so it lives here
   * rather than on the Host.
   */
  focusReading: boolean
  /**
   * Whether the companion translates each chapter as it is read.
   *
   * Separate from {@link focusReading} because the two cost different things: the
   * marks are one call per chapter, and a translation is a whole chapter's worth
   * of output. A reader may want one without the other, and the settings popover
   * offers them as two switches for that reason.
   */
  translateReading: boolean
  /**
   * The language the companion translates into, as the reader named it.
   *
   * A free-text name rather than an enum: the model is asked in prose, and a
   * reader who wants `文言文` or `pt-BR` should be able to say so. The empty
   * string means "follow the reading interface's language", which is the default
   * and is resolved where a translation is requested — see `resolveLanguage` in
   * `reading.tsx`.
   */
  translationLanguage: string
  /**
   * How a translated chapter is laid out.
   *
   * `only` draws the translation in place of the original, `original` draws the
   * chapter as it was imported, and `both` pairs every paragraph with its
   * translation. The choice belongs to the reader and survives the switch being
   * turned off, so turning it back on does not reset the layout they settled on.
   */
  translationMode: TranslationMode
}

/** The three layouts a translated chapter can be drawn in. */
export type TranslationMode = 'only' | 'original' | 'both'

/** Every mode, in the order the bar offers them. */
export const TRANSLATION_MODES: readonly TranslationMode[] = ['only', 'original', 'both']

/** Where the reader's preferences are remembered. */
const PREFERENCES_KEY = 'dsh.cool-reader.preferences.v1'

/** Font sizes the two controls step through, in px. */
export const FONT_SIZES = [15, 16, 17, 18, 20, 22, 25]

/** Line heights the control steps through. */
export const LINE_HEIGHTS = [1.6, 1.75, 1.85, 2, 2.15]

/** The defaults a first-time reader gets. */
export const DEFAULT_PREFERENCES: Preferences = {
  fontSize: 17,
  lineHeight: 1.85,
  hideTitles: false,
  focusReading: false,
  translateReading: false,
  translationLanguage: '',
  translationMode: 'both',
}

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
    // The same rule for the AI companion, and it matters more here: a missing
    // field read as "on" would send a chapter to a model without being asked.
    const focusReading = parsed.focusReading === true
    const translateReading = parsed.translateReading === true
    const translationLanguage = typeof parsed.translationLanguage === 'string'
      ? parsed.translationLanguage.trim().slice(0, MAX_TRANSLATION_LANGUAGE_CHARS)
      : DEFAULT_PREFERENCES.translationLanguage
    // A stored mode this version no longer draws reads as the default rather
    // than as no translation at all: the chapter is still translated, and the
    // layout is the part that was lost.
    const translationMode = TRANSLATION_MODES.includes(parsed.translationMode as TranslationMode)
      ? parsed.translationMode as TranslationMode
      : DEFAULT_PREFERENCES.translationMode
    return { fontSize, lineHeight, hideTitles, focusReading, translateReading, translationLanguage, translationMode }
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
