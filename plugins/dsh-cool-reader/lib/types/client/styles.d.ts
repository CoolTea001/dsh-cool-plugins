/**
 * Package-owned stylesheet for the Reader panel.
 *
 * Two jobs live here.
 *
 * 1. The library page: the shelf, its search, and the empty states. Every chrome
 *    colour is a `--dsw-*` theme token, so the tab follows the active light or
 *    dark appearance — including third-party theme presets — instead of forcing
 *    a palette of its own.
 *
 * 2. The reading view: one centred measure of prose with no surface under it, and
 *    every control in one capsule floating over the bottom edge. The page paints
 *    nothing, so a theme wallpaper shows through the chapter itself; that is why
 *    there is no page colour to pick any more, and why the controls had to
 *    become a dark capsule — a themed control that inherited the wallpaper's
 *    brightness could not stay legible over a photograph.
 *
 * The capsule's own ink is the one literal colour in this sheet, and it is
 * deliberate: it is a *dark* surface in both appearances, which is what makes it
 * read over any wallpaper. The rest of its values are derived from that ink, so
 * the hover, the divider and the progress track cannot drift from it.
 */
/** Class the Reader View renders on its root; the stylesheet's only anchor. */
export declare const READER_ROOT_CLASS = "dsh-cr-root";
/** The reading column's own class, where the page typography applies. */
declare const PAGE_CLASS = "dsh-cr-page";
/**
 * How far the reading pane's edge fades reach, in CSS pixels.
 *
 * One line of prose at the default size, so the dissolve reads as "the next line
 * is under the fold" rather than as a band laid across the text. It is exported
 * because two places have to agree on it: the `PanelShadow` prop that draws the
 * fade, and this sheet's page padding, which has to be at least this deep or the
 * first scrolled-under line starts already half dissolved.
 */
export declare const READING_SHADE_SIZE = 40;
/**
 * Insert the Reader stylesheet.
 *
 * @returns the disposer that removes the sheet with the plugin.
 */
export declare function insertReaderStyles(): () => void;
/** The page class, exported so the reading view names it once. */
export { PAGE_CLASS };
//# sourceMappingURL=styles.d.ts.map