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

import { insertPluginStyles, wallpaperCss } from '@dsh-cool/ui'

/** Build-time define from tsdown.config.ts: the id the loader registers this bundle under. */
declare const __DSH_CD_PLUGIN_ID__: string

/** Class the Reader View renders on its root; the stylesheet's only anchor. */
export const READER_ROOT_CLASS = 'dsh-cr-root'

/** The reading column's own class, where the page typography applies. */
const PAGE_CLASS = 'dsh-cr-page'

/**
 * How far the reading pane's edge fades reach, in CSS pixels.
 *
 * One line of prose at the default size, so the dissolve reads as "the next line
 * is under the fold" rather than as a band laid across the text. It is exported
 * because two places have to agree on it: the `PanelShadow` prop that draws the
 * fade, and this sheet's page padding, which has to be at least this deep or the
 * first scrolled-under line starts already half dissolved.
 */
export const READING_SHADE_SIZE = 40

/**
 * CSS rules, one selector per line.
 *
 * The reader's own prefix is `dsh-cr-`; nothing here reuses a shell class name,
 * so a shell restyle cannot silently change this page.
 */
const READER_CSS = [
  // 1. The page frame. This is a global panel, not a conversation tab: the shell
  // hands it the whole main area, so the page owns its own column, its own
  // scroll regions and the macOS titlebar clearance — the same frame the shipped
  // first-level pages use (Plugins, Automated Tasks, Daily Post).
  // One value for the cover's corners, so the box that draws them and anything
  // later anchored to the edge cannot disagree about the arc.
  // The fallback cover's book face is declared here with the rest of the tokens:
  // it is a stack of system serifs, so a shelf of covers costs no font request.
  `.${READER_ROOT_CLASS}{--dsh-cr-cover-radius:7px;--dsh-cr-cover-serif:'Songti SC','Noto Serif SC','Source Han Serif SC',STSong,SimSun,Georgia,serif;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:transparent;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}`,

  // 2. Library.

  // The grid is auto-fill rather than a fixed count, so a wide window shows more
  // books instead of wider ones.
  `.${READER_ROOT_CLASS} .dsh-cr-column{box-sizing:border-box;width:100%;max-width:1080px;margin:0 auto;padding:0 clamp(20px,5vw,48px)}`,
  // 132px is the smallest a 2:3 cover can be and still show a title in the
  // fallback treatment; it also puts six or seven books on a wide pane instead
  // of four, which is what a shelf is for.
  `.${READER_ROOT_CLASS} .dsh-cr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:26px 18px;padding:4px 0 56px;align-content:start}`,
  `.${READER_ROOT_CLASS} .dsh-cr-card{display:flex;flex-direction:column;gap:6px;min-width:0;cursor:pointer;border:0;background:none;padding:0;text-align:left;color:inherit;font:inherit}`,
  `.${READER_ROOT_CLASS} .dsh-cr-card:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:4px;border-radius:6px}`,

  // The cover keeps a book's proportions whatever the source art is: a fixed
  // aspect box with the image fitted inside, so a portrait cover and a square
  // one sit in the same row without shifting it.
  // `box-sizing:border-box` is what keeps every cover the same box. The
  // fallback cover sets padding, and without this the padding is added on top
  // of the height `aspect-ratio` resolved, so a book with no cover came out
  // 12px shorter than its neighbours and broke the row's baseline.
  `.${READER_ROOT_CLASS} .dsh-cr-cover{position:relative;box-sizing:border-box;aspect-ratio:2/3;border-radius:var(--dsh-cr-cover-radius);overflow:hidden;background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-shadow-lv1)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-cover img{width:100%;height:100%;object-fit:cover;display:block}`,
  // The progress badge sits on the cover's bottom-right corner, inside the
  // rounded edge. Placement only: the capsule's geometry and both of its colours
  // are the shell's `Tag`, so this page names no colour of its own.
  //
  // The badge is inside `.dsh-cr-cover`, not the wrapper, so the cover's
  // `overflow:hidden` and radius clip it to the artwork — it can never overhang
  // the corner it is anchored to, whatever the capsule's own size grows to.
  //
  // No backdrop is needed. The shell's `solid` tone fills opaquely with
  // `label-primary` and writes in `bg-layer-3`, so it is its own backdrop and
  // reads the same on a white cover and a black one. A tinted tone needed a
  // plate here and still measured 2:1 on light artwork.
  //
  // `z-index` is what keeps the capsule above the fallback cover's block, which
  // is a stacking context of its own: left at `auto` the badge was painted under
  // the byline and a long author scrolled over it.
  `.${READER_ROOT_CLASS} .dsh-cr-cover-tag{position:absolute;right:6px;bottom:6px;z-index:4;display:inline-flex;pointer-events:none}`,
  // At 132px wide the cover has room for a 10px label, not for the default
  // capsule's full padding. "Finished" is a word rather than a number, so it is
  // held to the same 15px line box and never wraps: a two-line badge would grow
  // up over the artwork it is sitting on.
  //
  // The hairline is what a solid capsule still lacks: its fill matches the text
  // colour of the shell in reverse, so a dark badge on dark artwork disappeared
  // into the edge it sits on. The ring is drawn in the capsule's *own* foreground
  // colour (`bg-layer-3` is what `solid` writes in), so it always contrasts with
  // the fill it outlines and needs no second colour to stay correct in either
  // appearance.
  `.${READER_ROOT_CLASS} .dsh-cr-cover-tag > *{padding:0 5px;font-size:10px;line-height:15px;white-space:nowrap;font-variant-numeric:tabular-nums;box-shadow:0 0 0 .5px var(--dsw-alias-bg-layer-3)}`,
  // The card is its own positioning context so the actions trigger can ride the
  // cover's top-right corner without taking a row of its own: the reference
  // layout is cover, title, byline, and nothing else.
  `.${READER_ROOT_CLASS} .dsh-cr-cover-wrap{position:relative}`,
  // `z-index` is what lets the trigger be clicked at all on a book with no
  // artwork. The fallback cover positions its frame and body at z-index 2 and 3,
  // which paint over a sibling left at `auto`, and the body takes pointer events
  // (only the frame is `pointer-events:none`) — so the click landed on the cover
  // and bubbled to the card, opening the book instead of opening the menu. A
  // book with real artwork draws an unpositioned `<img>` and never showed the
  // fault. 5 clears the body and the progress capsule at 4; the two never
  // overlap.
  //
  // The wrapper is positioned so the trigger's own absolute placement is
  // measured against the cover rather than against `.dsh-cr-cover-wrap`'s
  // nearest positioned ancestor — and `display:inline-flex` gives the wrapper
  // no size of its own, so it cannot stretch the card.
  `.${READER_ROOT_CLASS} .dsh-cr-menu{position:absolute;top:6px;right:6px;z-index:5;display:inline-flex}`,
  `.${READER_ROOT_CLASS} .dsh-cr-more{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:color-mix(in srgb,#000 52%,transparent);color:color-mix(in srgb,#fff 100%,transparent);cursor:pointer;opacity:0;transition:opacity .12s ease-out}`,
  // Revealed on hover or keyboard focus, and always for a coarse pointer, which
  // has no hover to reveal it with. An open menu keeps it visible: the trigger
  // is the only thing that says what the list belongs to once the pointer moves
  // into the list, which is a portaled card outside the card's own hover.
  `.${READER_ROOT_CLASS} .dsh-cr-card:hover .dsh-cr-more,.${READER_ROOT_CLASS} .dsh-cr-card:focus-within .dsh-cr-more,.${READER_ROOT_CLASS} .dsh-cr-more[aria-expanded='true']{opacity:1}`,
  `.${READER_ROOT_CLASS} .dsh-cr-more:focus-visible{opacity:1;outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}`,
  '@media (hover:none){',
  `.${READER_ROOT_CLASS} .dsh-cr-more{opacity:1}`,
  '}',
  // A book with no artwork is drawn as a bound cloth board rather than an empty
  // box: a spine, a blind-stamped frame and the title set as type. Those three
  // shapes are what make a 132px rectangle read as a book beside real jackets —
  // a centred title on a grey rectangle reads as a placeholder.
  //
  // The board's fill is the cloth colour mixed into the platform module surface
  // rather than a colour of its own, so it follows the active appearance without
  // a second rule. The share was measured against both module surfaces, not
  // picked: a *lower* share was tried first and produced a board that sampled
  // exactly the dark page behind it (both (21,21,23)), so the whole shelf
  // vanished in the dark appearance. At 26–34% the board samples (189,199,208)
  // on the light surface and (50,59,69) on the dark one, and the ink keeps at
  // least 9:1 against it either way because it is still `label-primary`, which
  // flips with the theme.
  //
  // The title carries its own class rather than being matched as a bare `span`:
  // the badge is a `span` too, and a bare selector handed it the title's size
  // and colour, so a finished book's green capsule came out grey at 11.5px.
  //
  // The cloth itself arrives from the card as `--dsh-cr-cloth`: the eight tones
  // are per-book data (a binding does not change with the appearance), so they
  // live in the card's module rather than here. The fallback is a theme token,
  // so a card that somehow arrives without one still draws a themed board
  // instead of an unpainted box.
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback]{--dsh-cr-cloth:var(--dsw-alias-label-tertiary);--dsh-cr-board:var(--dsw-alias-bg-module-platform);background:linear-gradient(157deg,color-mix(in srgb,var(--dsh-cr-cloth) 26%,var(--dsh-cr-board)),color-mix(in srgb,var(--dsh-cr-cloth) 34%,var(--dsh-cr-board)))}`,
  // The spine: a darker band on the bound edge, with a hairline on each side of
  // it. The band is the one shape that survives a 132px card at a glance, which
  // is why the board leans on it rather than on a border all the way round.
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback]::before{content:"";position:absolute;inset:0 auto 0 0;width:10px;z-index:1;background:color-mix(in srgb,var(--dsh-cr-cloth) 58%,var(--dsh-cr-board));box-shadow:inset -1px 0 0 color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent),inset 1px 0 0 color-mix(in srgb,#fff 16%,transparent)}`,
  // The frame is pressed into the board, so it is a line drawn *in* the cloth
  // colour rather than a lighter panel: a filled inset left the board with two
  // visible rectangles and no depth.
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback]::after{content:"";position:absolute;inset:7px 7px 7px 17px;z-index:2;border-radius:2px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 11%,transparent);pointer-events:none}`,
  // The block inside the frame. It is positioned rather than padded, so the
  // spine and the frame keep their own insets at any cover size and the badge
  // can still sit under the text.
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-body{position:absolute;inset:7px 7px 7px 17px;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:11px 9px 15px;text-align:center}`,
  // Serif here and nowhere else in the page: a jacket is set in a book face and
  // the shelf is the one place that distinction earns its keep. The stack is
  // system faces only — a web font would be a request per cold shelf, and the
  // cover must draw before the library does.
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-title{font-family:var(--dsh-cr-cover-serif);font-size:11.5px;line-height:1.55;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}`,
  // The rule under the title, and the byline under that. Both are skipped
  // together when the book names no author — a divider with nothing under it
  // reads as a missing line rather than as a design.
  //
  // The byline wraps to two lines rather than eliding on one. A one-line clamp
  // cut "(美)Jesse James Garrett" to "(美)Jesse James Gar…" and a clipped
  // surname is the half that identifies the author. There is room for it: the
  // board's content box is 158px at a 132px card, and four title lines plus a
  // two-line byline measures 108px.
  //
  // 66% of `label-primary` rather than a label token: the tokens are named
  // against the page, and the byline is drawn on cloth. Measured against the
  // lightest board, 66% keeps 4.8:1 (and 5.8:1 in dark); a token such as
  // `label-tertiary` came out at 3.3:1 on the same board.
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-rule{width:13px;height:1px;flex:none;background:color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-author{max-width:100%;font-size:9px;line-height:1.25;letter-spacing:.03em;color:color-mix(in srgb,var(--dsw-alias-label-primary) 66%,transparent);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}`,

  // Two lines, always two lines: a fixed block height keeps every row's titles
  // on the same baseline whether a book is called 《活着》 or carries a
  // subtitle, and the clamp is what turns an overlong title into an ellipsis
  // instead of a third line that would push the next row down.
  `.${READER_ROOT_CLASS} .dsh-cr-card-title{margin-top:8px;font-size:12.5px;line-height:1.45;font-weight:500;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis;word-break:break-word;min-height:calc(1.45em * 2)}`,

  // 3. Page header, used by the library.

  // The library header is a title block, not a bar: a page heading, one line of
  // orientation under it, and the two controls a reader reaches for first. It
  // sits at the top of the main area, so on macOS it clears the hidden-inset
  // titlebar the way every first-level page does.
  `.${READER_ROOT_CLASS} .dsh-cr-header{box-sizing:border-box;padding:34px 0 18px;flex:0 0 auto}`,
  `[data-platform='darwin'] .${READER_ROOT_CLASS} .dsh-cr-header{padding-top:calc(34px + var(--dsh-frame-top-clearance,0px))}`,
  `.${READER_ROOT_CLASS} .dsh-cr-page-title{margin:0;font-size:30px;line-height:1.2;font-weight:650;letter-spacing:-.02em;color:var(--dsw-alias-label-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-page-sub{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}`,

  // Search and import share one row: the field absorbs the width, the button
  // keeps its own, and they wrap only when the pane is too narrow for both.
  //
  // Both controls are the shell's own — `Input` and `Button` from
  // `@dsh-cool/ui` — so their radius, fill, focus ring and disabled state are the
  // product's rather than this page's. What is left here is placement, plus the
  // one measurement the two controls disagree about: `Input`'s frame is a fixed
  // 32px with no size prop, while a default `Button` is 36px. Left alone the row
  // mismatches by 4px, so the field is set to the button's height and the button
  // keeps its own. One rule, one control, and the button's press, hover and
  // disabled states stay entirely the shell's.
  `.${READER_ROOT_CLASS} .dsh-cr-toolbar{display:flex;align-items:center;gap:10px;margin-top:20px;flex-wrap:wrap}`,
  // The field's frame belongs to `Input`; this box only gives it the toolbar's
  // flexible width. There is no clear affordance: the field is the shell's own
  // control, and a reader who wants it empty selects the text or presses Escape.
  `.${READER_ROOT_CLASS} .dsh-cr-search{display:flex;align-items:center;flex:1 1 260px;min-width:0}`,
  // 36px is the shell `Button`'s default height, which is what the field is being
  // matched to. `box-sizing` is already `border-box` on the shell's frame, so the
  // value is the outer height and the border costs nothing.
  `.${READER_ROOT_CLASS} .dsh-cr-search-field{display:flex;width:100%;flex:1 1 auto;min-width:0;height:36px}`,
  // The browser's own cancel button would sit inside the shell's frame with a
  // radius and colour of its own, so it is suppressed rather than restyled.
  `.${READER_ROOT_CLASS} .dsh-cr-search-field input::-webkit-search-cancel-button,`,
  `.${READER_ROOT_CLASS} .dsh-cr-search-field input::-webkit-search-decoration{-webkit-appearance:none;appearance:none}`,

  // 4. The library's empty state and drop target.

  `.${READER_ROOT_CLASS} .dsh-cr-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:40px 24px;text-align:center}`,
  `.${READER_ROOT_CLASS} .dsh-cr-empty-title{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-empty-body{font-size:12.5px;color:var(--dsw-alias-label-caption);max-width:34em;line-height:1.6}`,
  // The supported formats sit on one line: a quiet label, then one `Tag` per
  // suffix. Each suffix is the shell's own capsule rather than part of the
  // sentence, because a reader scanning this line is looking for the extensions
  // themselves and a run of `EPUB · Markdown · TXT` makes them hunt for the part
  // that matters. Only placement is set here — the tag's own fill, radius and
  // type are the shell's.
  `.${READER_ROOT_CLASS} .dsh-cr-formats{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin-top:6px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-formats-label{font-size:11.5px;letter-spacing:.02em;color:var(--dsw-alias-label-caption)}`,

  // The drop overlay covers the page rather than the window, so it never draws
  // over the conversation beside it.
  `.${READER_ROOT_CLASS} .dsh-cr-drop{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;border:2px dashed var(--dsw-alias-brand-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 82%,transparent);font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);pointer-events:none}`,
  `.${READER_ROOT_CLASS} .dsh-cr-result[data-status=failed]{color:var(--dsw-alias-state-error-primary)}`,

  // 4b. The edit dialog.
  //
  // The card is one column: the cover at the top, the fields under it, and one
  // action row at the bottom. A cover beside two fields was tried first and is
  // worse here — the dialog is narrow, so the artwork and the field column each
  // got half its width and both looked cramped, and the byline on the jacket was
  // set at a size the fields next to it made look accidental.
  //
  // The cover sits in a dashed frame because it is a target as much as a
  // preview: without an edge, a book with no artwork drew a cloth board floating
  // in the card with nothing to say it could be replaced, and a book with one
  // drew a picture that looked decorative rather than clickable. The dashed line
  // is DSH's own "something may be put here" face — the model-settings add
  // affordance uses the same 1px dashed border.
  //
  // Everything here is placement. The card, its mask, its header, the close
  // glyph, the field faces and the two buttons are all the shell's; this sheet
  // only decides how they sit next to each other.
  '.dsh-cr-edit-dialog{width:min(520px,100%)}',
  // The shell's `Modal` portals its card to `document.body`, which is outside
  // the reader's own root — and every rule that draws a cloth board is scoped to
  // that root. Without a scope of its own the dialog's cover collapsed to two
  // lines of bare text, which is what it looked like in the shipped build.
  //
  // So the dialog body carries the root class too, and this rule undoes the only
  // parts of it that describe a full-page pane rather than a box: the cover's
  // own styling, its radius and its serif stack then apply unchanged.
  '.dsh-cr-root.dsh-cr-edit-scope{display:block;width:auto;height:auto;min-height:0;overflow:visible;font-size:inherit;line-height:inherit}',
  '.dsh-cr-edit{display:flex;flex-direction:column;gap:18px}',
  // The frame is the drop target's own box, not the artwork's: padding inside it
  // gives the cover air, and the row of actions sits under the dashed edge so
  // the buttons are clearly outside the area that accepts a drop.
  '.dsh-cr-edit-cover{display:flex;flex-direction:column;align-items:center;gap:10px}',
  // 148px is a 132px cover plus the 8px of air on each side: the artwork keeps
  // the exact size the shelf draws it at, so the preview is the card the reader
  // will get rather than a smaller rendition of it.
  '.dsh-cr-edit-art{display:block;box-sizing:border-box;width:148px;padding:8px;border:1px dashed var(--dsw-alias-border-l3);border-radius:calc(var(--dsh-cr-cover-radius) + 4px);background:transparent;color:inherit;font:inherit;cursor:pointer;transition:border-color .12s ease-out,background-color .12s ease-out}',
  // The dashed edge brightens rather than being replaced by a solid one: the
  // shape of the affordance stays the same, so hovering does not redraw the
  // control the reader just aimed at.
  '.dsh-cr-edit-art:hover,.dsh-cr-edit-art:focus-visible,.dsh-cr-edit-art[data-drop]{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent)}',
  '.dsh-cr-edit-art:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
  // The cover inside keeps its own shadow on hover, which is what moves: the
  // frame is the area, the artwork is the thing being changed.
  '.dsh-cr-edit-art:hover .dsh-cr-cover,.dsh-cr-edit-art:focus-visible .dsh-cr-cover{box-shadow:var(--dsw-shadow-lv2)}',
  '.dsh-cr-edit-cover-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}',
  '.dsh-cr-edit-fields{display:flex;flex-direction:column;min-width:0}',
  '.dsh-cr-edit-label{margin:0 0 6px;font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary)}',
  '.dsh-cr-edit-input{margin-bottom:14px}',
  // The hint and the problem share one face and two colours: a hint is the
  // reader's own typing being measured, a problem is the Host refusing. Both
  // sit where the next field would start, so neither shifts the fields below it.
  '.dsh-cr-edit-hint{margin:-8px 0 12px;font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
  '.dsh-cr-edit-problem{margin:0 0 12px;padding:8px 10px;border-radius:6px;font-size:12px;line-height:1.55;color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}',

  // 5. The reading view.
  //
  // The reader is a positioning context and nothing else: the scroller fills it,
  // and the dock is placed against its bottom edge. The page and the dock are the
  // only two things on screen.
  // The reader is the query container for the two width decisions below. A
  // media query cannot make them: this panel's width is set by whichever sidebar
  // the reader has open, so a wide window can hold a 280px pane. Queries on the
  // pane itself ask the question that matters — how much room does the bar have.
  `.${READER_ROOT_CLASS} .dsh-cr-reader{container-type:inline-size;--dsh-cr-measure:38em;--dsh-cr-dock-ink:color-mix(in srgb,#fff 88%,transparent);--dsh-cr-dock-ink-strong:color-mix(in srgb,#fff 99%,transparent);--dsh-cr-dock-ink-dim:color-mix(in srgb,#fff 62%,transparent);--dsh-cr-dock-wash:color-mix(in srgb,#fff 13%,transparent);--dsh-cr-dock-wash-strong:color-mix(in srgb,#fff 21%,transparent);--dsh-cr-dock-line:color-mix(in srgb,#fff 16%,transparent);--dsh-cr-dock-track:color-mix(in srgb,#fff 22%,transparent);--dsh-cr-dock-fill:color-mix(in srgb,#0d0e12 80%,transparent);position:relative;display:flex;flex:1 1 auto;flex-direction:column;min-width:0;min-height:0;overflow:hidden}`,

  // The scroll region runs the full width of the panel, so its scrollbar sits at
  // the window edge; the centred measure lives inside it. `both-edges` keeps that
  // measure centred whether or not the chapter is scrolling.
  //
  // Nothing here states `overflow`: the element is `@dsh-cool/ui`'s
  // `PanelShadow`, whose `data-scroll="y"` rule owns both axes — and it clips the
  // blocked axis rather than hiding it, which is what stops a stray horizontal
  // `scrollTop`-style write from shifting the prose sideways. What this rule does
  // own is the box the shared mask is measured against.
  //
  // The shade's two ends are not equally visible, and that is expected rather
  // than broken. The top one is the working edge: prose dissolves as it slides
  // under the pane's top. The bottom one is hidden by the dock, whose own
  // blurred capsule is the edge there — a second fade under an opaque surface
  // would be work nobody can see. What keeps the end of a chapter readable is the
  // page's bottom padding, not the fade.
  `.${READER_ROOT_CLASS} .dsh-cr-reading{flex:1 1 auto;min-width:0;min-height:0;scrollbar-gutter:stable both-edges}`,
  // The page's top padding is never shallower than the edge fade, so the first
  // line has somewhere to travel before it reaches the dissolve. The bottom one
  // clears the dock with room to spare, which is also what keeps the last line
  // out from under the capsule at the end of a chapter.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS}{box-sizing:border-box;max-width:var(--dsh-cr-measure);margin:0 auto;padding:calc(max(${READING_SHADE_SIZE}px,clamp(40px,7vh,88px)) + var(--dsh-frame-top-clearance,0px)) 24px calc(132px + clamp(24px,5vh,56px));font-size:var(--dsh-cr-font-size,17px);line-height:var(--dsh-cr-line-height,1.85);color:var(--dsw-alias-label-primary);background:transparent;text-align:justify;word-break:break-word}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} a{color:var(--dsw-alias-brand-primary)}`,

  // 6. Chapter typography. This is the whole of what a book's own CSS is not
  // allowed to say: the reader decides these once, so every book looks like a
  // book rather than like the publisher's intent. Every surface is a wash of the
  // text colour rather than a panel fill, because the page paints nothing.

  // The chapter's title is the reader's own, drawn from the outline rather than
  // from the chapter's markup: a book sets its heading as a plain paragraph or
  // as nothing at all, so the title has to live outside the sanitized body. It
  // is set larger than an `<h1>` and left ungappy above, because it opens the
  // page rather than following prose.
  //
  // Two classes deep on purpose: it is an `<h1>` inside `.dsh-cr-page`, so the
  // chapter's own heading rules below match it too, and at one class they won on
  // specificity — the title came out at the body's `h1` size and weight.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-chapter-title{margin:0 0 .9em;font-size:1.62em;line-height:1.35;font-weight:650;letter-spacing:-.01em;text-align:start;text-indent:0;color:var(--dsw-alias-label-primary)}`,

  // The book's identity, as the page's first line: the title, then the author
  // held off it by the flex gap. It scrolls away with the prose and takes no
  // surface, so it names the book without becoming the header this view
  // deliberately has none of. Two classes deep because the page's own `p` rule
  // would otherwise outrank a single class and the line would arrive indented at
  // body size.
  //
  // The size follows the body's rather than being fixed, because a reader who
  // stepped the text up did so to read it and a 12px label would be the one line
  // they still could not. The bounds keep that from turning into a second title:
  // it never drops below the legible floor, and 14px is where it stops growing
  // toward the chapter title below it.
  //
  // Both spans stay unclamped. A title elided here is elided for good — the
  // shelf is no longer on screen to state it — so a long one wraps instead.
  //
  // The gap below is measured in the body's size rather than in pixels, because
  // the chapter title under it grows with that size too: a fixed 10px left the
  // two touching at 25px, where the title is 40px tall. At 1.5 of the body size
  // the air between them stays the same share of the heading it precedes, and
  // that share is about the heading's own height — the book line reads as the
  // label of the block below rather than as another line of the same block.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-book-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .9em;margin:0 0 calc(var(--dsh-cr-font-size,17px) * 1.5);font-size:clamp(11px,.72em,14px);line-height:1.5;letter-spacing:.02em;text-indent:0;text-align:start;color:var(--dsw-alias-label-tertiary)}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-book-head-title{font-weight:500;overflow-wrap:anywhere}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-book-head-author{overflow-wrap:anywhere}`,

  `.${READER_ROOT_CLASS} .${PAGE_CLASS} p{margin:0 0 calc(var(--dsh-cr-font-size,17px) * .9);text-indent:2em}`,
  // A paragraph that follows a heading or a break is not indented, which is what
  // makes a chapter opening read as an opening.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} h1+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} h2+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} h3+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} blockquote+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} hr+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} figure+p{text-indent:0}`,
  // The title and the body are siblings, so the opening paragraph is a child of
  // the body wrapper rather than a `+` sibling of the title: the rule above
  // cannot see it, and every chapter's first line would be indented under a
  // heading that already marks the opening.
  `.${READER_ROOT_CLASS} .dsh-cr-chapter-title+* > p:first-child{text-indent:0}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} h1,.${READER_ROOT_CLASS} .${PAGE_CLASS} h2,.${READER_ROOT_CLASS} .${PAGE_CLASS} h3,.${READER_ROOT_CLASS} .${PAGE_CLASS} h4,.${READER_ROOT_CLASS} .${PAGE_CLASS} h5,.${READER_ROOT_CLASS} .${PAGE_CLASS} h6{line-height:1.45;font-weight:600;margin:1.6em 0 .7em;text-indent:0;text-align:start}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} h1{font-size:1.45em;margin-top:.2em}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} h2{font-size:1.28em}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} h3{font-size:1.14em}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} h4,.${READER_ROOT_CLASS} .${PAGE_CLASS} h5,.${READER_ROOT_CLASS} .${PAGE_CLASS} h6{font-size:1em}`,

  `.${READER_ROOT_CLASS} .${PAGE_CLASS} blockquote{margin:1.2em 0;padding:0 0 0 1em;border-left:2px solid color-mix(in srgb,var(--dsw-alias-label-primary) 34%,transparent);opacity:.9;text-indent:0}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} blockquote p{text-indent:0}`,

  // Code keeps its own scroll: a long line in a narrow measure must not force the
  // whole page wider.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} pre{margin:1.2em 0;padding:12px 14px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);overflow:auto;font-size:.86em;line-height:1.6;text-align:start}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} code{font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:.92em}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} pre code{font-size:1em}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} :not(pre)>code{padding:.12em .34em;border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent)}`,

  // A table scrolls sideways rather than being squeezed into the measure.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} table{width:100%;margin:1.2em 0;border-collapse:collapse;font-size:.92em;display:block;overflow-x:auto}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} th,.${READER_ROOT_CLASS} .${PAGE_CLASS} td{border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent);padding:6px 10px;text-align:start;vertical-align:top}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} th{font-weight:600;background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent)}`,

  `.${READER_ROOT_CLASS} .${PAGE_CLASS} img{max-width:100%;height:auto;display:block;margin:1.4em auto;border-radius:6px}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} figure{margin:1.4em 0;text-indent:0}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} figcaption{margin-top:.5em;font-size:.86em;color:var(--dsw-alias-label-tertiary);text-align:center;text-indent:0}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} ul,.${READER_ROOT_CLASS} .${PAGE_CLASS} ol{margin:0 0 1em;padding-inline-start:1.8em}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} li{margin:.3em 0}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} hr{margin:2em 0;border:0;border-top:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent)}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} ruby rt{font-size:.5em;line-height:1}`,

  // 7. The dock, and the contents it raises.
  //
  // One capsule holds every action, floating over the bottom edge of the reading
  // pane. It is dark in both appearances on purpose — see the header comment —
  // and its blur is what keeps the prose scrolling behind it from competing with
  // its glyphs. The popover above it is docked rather than centred, so the
  // contents open where the button that asked for them sits.
  // The dock spans the pane and centres its own children rather than sizing
  // itself to them. `width:max-content` would be the obvious spelling, but it
  // makes the popover's `max-width` a percentage of an indefinite width, so a
  // pane narrower than the window let the contents list hang outside it.
  //
  // The span is layout only, and `pointer-events` is what separates the two.
  // This element is also the root the outside-pointer dismissal tests against,
  // and that test is `root.contains(target)`: with the box taking hits, the empty
  // band beside the popover — 311px on each side at a 1006px pane — counted as
  // "inside the dock", so clicking visibly blank page there did not close the
  // contents. Passing the hits through leaves the box as a layout frame and makes
  // the bar and the popover the only two things that are the dock to the pointer.
  `.${READER_ROOT_CLASS} .dsh-cr-dock{position:absolute;inset-inline:0;bottom:18px;z-index:6;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 16px;max-height:calc(100% - 24px);pointer-events:none}`,
  `.${READER_ROOT_CLASS} .dsh-cr-bar{display:flex;align-items:center;gap:2px;box-sizing:border-box;max-width:100%;padding:6px;border-radius:999px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:0 14px 36px color-mix(in srgb,#000 44%,transparent),0 2px 8px color-mix(in srgb,#000 30%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 11%,transparent);color:var(--dsh-cr-dock-ink);pointer-events:auto}`,
  `.${READER_ROOT_CLASS} .dsh-cr-bar-sep{flex:none;width:1px;height:18px;margin:0 4px;background:var(--dsh-cr-dock-line)}`,
  // 34px square is the smallest comfortable icon target inside a 46px capsule,
  // and keeps the bar short enough to leave the measure fully readable.
  `.${READER_ROOT_CLASS} .dsh-cr-dock-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:34px;height:34px;padding:0;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;cursor:pointer;transition:background-color .14s ease,color .14s ease,opacity .14s ease}`,
  `.${READER_ROOT_CLASS} .dsh-cr-dock-btn:hover:not(:disabled){background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-dock-btn:active:not(:disabled){background:var(--dsh-cr-dock-wash-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-dock-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:1px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-dock-btn[aria-expanded='true']{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
  // A disabled control dims rather than disappears: at 40% the glyph still says
  // which end of the book the reader is at, while the pointer says it is spent.
  `.${READER_ROOT_CLASS} .dsh-cr-dock-btn:disabled{opacity:.38;cursor:default}`,
  // The two font steps set text rather than a glyph, so they need the type sized
  // to the 16px icon box the other buttons draw in — at the bar's inherited 14px
  // they sat visibly smaller than their neighbours.
  `.${READER_ROOT_CLASS} .dsh-cr-dock-glyph{font-size:13px;line-height:1;font-weight:500;letter-spacing:-.01em;font-variant-numeric:tabular-nums}`,
  // The tooltip's anchor. It is a wrapper because a disabled button emits no
  // pointer events, so the bubble would never appear on the two controls that
  // need it most; a wrapper with no size of its own keeps the bar's own layout
  // exactly as the buttons set it.
  `.${READER_ROOT_CLASS} .dsh-cr-dock-tip{display:inline-flex;flex:none}`,

  // The chapter's own progress: a bare 4px track, no readout beside it. The band
  // around the track is the pointer's real target, because a 4px line cannot be
  // hit comfortably.
  //
  // The group wraps the control *and* its two dividers, so hiding the control on
  // a narrow window takes the dividers with it: left outside, the pair that
  // framed it would collapse into one doubled line in the middle of the bar.
  `.${READER_ROOT_CLASS} .dsh-cr-progress-group{display:flex;flex:none;align-items:center;gap:2px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-progress{display:flex;flex:none;align-items:center;height:34px;padding:0 8px;color:var(--dsh-cr-dock-ink)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-progress-track{position:relative;width:clamp(72px,13vw,132px);height:4px;border-radius:999px;background:var(--dsh-cr-dock-track);cursor:pointer;touch-action:none}`,
  `.${READER_ROOT_CLASS} .dsh-cr-progress-track::before{content:"";position:absolute;inset:-9px 0}`,
  `.${READER_ROOT_CLASS} .dsh-cr-progress-track:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:6px;border-radius:999px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-progress-fill{position:absolute;top:0;left:0;bottom:0;border-radius:inherit;background:var(--dsh-cr-dock-ink-strong);transition:width .12s linear}`,

  // The contents popover: the same capsule surface, raised above the bar.
  //
  // It is a surface with a fixed head and a scrolling list, not one scrolling
  // capsule: the heading has to stay put while a hundred chapter titles go past
  // it, or a reader who scrolled to the end has lost the word that says what
  // they are looking at. The list is `@dsh-cool/ui`'s `PanelShadow`, so the rows
  // dissolve where they continue instead of being cut against the rounded edge.
  `.${READER_ROOT_CLASS} .dsh-cr-toc{box-sizing:border-box;display:flex;flex-direction:column;width:min(384px,calc(100vw - 40px));max-width:100%;max-height:min(58vh,480px);overflow:hidden;border-radius:16px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:0 18px 44px color-mix(in srgb,#000 48%,transparent),0 2px 8px color-mix(in srgb,#000 32%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);color:var(--dsh-cr-dock-ink);pointer-events:auto}`,
  // The head is the word "Contents" and nothing else: the chapter count it used
  // to carry answered a question nobody asked while looking for a chapter.
  `.${READER_ROOT_CLASS} .dsh-cr-toc-head{flex:none;padding:11px 14px 9px;border-bottom:1px solid var(--dsh-cr-dock-line);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--dsh-cr-dock-ink-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-toc-list{flex:1 1 auto;min-height:0;overscroll-behavior:contain;padding:6px;scrollbar-width:thin}`,
  // A row is the title alone. The first version also printed the chapter's
  // ordinal, which read as a second, competing column of numbers beside prose
  // that is already numbered by the book itself — and the labels a reader scans
  // for are words, not positions.
  //
  // The title wraps to a second line rather than being elided on one: at this
  // width a Chinese chapter title loses the half that tells it apart from its
  // neighbours, and a list of identical prefixes is worse than a taller row.
  `.${READER_ROOT_CLASS} .dsh-cr-toc-entry{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;box-sizing:border-box;width:100%;padding:6px 10px;border:0;border-radius:9px;background:transparent;color:var(--dsh-cr-dock-ink);font:inherit;font-size:12.5px;line-height:1.5;text-align:left;overflow-wrap:anywhere;cursor:pointer}`,
  `.${READER_ROOT_CLASS} .dsh-cr-toc-entry:hover{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-toc-entry:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:-2px}`,
  // Nesting is read from the indent alone, so the deeper rows are not also made
  // smaller: a second size change on top of the indent makes a part title look
  // like a caption of the chapter under it.
  `.${READER_ROOT_CLASS} .dsh-cr-toc-entry[data-depth="1"]{padding-left:24px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-toc-entry[data-depth="2"]{padding-left:38px}`,
  // The current chapter is a wash plus brighter ink and nothing else.
  //
  // A left rule was tried and removed: an inset box-shadow cannot follow the
  // row's 9px radius, so it was painted as a white hook curling around the
  // corner — indistinguishable from a broken focus ring. `border-left` would
  // shift the text of exactly one row; a `::before` bar is the same problem as
  // the rule. The two channels that remain say which chapter is open without
  // drawing a shape.
  `.${READER_ROOT_CLASS} .dsh-cr-toc-entry[data-current]{background:var(--dsh-cr-dock-wash-strong);color:var(--dsh-cr-dock-ink-strong);font-weight:500}`,

  // 8. Narrow panes: the dock tightens instead of wrapping, because a capsule
  // that breaks into two rows stops reading as one surface. The progress track is
  // the widest thing in the bar, so it is what goes first; below that the two
  // dividers that frame it would be left as a doubled line, which is why the
  // control and its dividers share one group.
  '@container (max-width:600px){',
  `.${READER_ROOT_CLASS} .dsh-cr-progress-group{display:none}`,
  '}',
  '@media (max-width:760px){',
  `.${READER_ROOT_CLASS} .${PAGE_CLASS}{padding-left:18px;padding-right:18px}`,
  '}',

  // A reader who prefers reduced motion is not given a sliding fill or a
  // softened capsule.
  '@media (prefers-reduced-motion:reduce){',
  `.${READER_ROOT_CLASS} .dsh-cr-progress-fill,.${READER_ROOT_CLASS} .dsh-cr-dock-btn{transition:none!important}`,
  '}',

  // 9. The wallpaper hand-off. `dsh-cool-theme` paints a fixed layer behind the
  // shell and marks the document with `ct-bg-on` while it is mounted; rebinding
  // the two canvas tokens inside this root lets that image through any inner
  // surface that paints with them, and names nothing about the page's parts.
  wallpaperCss(READER_ROOT_CLASS),
].join('\n')

/**
 * Insert the Reader stylesheet.
 *
 * @returns the disposer that removes the sheet with the plugin.
 */
export function insertReaderStyles(): () => void {
  return insertPluginStyles(__DSH_CD_PLUGIN_ID__, READER_CSS)
}

/** The page class, exported so the reading view names it once. */
export { PAGE_CLASS }
