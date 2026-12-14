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
  //
  // `--dsh-cr-mark` is the ink a note is drawn in. It is a variable rather than
  // a literal in the `::highlight()` rules for one reason: those rules cannot be
  // scoped by an ancestor. A highlight is painted against the document, so
  // `html.ct-bg-on ::highlight(...)` matches nothing — measured, not assumed —
  // and the wallpaper case has to be expressed as a value the `html` marker
  // changes rather than as a selector it gates.
  `.${READER_ROOT_CLASS}{--dsh-cr-mark:var(--dsw-alias-brand-primary);--dsh-cr-focus:var(--dsw-alias-brand-primary);--dsh-cr-highlight:var(--dsw-alias-state-warn-primary);--dsh-cr-cover-radius:7px;--dsh-cr-cover-serif:'Songti SC','Noto Serif SC','Source Han Serif SC',STSong,SimSun,Georgia,serif;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:transparent;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}`,
  // `dsh-cool-theme` marks a document whose appearance carries a wallpaper with
  // `ct-bg-on`. The reading surface is transparent, so on such a page a note's
  // line is drawn over a photograph: the accent colour measures about 1:1
  // against a mid-grey one, which is invisible. The prose's own ink is the one
  // colour known to contrast with what the text itself sits on, so a wallpaper
  // puts the line back to it.
  //
  // The selector is two classes deep on purpose. A bare `html.ct-bg-on` rule
  // loses to the `.dsh-cr-root` declaration above: both set the same property
  // and the root rule is more specific *and* closer in the tree, so the line
  // stayed accent-coloured on a wallpaper — measured, not assumed. Matching the
  // root's own class under the marker outranks it while still being one
  // declaration.
  'html.ct-bg-on .dsh-cr-root{--dsh-cr-mark:currentColor;--dsh-cr-focus:currentColor}',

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

  `.${READER_ROOT_CLASS} .dsh-cr-toolbar{display:flex;align-items:center;gap:10px;margin-top:20px;flex-wrap:wrap}`,
  // The two actions travel as one box: `space-between`-style spreading is not
  // wanted here — the field takes whatever the row has left — but the pair must
  // wrap together, and as loose children of a wrapping flex row one of them
  // could drop to a line of its own while the other stayed beside the field.
  `.${READER_ROOT_CLASS} .dsh-cr-toolbar-actions{display:flex;align-items:center;gap:10px;margin-left:auto}`,
  // The toolbar's last control is a glyph rather than a word: settings is not an
  // action on the shelf, and a third worded outline button beside two of the same
  // weight would have made the row read as three equal choices. It is square and
  // matches the import button's 36px height, so the row's right end stays one
  // line of aligned controls.
  `.${READER_ROOT_CLASS} .dsh-cr-settings-button{width:36px;padding:0;color:var(--dsw-alias-label-secondary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-settings-button:hover:not(:disabled){color:var(--dsw-alias-label-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-settings-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}`,
  // The status tabs are a row of `Pill`s, the same control the notes page's kind
  // filter uses and for the same reason: a pill takes the width of its own label
  // and its count rides inside it as a quieter number, where the shell's segmented
  // control would stretch "未读" and "正在读" to the same width and leave no room
  // for the counts.
  //
  // The row wraps rather than scrolling: four short words fit any pane this page
  // is drawn in, and a filter that scrolled sideways would hide the tab a reader
  // has not discovered yet.
  `.${READER_ROOT_CLASS} .dsh-cr-shelf-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:14px}`,
  // Tabular figures: the counts sit at the end of four labels of different
  // lengths, and a proportional digit pair makes them jump as the numbers change
  // when a book is opened or imports finish.
  `.${READER_ROOT_CLASS} .dsh-cr-shelf-count{font-variant-numeric:tabular-nums;opacity:.62}`,
  // The field's frame belongs to `Input`; this box only gives it the toolbar's
  // flexible width. There is no clear affordance: the field is the shell's own
  // control, and a reader who wants it empty selects the text or presses Escape.
  `.${READER_ROOT_CLASS} .dsh-cr-search{display:flex;align-items:center;flex:1 1 260px;min-width:0}`,
  // 36px is the shell `Button`'s default height, which is what the field is being
  // matched to. `box-sizing` is set here rather than inherited: the shell's field
  // frame is `content-box`, so 36px plus its 0.5px borders rendered 37px — a
  // pixel taller than the button and half a pixel proud of it in a centred row.
  // Measured, which is why the property is not left to a global reset.
  `.${READER_ROOT_CLASS} .dsh-cr-search-field{box-sizing:border-box;display:flex;width:100%;flex:1 1 auto;min-width:0;height:36px}`,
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

  // 4c. The settings dialog.
  //
  // Four sections under the header: the model picker, the title switch, the
  // language field, then the backup pair. The card, its header and its footer
  // are the shell's; this sheet decides only how wide the card is, how the blocks
  // sit, and how the one line of feedback looks under the buttons it belongs to.
  //
  // 600px rather than the 440 a two-field form wanted: the model picker's field
  // prints `provider / model / effort` on one line, and at 440 the longest real
  // route already ended in an ellipsis — the one value the reader opened the
  // dialog to read. The extra width over the old 520 gives the description and
  // the hint lines room to break at their own sentences instead of mid-phrase.
  // `100%` keeps a narrow window from being told what to do.
  '.dsh-cr-settings-dialog{width:min(600px,100%)}',
  // The sections are separated by a hairline rather than by space alone: four
  // settings of different heights read as one run of text at this measure, and the
  // line is what says where one answer ends.
  //
  // The rule is drawn on the following sibling so the first section never carries
  // a line above it, and it spans the body's full width instead of the section's
  // inset — a line that stopped short of the rows would read as a table cell.
  '.dsh-cr-settings{display:flex;flex-direction:column}',
  '.dsh-cr-settings-section{display:flex;flex-direction:column;gap:6px;min-width:0;padding:16px 0}',
  '.dsh-cr-settings-section:first-child{padding-top:0}',
  '.dsh-cr-settings-section:last-child{padding-bottom:0}',
  '.dsh-cr-settings-section+.dsh-cr-settings-section{border-top:.5px solid var(--dsw-alias-border-l3)}',
  // Three of the four sections are a copy column with its control on the trailing
  // edge: the hint is the label's own explanation, so the two read as one item and
  // the switch, the field or the button pair takes the right rather than a line of
  // its own. The model picker is the exception — it is a full-width field with no
  // room beside it.
  //
  // The control is centred on the whole copy column, label and hint together, so
  // it sits at the optical middle of the answer it belongs to. Top-aligning it
  // instead read as "beside the label", which left the two hard against the top
  // edge whenever the hint wrapped to a second line.
  '.dsh-cr-settings-row{display:flex;align-items:center;justify-content:space-between;gap:20px;min-width:0}',
  // The control column neither shrinks below what it needs nor grows: `flex:none`
  // is what keeps the copy taking the slack, so a long hint wraps instead of
  // squeezing the switch or the buttons.
  '.dsh-cr-settings-controls{display:flex;align-items:center;flex:none;gap:8px}',
  '.dsh-cr-settings-copy{display:flex;flex-direction:column;gap:2px;min-width:0}',
  '.dsh-cr-settings-label{font-size:13px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-primary)}',
  // The hint is one sentence on purpose, so it lands on one line in Chinese and
  // wraps to two at worst in German or Russian. A third line is the signal that a
  // translation ran long rather than a layout the reader has to step over.
  '.dsh-cr-settings-hint{margin:0;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-tertiary)}',
  // A short field, not a form row: the value is a language name, so 200px is
  // already more than the longest one this dialog expects and the rest of the row
  // stays with the copy. It keeps the shell field's 32px height.
  '.dsh-cr-settings-field{box-sizing:border-box;width:200px;flex:none}',
  '.dsh-cr-settings-actions{display:flex;align-items:center;flex:none;flex-wrap:wrap;justify-content:flex-end;gap:8px}',
  // The reader's window sets this dialog's available width, and a reader who
  // narrowed the panel to read prose gets a card little wider than its gutters.
  // Under this width the copy and its control stop fitting on one line — the hint
  // would be squeezed into a one-word column beside the field — so these two rows
  // drop the control under the copy while it keeps the trailing edge. The switch's
  // row is left alone: a 44px control still fits beside a short hint.
  '@media (max-width:520px){',
  '.dsh-cr-settings-row-wrap{flex-wrap:wrap;row-gap:10px}',
  '.dsh-cr-settings-row-wrap>.dsh-cr-settings-controls,',
  '.dsh-cr-settings-row-wrap>.dsh-cr-settings-actions{flex:1 1 100%}',
  // The field takes the row it was given rather than keeping its 200px measure,
  // which would leave the wrap looking like a lone, undersized control.
  '.dsh-cr-settings-field{width:100%}',
  '}',
  // The feedback is a wash under the pair it belongs to rather than a toast: a
  // result is to be read, not caught before it fades, and the dialog is where
  // the reader is still looking.
  //
  // The three tones are the shell's three states. Success is not painted in
  // `--dsw-alias-state-success-primary` directly: that green measures 2.1:1
  // against its own 9% wash, which is unreadable at 12px. Mixing it into the
  // label colour instead gives a deeper green that follows the light and dark
  // appearances and measures 4.6:1 on the wash and 4.8:1 on white — measured,
  // not guessed. The raw token still paints the glyph, where it is decoration
  // rather than text and only has to be recognizable.
  '.dsh-cr-settings-notice{display:flex;align-items:flex-start;gap:6px;margin:2px 0 0;padding:8px 10px;border-radius:6px;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}',
  '.dsh-cr-settings-notice-glyph{flex:none;display:inline-flex;margin-top:1px;color:var(--dsw-alias-state-success-primary)}',
  '.dsh-cr-settings-notice[data-tone=success]{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 62%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent)}',
  '.dsh-cr-settings-notice[data-tone=bad]{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}',
  '.dsh-cr-settings-notice[data-tone=bad] .dsh-cr-settings-notice-glyph{color:inherit}',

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
  // The AI companion: the one control in the bar that is text rather than a
  // glyph. The capsule is a dark surface in both appearances, so everything here
  // is mixed toward the dock's own ink rather than read from a page token.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-wrap{position:relative;display:inline-flex;flex:none;align-items:center}`,
  // The button's own text is the control's name. Its default ink is the bar's
  // dim tone, so a reader scanning the capsule finds it as one more quiet
  // control; the accent appears only when the companion is actually on, which is
  // what makes "there is a model in this book" visible without opening anything.
  //
  // The accent is the business blue rather than `brand-primary`: the dock is dark
  // in both appearances, and `brand-primary` is near-black in the light one, so
  // it would put dark text on a dark fill. The business blue is the same hue in
  // both, and is mixed toward the dock's ink so a 12.5px label stays legible.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--dsh-cr-dock-ink-dim);font:inherit;font-size:12.5px;font-weight:600;line-height:1;letter-spacing:.01em;white-space:nowrap;cursor:pointer;transition:background-color .14s ease,color .14s ease}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn:hover{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:1px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn[aria-expanded='true']{background:var(--dsh-cr-dock-wash-strong);color:var(--dsh-cr-dock-ink-strong)}`,
  // On, but idle: the accent. Working: the label's own glow and the shell's
  // sweep supply the motion, so the base colour stays the accent — a third
  // colour change on one piece of text would fight the other two.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-on]{color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,var(--dsh-cr-dock-ink-strong))}`,
  // Working: the label lights up and breathes.
  //
  // The shell's sweep alone was not enough. It crosses a four-glyph label in
  // about a second, and at 12.5px it reads as a glint the reader may well be
  // looking away for. A glow that stays on the whole time and pulses slowly says
  // "something is running here" continuously, and is legible from across the
  // page without the reader having to catch the moment the sweep passes.
  //
  // Two layers, because either alone was thin on a dark capsule: a `text-shadow`
  // on the glyphs so the letters themselves are the light source, and a soft
  // wash behind them so the light has a body. A halo drawn *outside* the pill
  // was tried first and dropped — it read as a blue smudge on the capsule's
  // edge rather than as the label being alight.
  //
  // The shadow is on the text rather than on a `::before` painted behind it:
  // `text-shadow` follows the glyph outlines, which is what makes it a glow
  // rather than a coloured blob the label happens to sit on. It is animated
  // through `filter` on the wrapper instead of by restating the shadow, because
  // a filter is one compositor property while a re-declared shadow has to be
  // re-rasterised every frame.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-busy] .dsh-cr-ai-text{text-shadow:0 0 10px color-mix(in srgb,var(--dsw-alias-state-business-primary) 90%,transparent),0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary) 70%,transparent);animation:dsh-cr-ai-breathe 2.2s ease-in-out infinite}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-busy]::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(70% 120% at 50% 50%,color-mix(in srgb,var(--dsw-alias-state-business-primary) 26%,transparent),transparent 70%);pointer-events:none}`,
  // Two thirds of the cycle is spent bright: a glow that spends half its time
  // fading out reads as a flicker, and this one is meant to be a steady pulse.
  //
  // The filter is on the label's wrapper, so the shell's own sweep under it
  // brightens with the glyphs. That is wanted — the two are one effect — but it
  // is also why the breath is not an `opacity` animation: opacity would take the
  // sweep's contrast down with the breath's trough, and this way the trough only
  // returns the label to its normal colour.
  '@keyframes dsh-cr-ai-breathe{0%,100%{filter:brightness(1)}66%{filter:brightness(1.45)}}',
  // `TextShimmer` draws its own overlay; the button only has to keep the label
  // from being selectable by a stray drag across the dock, which would otherwise
  // put a caret in a control.
  //
  // The sweep's colour is rebound here, and this is the half of the old effect
  // that was actually broken: `--dsw-alias-label-shimmer` is defined for text on
  // a *page* — black at 30% alpha in the light appearance, white at 45% in the
  // dark one. The capsule is dark in both appearances (see the top of this
  // sheet), so in the light appearance the token painted the sweep as a faint
  // shadow over the label: the animation ran, and a shadow on a dark capsule is
  // invisible. Rebound to a light of the same hue as the glow above, so the two
  // layers read as one thing brightening.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-text{user-select:none;--dsw-alias-label-shimmer:color-mix(in srgb,#fff 78%,var(--dsw-alias-state-business-primary))}`,
  // The popover. Its material is the shell's `MenuSurface` — the translucent
  // fill, the 40px backdrop blur and the prominent elevation are that
  // component's, so this panel is the same glass as every menu in the product
  // rather than a second one tuned by hand. What is set here is only the box
  // this particular form needs: a width that fits two sentences, and the 12px
  // card radius of a compact menu.
  //
  // It is positioned against the dock from the trigger's own box, and it is
  // mounted as a **sibling of the bar** rather than inside it. That is the
  // important part: the bar carries a `backdrop-filter`, so it is a backdrop
  // root, and a blur inside it samples the capsule — nearly empty — instead of
  // the page. The glass then stops being glass and the prose shows through the
  // labels, which is exactly the fault this placement fixes.
  //
  // Absolute against the dock rather than fixed against the viewport: the
  // reader's root is a size container, which is a containing block for
  // positioned descendants, so viewport coordinates land in the wrong space the
  // moment the panel is not at the window's origin.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-pop{position:absolute;right:0;bottom:0;z-index:2;box-sizing:border-box;display:flex;flex-direction:column;gap:0;width:min(288px,calc(100vw - 40px));padding:4px;border-radius:var(--dsw-radius-md);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);pointer-events:auto}`,
  // The rows take the shell's menu-row metrics: 13px label, secondary hint, the
  // same 8px inset a menu item has, and a l2 hairline between two rows.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-row{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:9px 8px;border-radius:var(--dsw-radius-sm)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-row + .dsh-cr-ai-row{border-top:0.5px solid var(--dsw-alias-border-l2);border-radius:0 0 var(--dsw-radius-sm) var(--dsw-radius-sm)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-row-copy{display:flex;flex-direction:column;gap:3px;min-width:0}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-row-label{font-size:13px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-ai-row-hint{font-size:11.5px;line-height:1.55;font-weight:400;color:var(--dsw-alias-label-tertiary)}`,
  // The switch is the shell's, so only its room beside the copy is set here: it
  // must not shrink when a description wraps to three lines.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-row-switch{flex:none;margin-top:1px}`,

  // The translation mode bar: a second, smaller capsule above the dock.
  //
  // It is a row of three plain words rather than a segmented control, because the
  // shell's segmented control paints from page tokens and this surface is the
  // dock's own dark fill. The current choice is marked by a filled pill, so the
  // state is visible without reading three buttons.
  `.${READER_ROOT_CLASS} .dsh-cr-trbar{display:flex;align-items:center;gap:2px;box-sizing:border-box;padding:3px;border-radius:999px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:0 10px 26px color-mix(in srgb,#000 40%,transparent),0 1px 4px color-mix(in srgb,#000 26%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);color:var(--dsh-cr-dock-ink);pointer-events:auto}`,
  `.${READER_ROOT_CLASS} .dsh-cr-trbar-btn{padding:5px 12px;border:0;border-radius:999px;background:transparent;color:var(--dsh-cr-dock-ink-dim);font:inherit;font-size:11.5px;line-height:1.3;font-weight:500;white-space:nowrap;cursor:pointer;transition:background-color .14s ease,color .14s ease}`,
  `.${READER_ROOT_CLASS} .dsh-cr-trbar-btn:hover{color:var(--dsh-cr-dock-ink-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-trbar-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:-1px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-trbar-btn[data-current]{background:var(--dsh-cr-dock-wash-strong);color:var(--dsh-cr-dock-ink-strong)}`,

  // The paired translation, inserted beside each paragraph in `both` mode.
  //
  // The translation is set at the body's own size and line height, with the
  // paragraph's own indent and margin: it is the same text in another language,
  // so it reads as the next paragraph rather than as a caption under the first.
  // A smaller size was tried and it made every paragraph pair look like a
  // quotation with an attribution — the reader could not tell the sentence of
  // record from the gloss without checking the language.
  //
  // Only the colour drops a level, which is what tells the two apart at a glance
  // without altering either one's shape. The margin is inherited from the page's
  // own `p` rule, so the pair is spaced as two paragraphs of the same chapter.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-tr{margin:0 0 calc(var(--dsh-cr-font-size,17px) * .9);text-indent:2em;font-size:inherit;line-height:inherit;color:var(--dsw-alias-label-tertiary);text-align:justify}`,
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-tr a{color:inherit}`,
  // An inline element the `only` mode emptied — a link whose whole label was
  // replaced by the paragraph's translation — would otherwise keep a tab stop
  // and a fragment target on nothing.
  `.${READER_ROOT_CLASS} .${PAGE_CLASS} [data-cr-emptied]{display:none}`,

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

  // 8. Notes: the bar over a selection, the sheet it opens, the lines in the
  // prose, and the page that lists everything written.
  //
  // The bar is the dock's dark capsule in miniature: it floats over the same
  // wallpaper-backed prose, so a surface that inherited the page's brightness
  // would vanish against half the backgrounds a preset can paint. Reusing the
  // dock's own ink variables is what keeps the two from drifting apart.
  `.${READER_ROOT_CLASS} .dsh-cr-selbar{position:absolute;z-index:8;display:flex;align-items:center;gap:2px;box-sizing:border-box;padding:4px;border-radius:999px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);box-shadow:0 10px 26px color-mix(in srgb,#000 40%,transparent),0 1px 4px color-mix(in srgb,#000 26%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);color:var(--dsh-cr-dock-ink)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-selbar-btn{flex:none;padding:5px 11px;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:12.5px;line-height:1.35;white-space:nowrap;cursor:pointer;transition:background-color .12s ease,color .12s ease}`,
  `.${READER_ROOT_CLASS} .dsh-cr-selbar-btn:hover{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-selbar-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:-2px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-selbar-sep{flex:none;width:1px;height:14px;background:var(--dsh-cr-dock-line)}`,

  // The scrim under the card. It sits above the bar and below the card, so an
  // open card is the only thing in the pane that can be clicked: the dock, the
  // passage and the selection bar are all behind it. Its colour is the shell's
  // own mask token, so it follows the light or dark appearance rather than
  // naming a wash of its own, and it is thin enough that the prose the card
  // quotes stays legible behind it.
  `.${READER_ROOT_CLASS} .dsh-cr-scrim{position:absolute;inset:0;z-index:8;background:var(--dsw-alias-bg-mask-1);backdrop-filter:blur(1px);-webkit-backdrop-filter:blur(1px);cursor:default}`,

  // The sheet is opaque where the bar is translucent: it holds a passage and a
  // text field to type into, and half a paragraph showing through either is not
  // a surface a reader can write on.
  `.${READER_ROOT_CLASS} .dsh-cr-note{position:absolute;z-index:9;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;max-height:min(60%,420px);padding:14px;border-radius:14px;background:var(--dsw-alias-bg-overlay);box-shadow:var(--dsw-shadow-lv2),0 0 0 1px var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);overflow:auto;overscroll-behavior:contain}`,
  // The card takes focus on open so Escape and Tab work, but it is not a
  // control: a focus ring around the whole sheet read as a second, heavier
  // border, so the card deliberately draws none. The two buttons inside it keep
  // the shell's own focus treatment.
  `.${READER_ROOT_CLASS} .dsh-cr-note:focus-visible{outline:none}`,
  // The passage, marked by a rule rather than by a coloured plate: the same
  // quotation appears on the notes page, where a tint would compete with the
  // kind's own capsule.
  //
  // It never shrinks. The card is a flex column with a height cap, so whatever
  // can shrink will: the quotation is the one part of the card that says what
  // the thought is about, and a long body used to squeeze it to a single clipped
  // line. Four lines is the cap, held by the clamp rather than by the layout.
  `.${READER_ROOT_CLASS} .dsh-cr-note-quote{flex:none;margin:0;padding:0 0 0 10px;border-left:2px solid var(--dsw-alias-border-l2);font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;overflow-wrap:anywhere}`,
  // The "my thought" line: the label on the left, and the one action that
  // changes the note on the right.
  //
  // The two are a heading and its text, so they are separated on both channels a
  // reader reads a hierarchy through: the label is the card's primary ink at
  // 13px, the body one step down the neutral ramp at 12px — a full point and one
  // neutral step, which is the smallest pair that still reads as a hierarchy
  // rather than as two sizes a reader has to measure. Uppercasing the
  // label was tried and removed — it changes nothing in Chinese, and in English
  // it sets "MY THOUGHT" as a shout beside a quoted passage. A bare mark has no
  // body, and says so in the caption ink, italic, so that "nothing written yet"
  // cannot be mistaken for words the reader actually wrote.
  `.${READER_ROOT_CLASS} .dsh-cr-note-head{display:flex;align-items:center;gap:8px;flex:none;min-height:28px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-label-name{flex:none;font-size:13px;font-weight:500;line-height:20px;letter-spacing:.02em;color:var(--dsw-alias-label-primary)}`,
  // The body is the card's only flexible part, and it is the one that gives way
  // to a long thought: `min-height:0` is what lets a flex item shrink past its
  // content and scroll, which is how the quotation above it, the label and the
  // two actions below it keep their height.
  //
  // It still keeps two lines. Without that floor a pane short enough to leave the
  // body four pixels drew a sliver of text under the quotation, which reads as a
  // rendering fault rather than as a scrollable region; below two lines the card
  // itself scrolls instead, which `overflow` on the card is for.
  `.${READER_ROOT_CLASS} .dsh-cr-note-empty{flex:none;margin:0;font-size:12px;line-height:1.6;font-style:italic;color:var(--dsw-alias-label-caption)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-body{flex:1 1 auto;min-height:3.4em;margin:0;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary);overflow:auto;overflow-wrap:anywhere;overscroll-behavior:contain}`,
  // The field is the body being edited, so it takes the body's own type: at the
  // read font size a saved note and the same note open in the field would sit at
  // two sizes, and the text would appear to jump when the reader starts typing.
  //
  // It is the same flexible part of the card the body is, and for the same
  // reason: a field shorter than its text is the one thing a reader can scroll,
  // and `min-height:0` is what lets it give way instead of pushing the actions
  // off the card.
  `.${READER_ROOT_CLASS} .dsh-cr-note-field{flex:1 1 auto;min-height:96px;box-sizing:border-box;width:100%;max-height:220px;padding:9px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:1.7;resize:vertical}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-field:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-1px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-problem{margin:0;padding:7px 9px;border-radius:6px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex:none;padding-top:2px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-spacer{flex:1 1 auto}`,
  // Everything in the card that changes the note is a word, not a button: write
  // and edit, save and cancel, delete. The card is a reading surface that
  // happens to be editable, and a row of filled controls over the passage turns
  // it into a form. The tone is what tells them apart — brand for the action
  // that commits, the prose's own ink for the one that backs out, the error
  // colour for the destructive one — and underlining on hover is the only extra
  // affordance any of them gets. Close stays the shell's outline `Button`, the
  // single control that dismisses the card.
  `.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text{padding:0 4px;font-size:12.5px;font-weight:500;line-height:20px;background:transparent}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text[data-tone='brand']{color:var(--dsw-alias-brand-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text[data-tone='plain']{color:var(--dsw-alias-label-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text[data-tone='danger']{color:var(--dsw-alias-state-error-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text:hover:not(:disabled),.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text:active:not(:disabled){background:transparent;text-decoration:underline;text-underline-offset:3px}`,

  // 8b. The three marks a reader can put on a passage.
  //
  // The three are independent: any of them may be bare or carry a thought, and
  // the mark is what the reader chose, so it is not a state the body moves the
  // record out of. The shapes are the three a reader already knows from paper:
  // a rule under the words, a wavy rule under them, a wash behind them.
  //
  // A line is drawn in the theme's accent colour rather than in the prose's own
  // ink. At `currentColor` the line is the same weight and colour as the text,
  // and on a dense page the reader cannot tell a marked passage from a normal
  // one — the mark had to be found by remembering where it was put. The colour
  // is the theme's accent token, read through `--dsh-cr-mark`, which a wallpaper
  // flips back to the prose's ink (see the root rule). It is deliberately *not*
  // the error colour it was first proposed with: a red underline reads as "this
  // is wrong", shares its palette with the delete control and with form
  // validation, and one of its two theme values measures about 1:1 against the
  // light reading surface.
  //
  // `text-underline-offset` is what actually makes a line legible, and both its
  // unit and its value have to be right. It is given in `em` rather than in
  // pixels because the reading view steps its own font size between 15 and 25px:
  // a fixed offset that reads well at one size crowds the glyphs at another.
  //
  // Measured on Chromium 152, as the distance from the last row of glyph pixels
  // to the first row of the line, at 17px: a zero offset is 1px, `.30em` 3px,
  // `.35em` 5px, `.45em` 6px and `.50em` 7px; at 25px, `.35em` is 6px. The first
  // attempt here was `2px`, which measured **1px** — indistinguishable from no
  // offset, and the change was reported as not having happened. The second was
  // `.50em`, which reads as floating below the line rather than marking it.
  //
  // `.35em` is the value kept: about half a line of clearance at the default
  // size, growing with the text instead of staying fixed under it. The wavy line
  // shares it, or the two marks would sit at different heights on the same line.
  //
  // The line is 1.5px rather than the 1px default for the same reason: a hairline
  // in the accent colour reads as part of the type rather than as a mark.
  //
  // The highlighter is a wash rather than a line, and it is the one mark whose
  // colour is not the accent. The accent is near-black in the light appearance,
  // so a wash mixed from it measures as a grey box — indistinguishable from the
  // browser's own text selection, which is the one thing a reader must still be
  // able to see on a marked passage. Amber is the colour a highlighter pen is,
  // and it reads as a wash over both appearances instead of as a plate.
  //
  // `::highlight()` cannot paint a background behind text without also painting
  // the box's own gaps, so the colour is mixed with `transparent` at a fixed
  // share: a solid strip would cover the prose it is supposed to leave readable,
  // and the mix keeps the ink at every reading size.
  '::highlight(dsh-cr-underline){text-decoration:underline 1.5px solid;text-decoration-color:var(--dsh-cr-mark,currentColor);text-decoration-skip-ink:none;text-underline-offset:.35em}',
  '::highlight(dsh-cr-wavy){text-decoration:underline 1.5px wavy;text-decoration-color:var(--dsh-cr-mark,currentColor);text-decoration-skip-ink:none;text-underline-offset:.35em}',
  '::highlight(dsh-cr-highlight){background-color:color-mix(in srgb,var(--dsh-cr-highlight,var(--dsw-alias-state-warn-primary)) 24%,transparent);color:inherit}',
  // The AI companion's mark. Dashed so it is told apart from the reader's own
  // underline by shape rather than by colour alone — the two can sit on the same
  // sentence, and a reader has to be able to tell which line they drew.
  '::highlight(dsh-cr-focus){text-decoration:underline 2px dashed;text-decoration-color:var(--dsh-cr-focus,var(--dsw-alias-brand-primary));text-decoration-skip-ink:none;text-underline-offset:.42em}',

  // The notes page. Its header reuses the shelf's, so the two pages read as one
  // panel's states rather than as two pages that happen to be the same plugin.
  `.${READER_ROOT_CLASS} .dsh-cr-notes-head{display:flex;align-items:center;margin-bottom:16px}`,
  // The notes header hands off to a scrolling list, not to a page body, so the
  // gap under its last row is the list's own top padding plus this: 10 + 4 =
  // 14px, four more than the 10px that separates the search row from the pills
  // above. The extra 4 is deliberate: the row under the pills is a filled card,
  // and a card that starts as close as the field above it reads as attached to
  // the filter row rather than as the list's first item.
  `.${READER_ROOT_CLASS} .dsh-cr-header-notes{padding-bottom:10px}`,
  // The kind filter is a row of `Pill`s rather than the shell's segmented
  // control. A segmented control divides its width equally between its options,
  // which is right for two or three views of the same thing and wrong here: it
  // stretched "All" and "Highlight" to the same 200px, and the counts it would
  // have carried had to be squeezed in as text after the strip. A pill takes the
  // width of its own label, and its count rides inside it as a quieter number.
  `.${READER_ROOT_CLASS} .dsh-cr-notes-kinds{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-notes-kind-count{font-variant-numeric:tabular-nums;opacity:.62}`,
  // The book filter is capped rather than free to grow: its label is a book
  // title, and an untruncated one re-laid the whole toolbar row each time the
  // filter changed. A short title still takes only what it needs. The
  // truncation happens in the label span because `Menu` wraps the trigger in a
  // `span` of its own that the button cannot shrink past.
  `.${READER_ROOT_CLASS} .dsh-cr-notes-book-wrap{flex:0 1 auto;min-width:0;max-width:min(280px,45%)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-notes-book{max-width:100%;min-width:0}`,
  `.${READER_ROOT_CLASS} .dsh-cr-notes-book-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
  // The list scrolls in `@dsh-cool/ui`'s `PanelShadow`, which owns the overflow
  // and the mask that dissolves its edges. What this rule owns is the box that
  // mask is measured against — the pane has to take the height left under the
  // header — and the symmetric gutter, so the centred column does not jump
  // sideways when the bar appears.
  `.${READER_ROOT_CLASS} .dsh-cr-notes-scroll{flex:1 1 auto;min-width:0;min-height:0;scrollbar-gutter:stable both-edges}`,
  `.${READER_ROOT_CLASS} .dsh-cr-notes-list{list-style:none;display:flex;flex-direction:column;gap:10px;margin:0;padding:4px 0 24px}`,
  // The row is three bands, top to bottom: the quoted passage, the thought about
  // it, and one quiet line of provenance with the two actions at its end. The
  // passage is first because it is what the note is anchored to — the metadata
  // above it read as a label for the card rather than as the card's own record.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row{box-sizing:border-box;display:flex;flex-direction:column;padding:12px 14px;border-radius:11px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 1px var(--dsw-alias-border-l1)}`,
  // Two lines is the most a quotation may take: it is the anchor the thought
  // hangs off, and a passage long enough to fill the card would leave the
  // reader's own words below the fold of a card that exists to show them.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-quote{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;margin:0;padding-left:10px;border-left:2px solid var(--dsw-alias-border-l2);font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}`,
  // The thought is clamped the same way, but with a control inside it instead of
  // a `title`: a paragraph cut mid-sentence with no way back is a note the
  // reader cannot finish reading.
  `.${READER_ROOT_CLASS} .dsh-cr-note-text{display:block;margin-top:8px}`,
  // `position:relative` is what the clamped control is pinned to. The paragraph
  // is the clamp box itself, so its own box is exactly the two visible lines.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-body{position:relative;margin:0;font-size:13.5px;line-height:1.7;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}`,
  // `display:-webkit-box` is what draws the clamp, so the open state has to
  // leave that box model rather than raise the line count.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-body[data-open]{display:block;-webkit-line-clamp:unset;overflow:visible;white-space:pre-wrap}`,
  // Room for the control at the end of the last line. The component measures the
  // button and writes the width, because "Show more" and "点击展开" are not the
  // same length and a fixed reserve either clips the English or eats half a
  // Chinese line.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-body[data-clipped]{padding-right:var(--dsh-cr-more-reserve,5.5em)}`,
  // While clamped the control leaves the flow and is pinned inside the clamp
  // box's last line, so it reads as the end of that line rather than as a row of
  // its own.
  //
  // A float was tried first and cannot work here: when the last line fills up
  // the float is pushed to a third line, which the clamp then hides — measured
  // in the harness at six widths, every one of them losing the button. Pinning
  // it absolutely and reserving the width on the paragraph keeps it visible at
  // any line length.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-body[data-clipped] .dsh-cr-note-more{position:absolute;right:0;bottom:0}`,
  // Open, the same control is the paragraph's last inline box and the text flows
  // up to it.
  `.${READER_ROOT_CLASS} .dsh-cr-note-more{margin-left:6px;padding:0 2px;border:0;background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;font-size:13px;line-height:inherit;white-space:nowrap;cursor:pointer}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-more:hover{text-decoration:underline}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-more:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;border-radius:4px}`,
  // The foot is the row's record and its controls in one line: the mark, the
  // day, the book and the chapter read left to right as one sentence, and the
  // actions sit at the trailing edge so they land in the same place on every
  // card. The two halves are separate boxes because they behave differently
  // when the pane narrows — the record truncates, the actions keep their size
  // and move to a second line together.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-foot{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;min-width:0;margin-top:10px;font-size:12px;color:var(--dsw-alias-label-tertiary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-meta{display:flex;flex:1 1 14em;align-items:center;gap:8px;min-width:0;overflow:hidden;white-space:nowrap}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-book{font-weight:500;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:16em}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-chapter{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:18em}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-sep{opacity:.5}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-time{flex:none;font-variant-numeric:tabular-nums}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-ask{font-size:12px;color:var(--dsw-alias-label-tertiary)}`,
  // `nowrap` on the labels is what keeps "Show in book" from breaking between
  // its words when the row is tight: the group moves down instead.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-actions{display:flex;flex:none;align-items:center;gap:2px;margin-left:auto;white-space:nowrap}`,
  // Both actions are `sm` shell buttons, and delete is a ghost one rather than
  // the red glyph the old row carried: a list of notes is read, not managed, and
  // the confirmation it opens is where the destructive weight belongs.
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-delete{color:var(--dsw-alias-label-tertiary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-delete:hover{color:var(--dsw-alias-state-error-primary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-note-row-delete:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}`,

  // 8c. The statistics page.
  //
  // The page is one scrolling column of blocks, and every block is built from
  // tokens: a card's plate is `bg-layer-1` with the same hairline the note rows
  // use, so the two pages read as one panel's states. The calendar and the bars
  // are CSS boxes rather than a chart library — one grid of spans and one row of
  // divs, which is what a personal library's volumes are worth spending a
  // dependency on.
  //
  // The calendar is shaded by mixing the accent into the plate rather than by
  // naming four greens. Four literal steps could not follow a theme, and this
  // plugin already draws every other mark from the active accent.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-scroll{flex:1 1 auto;min-width:0;min-height:0;scrollbar-gutter:stable both-edges}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-periods{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:4px 0 0}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-period{box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:11px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 1px var(--dsw-alias-border-l1)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-period-label{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-tertiary)}`,
  // Tabular figures: four durations sit in a row and a proportional font makes
  // them jitter as the numbers change between visits.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-period-value{font-size:22px;line-height:1.25;font-weight:620;letter-spacing:-.01em;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}`,
  // The chart sits on its own plate, like the cards above it, because it is one
  // thing the reader switches between rather than two sections of a page: the
  // head row names which chart is showing and carries the switch that changes it.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-chart{box-sizing:border-box;margin-top:10px;padding:14px 16px 16px;border-radius:11px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 1px var(--dsw-alias-border-l1)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-chart-head{display:flex;align-items:center;gap:12px;margin-bottom:14px;min-width:0}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-heading{margin:0;font-size:13px;line-height:1.4;font-weight:600;color:var(--dsw-alias-label-secondary);min-width:0}`,
  // The calendar: one column per week, seven rows per column, so the grid is
  // transposed against the DOM order and built column-first by the page.
  //
  // The cells are `aspect-ratio:1` in a `fr` row so a column's height follows the
  // pane's width; `min-width:0` on the columns is what lets 26 of them share one
  // measure without overflowing.
  // The columns share the width, and how many there are is the page's decision:
  // a year at 52 columns gives a 16px square on a wide pane, and a narrow one
  // steps down to 26 or 13 weeks rather than shrinking a day to 5px. A cap on
  // the cells was tried first, which left a 15px patch floating in a 1000px
  // section — the grid is meant to fill its measure.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-heatmap{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:3px;width:100%}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-week{display:grid;grid-template-rows:repeat(7,1fr);gap:3px;min-width:0}`,
  // 2px of radius on a cell this small is the difference between a square and a
  // pill; anything larger made a column of them read as a dotted line.
  // An unread day is a wash of the page's ink over the card's own plate. Both
  // halves matter: a bare `bg-layer` fill is white in both appearances, so an
  // unread day came out as a white square on white paper and the calendar read
  // as scattered marks instead of as a grid with holes in it; and a wash mixed
  // with `transparent` is a layer a theme wallpaper shows through, which the rest
  // of this page never is.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-cell{position:relative;display:block;box-sizing:border-box;aspect-ratio:1;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,var(--dsw-alias-bg-layer-1))}`,
  // The four steps. The accent is mixed into the layer colour rather than laid
  // over it, so the darkest step is still legible under a wallpaper: the rest of
  // this page is opaque plates, and a cell painted with a translucent accent
  // would take the photograph behind it and break the scale.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='1']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-bg-layer-1))}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='2']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-bg-layer-1))}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='3']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 66%,var(--dsw-alias-bg-layer-1))}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='4']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 92%,var(--dsw-alias-bg-layer-1))}`,
  // A day past today has nothing to say, so it is drawn as a hole rather than as
  // an empty day: the reader must be able to tell "not read" from "not yet".
  `.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='blank']{background:transparent}`,
  // The weekday sits outside the cell it labels, in the gutter the first column
  // is given, so the squares stay square and the column keeps one width.
  // No weekday gutter: the rows are Monday-first by construction, and three
  // letters at 9px beside a 52-column grid were a label on a chart that already
  // reads as weeks. Dropping them gave the columns their 22px back.
  //
  // The body is the box the calendar is measured against, so it must never be
  // narrowed by the cap the measurement feeds: the calendar's own `max-width` is
  // set inline from it, and this stays the full width the card gives.
  `.${READER_ROOT_CLASS} .dsh-cr-stats-chart-body{width:100%}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-calendar{width:100%}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-legend{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:12px;font-size:11px;line-height:1;color:var(--dsw-alias-label-tertiary)}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-legend .dsh-cr-stats-cell{width:11px;height:11px;aspect-ratio:auto;flex:none}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-legend > span:first-child{margin-right:4px}`,
  `.${READER_ROOT_CLASS} .dsh-cr-stats-legend > span:last-child{margin-left:4px}`,

  // The bars: one column per day, each growing from a shared floor. The track is
  // the whole column height so a short day still has a visible box to fill, and
  // the fill is anchored to the bottom by being the last child of a flex column.
  // Fourteen columns of a 1000px measure are 64px bars, which read as blocks
  // rather than as a chart. The columns are capped and the row is left-aligned
  // so the bars keep a chart's proportion at any pane width.
  // Fourteen columns, capped so a bar keeps a column's proportion rather than
  // becoming a block: at the full measure each one was 66px wide and the row read
  // as a strip of tiles. The base line under them is what says the bars sit on a
  // floor — a track behind each column was tried and turned every empty day into
  // a plate of the same weight as a filled one.
  // Four cards turn into two by two rather than shrinking to a column of
  // hairlines: 22px figures in a 90px cell do not read.
  '@media (max-width:760px){',
  `.${READER_ROOT_CLASS} .dsh-cr-stats-periods{grid-template-columns:repeat(2,minmax(0,1fr))}`,
  '}',

  // 9. Narrow panes: the dock tightens instead of wrapping, because a capsule
  // that breaks into two rows stops reading as one surface. The progress track is
  // the widest thing in the bar, so it is what goes first; below that the two
  // dividers that frame it would be left as a doubled line, which is why the
  // control and its dividers share one group.
  '@container (max-width:600px){',
  `.${READER_ROOT_CLASS} .dsh-cr-progress-group{display:none}`,
  '}',
  // Below the width where the progress track has gone, the companion's label is
  // what tightens before anything else does: it is the one control whose text is
  // as wide as its name, and a space saved here is a space the two page arrows
  // keep. The popover is unaffected — it is sized against the viewport, not the
  // capsule.
  '@container (max-width:420px){',
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn{padding:0 9px;font-size:12px}`,
  '}',
  // Past this, the remaining dividers give up their margins before the label
  // gives up its room: a line with 2px either side still separates, and the
  // label is the control a press has to land on. Measured: the capsule starts
  // clipping its own content at about 340px without this. The label never
  // truncates here — a shortened name would be a different name — so what gives
  // way is the letter-spacing and then the padding.
  '@container (max-width:360px){',
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn{padding:0 7px;font-size:11.5px;letter-spacing:0}`,
  `.${READER_ROOT_CLASS} .dsh-cr-bar-sep{margin:0 1px}`,
  // The dock's own 16px gutters shrink too, so the last few pixels come from the
  // frame rather than from the label the reader has to press.
  `.${READER_ROOT_CLASS} .dsh-cr-dock{padding:0 8px}`,
  '}',
  '@media (max-width:760px){',
  `.${READER_ROOT_CLASS} .${PAGE_CLASS}{padding-left:18px;padding-right:18px}`,
  // The sheet cannot sit beside the prose in a pane this narrow without covering
  // it, so it takes the width it has and is positioned under the passage.
  `.${READER_ROOT_CLASS} .dsh-cr-note{max-height:70%}`,
  '}',
  // A reader who prefers reduced motion is not given a sliding fill or a
  // softened capsule.
  '@media (prefers-reduced-motion:reduce){',
  `.${READER_ROOT_CLASS} .dsh-cr-progress-fill,.${READER_ROOT_CLASS} .dsh-cr-dock-btn,.${READER_ROOT_CLASS} .dsh-cr-selbar-btn,.${READER_ROOT_CLASS} .dsh-cr-note-more,.${READER_ROOT_CLASS} .dsh-cr-ai-btn,.${READER_ROOT_CLASS} .dsh-cr-trbar-btn{transition:none!important}`,
  // The glow stays and stops breathing. Dropping it would leave this reader with
  // no sign that a call is running — `TextShimmer` removes its own overlay under
  // this preference — so the state is pinned at the bright end of the breath
  // instead of being animated to it.
  `.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-busy] .dsh-cr-ai-text{animation:none!important;filter:brightness(1.45)}`,
  '}',

  // 10. The wallpaper hand-off. `dsh-cool-theme` paints a fixed layer behind the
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
