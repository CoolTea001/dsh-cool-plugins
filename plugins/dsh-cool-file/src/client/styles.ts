/**
 * Package-owned stylesheet for the Files tab.
 *
 * Four jobs live here.
 *
 * 1. The Conversation shell keeps its composer seat mounted for every View, so
 *    the Files page removes it. The handle the View root declares —
 *    `data-conversation-composer-overlay` — is the shell's own opt-in and drops
 *    the transcript width handles; the seat itself is hidden by this rule and by
 *    the mounted View (`chrome.ts`), so the seat is gone on every frame the
 *    shell paints, not only after the mount effect has run. The selector is
 *    scoped by this plugin's own root class, which exists only while the Files
 *    tab is mounted: Chat, Trajectory, Terminal and Git keep their composer
 *    untouched, and the rule disappears with the View.
 *
 * 2. The page itself: a sidebar drawing the workspace as one expandable tree
 *    beside an absorbing preview pane. Every color is a `--dsw-*` theme token, so
 *    the tab follows the active light or dark appearance — including third-party
 *    theme presets — instead of forcing a palette of its own.
 *
 * 3. The draggable boundary between them: the sidebar's width is a custom
 *    property the page publishes, and the handle on its right edge lights up
 *    under the pointer. The bounds are imported from `layout.tsx` rather than
 *    restated, so the width a drag may reach and the width a rule allows cannot
 *    drift apart.
 *
 * 4. The wallpaper hand-off. `dsh-cool-theme` paints a fixed image behind the
 *    shell and marks the document with `ct-bg-on` while it is mounted; the page
 *    then rebinds the two canvas tokens it paints with, so the image shows
 *    through this tab exactly as it does through Chat and Git. Without the
 *    theme, or with its wallpaper off, the selector never matches and the tab
 *    keeps its opaque canvas.
 */

import { composerSeatCss, insertPluginStyles, resizablePanelCss, wallpaperCss } from '@dsh-cool/ui'

/**
 * The id the loader registers this bundle under, which is the name the sheet's
 * ownership record carries. It is the package name, stated where the sheet is
 * built rather than threaded through a build-time define, because this module's
 * only other reader of it is that record.
 */
const PACKAGE_ID = 'dsh-cool-file'
import { SIDE_BOUNDS } from './layout.js'

/** Class the Files View renders on its root; the stylesheet's only anchor. */
export const FILES_ROOT_CLASS = 'dsh-cf-root'

/** CSS rules, one selector per line. */
const FILES_CSS = [
  // 1. Shell integration.
  //
  // `[data-conversation-scroll]` is the resident scrollport and the seat is its
  // direct child. Hidden, not removed: the draft mirror and the input store keep
  // running for the Chat tab underneath.
  composerSeatCss(FILES_ROOT_CLASS),

  // 2. Page layout.
  //
  // The sidebar is a column fixed to the width the reader dragged it to, so the
  // preview keeps every remaining pixel and its own scroll position; an explicit
  // `min-height:0` at every level is what lets the two scrolling lists shrink
  // instead of stretching the page, and `flex:1 1 auto` beside the View's inline
  // `height:100%` keeps the page full-height whichever way the shell's wrapper
  // hands the body over.
  `.${FILES_ROOT_CLASS}{--dsh-cf-measure:900px;display:flex;flex:1 1 auto;flex-direction:row;box-sizing:border-box;width:100%;height:100%;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family,sans-serif);font-size:12.5px;line-height:1.5}`,
  `.${FILES_ROOT_CLASS} *{box-sizing:border-box}`,
  // The width is the drag's to set: one custom property the page publishes on
  // its root (see `layout.ts`), with the panel's own bounds as the rule's
  // fallback, floor and cap. Those numbers come from `SIDE_BOUNDS`, the same
  // object the drag clamps against, so the stylesheet and the pointer cannot
  // disagree about where the sidebar stops. What stays here is what only this
  // page knows: the hairline seam.
  resizablePanelCss('.dsh-cf-side', {
    property: '--dsh-cf-side-width',
    bounds: SIDE_BOUNDS,
    declarations: 'border-right:.5px solid var(--dsw-alias-border-l3);',
  }),

  // The boundary itself is `@dsh-cool/ui`'s: one element, one hit band, one
  // hover cue, shared with the Git and Terminal tabs. What stays here is what is
  // stated on this page's own root — the selection lock for a gesture. The
  // pointer leaves a 1px line at the first frame of a drag, and a crossed row
  // would otherwise highlight under it.
  `.${FILES_ROOT_CLASS}[data-resizing],.${FILES_ROOT_CLASS}[data-resizing] *{user-select:none}`,

  // 3. Sidebar chrome: one row, the workspace's name on the left and the tree's
  //    More menu on the right.
  //
  // The tree names every folder it shows, so the header carries no path: there
  // is one workspace and one root level, and the name is what the reader needs
  // to know about the tree below it. The name is what gives ground when the
  // sidebar is narrow; the More control keeps its seat on the right.
  // Both column heads carry the section rule themselves and share one height, so
  // the seam runs straight across the page instead of stepping down a couple of
  // pixels at the boundary.
  '.dsh-cf-side-head{flex:none;display:flex;align-items:center;gap:6px;height:36px;padding:0 6px 0 10px;border-bottom:.5px solid var(--dsw-alias-border-l3)}',
  '.dsh-cf-side-title{flex:1 1 auto;min-width:0;display:flex;align-items:center;overflow:hidden}',
  '.dsh-cf-side-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary);font-size:11.5px;font-weight:600}',
  // The search sits in the sidebar's chrome, between the header and the tree's
  // scrollport, so it stays where it is while the tree moves under it. It is
  // the shell's own `Input`, so the frame, icon gutter and focus ring are the
  // product's; the height, corner and type size are the sidebar's, which is
  // narrower and denser than a form. The horizontal inset is the list's, so the
  // field lines up with the rows' pills rather than standing a few pixels out
  // from them.
  '.dsh-cf-search{flex:none;padding:6px}',
  // The shell field is a block-level flex here so its frame height is exactly
  // the 26px the clear button is centred against, not an inline box plus
  // baseline air.
  '.dsh-cf-search-box{position:relative}',
  '.dsh-cf-search-field{display:flex;width:100%;height:26px;padding:0 7px;border-radius:5px}',
  '.dsh-cf-search-field input{font-size:12px;padding-right:22px}',
  // The native cancel button is Chromium's, not the product's: the themed X
  // below replaces it, so the browser's own is never painted.
  '.dsh-cf-search-field input::-webkit-search-cancel-button,.dsh-cf-search-field input::-webkit-search-decoration{-webkit-appearance:none;appearance:none}',
  '.dsh-cf-search-clear{position:absolute;top:50%;right:4px;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transform:translateY(-50%)}',
  '.dsh-cf-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
  '.dsh-cf-search-clear:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
  '.dsh-cf-icon-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
  '.dsh-cf-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
  '.dsh-cf-icon-btn:disabled{opacity:.45;cursor:default}',
  '.dsh-cf-icon-btn svg{display:block;width:14px;height:14px}',

  // 4. The tree.
  //
  // One open folder owns its children in the DOM (`.dsh-cf-children`), so each
  // branch draws its own indented block without the rows having to know their
  // depth. The arrow is the branch's own disclosure: it points right while
  // closed and turns down while open, and it keeps its 12px seat on files so
  // every name in a level starts on the same axis.
  // The tree's scrollport is `@dsh-cool/ui`'s `PanelShadow`: the bar belongs to
  // the pointer, the axis is stated by the component rather than inferred from
  // an `overflow` value here, and the fold dissolves the row it cuts rather than
  // slicing it in half under the search field. What stays is this pane's own box
  // and inset — the scroll region must keep filling the sidebar, and its rows
  // keep the same 6–10px breathing room they had. `overflow` and the mask are
  // deliberately absent: the shared rules own both, and a second declaration
  // here would be a peer the cascade could pick on the wrong side.
  //
  // The bottom inset is deliberately deeper than the others. Scrolled to the
  // end, the pane's padding is the only part of it the pointer can reach that is
  // not a row — and the area below the tree is the workspace root's right-click
  // target, where a file or a folder is created at the top of the workspace. Two
  // rows' worth of it is the difference between a strip that has to be hunted
  // and a place that can be aimed at.
  //
  // Each entry keeps 2px of air above it. The wash a hovered or selected row
  // paints is a rounded pill, so two touching rows read as one taller block
  // instead of two entries; the gap is what lets the pill keep its own edges.
  //
  // The space sits on the node wrapper, as `padding-block-start`, rather than as
  // a `gap` on the lists. An open folder draws its children inside its own node
  // (see `drawLevel`), so a column gap between siblings would separate a folder
  // from the next row but leave its *first child* flush against the folder's own
  // row. On the wrapper the same 2px reaches every entry, at every depth: above
  // the first child of a branch, above the row that follows a closed branch, and
  // above the row after a whole open subtree. `padding` rather than `margin`
  // because the wrapper has no top border and would otherwise collapse the gap
  // out through `.dsh-cf-children` — the space belongs inside the box that owns
  // the entry.
  //
  // The last row carries no trailing space either way: the pane's bottom inset
  // stays the one thing below the tree, which is what makes that area a
  // right-click target for the workspace root.
  '.dsh-cf-list{flex:1 1 auto;min-height:0;padding:4px 6px 56px}',
  '.dsh-cf-node{display:block;padding-block-start:2px}',
  '.dsh-cf-row{display:flex;align-items:center;gap:6px;width:100%;padding:4px 6px;border:0;border-radius:5px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}',
  '.dsh-cf-row:hover{background:var(--dsw-alias-interactive-bg-hover)}',
  '.dsh-cf-row[data-selected]{background:var(--dsw-alias-interactive-bg-active)}',
  '.dsh-cf-row[data-type=other]{cursor:default;opacity:.55}',
  '.dsh-cf-children{padding-left:16px}',
  // One colour for every glyph in the tree — folders and files alike. A folder
  // is told apart by its shape and by its open or closed state, not by a brand
  // tint: a coloured column of folders pulls the eye off the names it is there
  // to introduce, and the accent is what the page spends on what the reader
  // chose (the selected row, the caret, a link) rather than on the furniture.
  '.dsh-cf-row-icon{flex:none;display:inline-flex;color:var(--dsw-alias-label-secondary)}',
  '.dsh-cf-row-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  // An entry the workspace's own ignore rules leave out. It is still a row the
  // reader can open — it is on disk — so it is dimmed by one step rather than
  // struck through or hidden: the name stays legible, and the tree still says
  // which half of it the project considers its own. The icon follows the name,
  // otherwise a dimmed file would keep a full-strength glyph beside it.
  '.dsh-cf-row[data-ignored] .dsh-cf-row-name{color:var(--dsw-alias-label-secondary)}',
  '.dsh-cf-row[data-ignored] .dsh-cf-row-icon{opacity:.6}',
  '.dsh-cf-row[data-ignored][data-type=directory] .dsh-cf-row-icon{opacity:.6}',
  // A file the editor holds an unsaved draft for. The tree says so without
  // opening the file: a lost edit is the one thing this tab must not hide.
  '.dsh-cf-row-dot{flex:none;width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-state-warn-primary)}',

  // The row a context menu was opened on says so until the menu closes: the menu
  // floats over the page, and without the mark the reader's next glance would
  // have to find how far up the tree the subject is. It takes the stronger wash
  // the selected row uses, so a file that is both selected and right-clicked
  // keeps one unmistakable state instead of losing its mark to the later rule.
  '.dsh-cf-row[data-menu]{background:var(--dsw-alias-interactive-bg-active)}',

  // 5. Sidebar states: empty, loading, failure and the entry cap.
  //
  // The two notice surfaces are `layer-2` rather than `layer-1`: the wallpaper
  // rule below clears `layer-1` for this page, and a notice must stay a raised
  // card over the image instead of dissolving into it.
  '.dsh-cf-note{padding:10px 12px;color:var(--dsw-alias-label-secondary);font-size:11.5px}',
  '.dsh-cf-error{margin:8px 10px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-state-error-primary);font-size:11.5px;word-break:break-word}',

  // 6. The preview pane.
  '.dsh-cf-main{flex:1 1 auto;display:flex;flex-direction:column;min-width:0;min-height:0}',
  '.dsh-cf-main-head{flex:none;display:flex;align-items:center;gap:10px;height:36px;padding:0 12px;border-bottom:.5px solid var(--dsw-alias-border-l3)}',
  '.dsh-cf-file-name{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:600}',
  '.dsh-cf-file-path{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-secondary);opacity:.8;font-size:11px}',
  // The selected file's line count (and size, when the read reported one). It
  // sits in the preview header, not in the tree: a size beside every row turned
  // the workspace into a table and squeezed the names.
  '.dsh-cf-file-meta{flex:none;color:var(--dsw-alias-label-secondary);opacity:.75;font-size:11px;font-variant-numeric:tabular-nums}',
  // Saving has no header state of its own: a draft is shown by the dot beside
  // its file in the tree, and the shortcut that writes it lives in the field.
  //
  // The More button shares the sidebar's icon-button rhythm. Its wrapper does
  // not shrink: the path column takes every spare pixel, while this control
  // stays whole at the right edge. The shared Menu owns the popup, selection
  // checks, keyboard walk and focus return (see `mode.tsx`).
  //
  // `flex:none` is load-bearing: the path column between the name and this
  // control takes every pixel it can, and the one control in the head that must
  // stay whole is this one.
  '.dsh-cf-mode{flex:none;display:inline-flex}',
  '.dsh-cf-mode-trigger svg{display:block;opacity:.85}',
  '.dsh-cf-mode-trigger[aria-expanded=true] svg{opacity:1}',
  '.dsh-cf-link{flex:none;padding:0;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:11.5px;text-decoration:underline;cursor:pointer}',
  // The name and delete questions the row menu opens.
  //
  // The shell's `Modal` owns the card, the mask, the focus trap and Escape;
  // what this page adds is the one field and the one confirmation.
  //
  // Every rule here declares `box-sizing` itself. The dialog is portaled to
  // `document.body`, which is outside this page's root, so the page's own
  // `*{box-sizing:border-box}` reset does not reach it: the field's frame is a
  // span with padding and a hairline border, and at `width:100%` under the
  // default content-box those add to the card's padded column and push the
  // field past the card's right edge.
  '.dsh-cf-prompt-field{display:flex;flex-direction:column;box-sizing:border-box;margin-top:4px}',
  '.dsh-cf-prompt-field>*{box-sizing:border-box}',
  '.dsh-cf-prompt-field>*:last-child{display:flex;width:100%}',
  // A failed command stays in the dialog it was asked from: the reader's name is
  // still in the field, and closing the question would throw away the one thing
  // that could be fixed.
  '.dsh-cf-prompt-error{box-sizing:border-box;margin-top:12px;padding:6px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-state-error-primary);font-size:11.5px;word-break:break-word}',
  // The destructive action keeps the shell's outlined face — DSH never fills a
  // delete button solid — and takes the error colour through the one token the
  // outline reads, which is why the hover wash has to be restated beside it.
  '.dsh-cf-danger-button{color:var(--dsw-alias-state-error-primary);--dsh-button-outline-color:var(--dsw-alias-state-error-primary)}',
  '.dsh-cf-danger-button:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}',
  // Both pans are one CodeMirror surface (see `source.ts`), so the body stops
  // being a scroll container: `.cm-scroller` owns both axes, and a page
  // scrollbar beside it would be a second, empty one. The component reaches
  // this through `direction="none"`; what stays here is the flex box that lets
  // the surface fill it.
  '.dsh-cf-body[data-editor]{display:flex}',
  // The surface the two pans mount into. It fills its box on both axes and is
  // the positioning context CodeMirror measures against; nothing here states a
  // font, because the palette's theme extension owns the block's typography.
  //
  // `height:100%` is what makes a frozen pane a fixed frame rather than a block
  // that grows: CodeMirror only virtualises rows it knows the height of, so an
  // auto-height editor would place every row of a long file in the DOM.
  '.dsh-cf-source{flex:1 1 auto;display:flex;min-width:0;min-height:0;height:100%;overflow:hidden}',
  '.dsh-cf-source .cm-editor{flex:1 1 auto;min-width:0;height:100%}',
  '.dsh-cf-source .cm-scroller{-webkit-font-variant-ligatures:none;font-variant-ligatures:none}',
  // CodeMirror owns the source pane's scrollbar, so the outer `PanelScroll`'s
  // bar is not the one painted here. The port still sets
  // `--dsh-ui-panel-bar-alpha` from `PANEL_BAR_OPACITY`, and the scroller is a
  // descendant; these declarations make the platform `::-webkit-scrollbar-thumb`
  // read that alpha explicitly, and only while the pane would show its own bar.
  // One token pair — the same l2 thumb the other panels use — so a retint
  // reaches the source pane too.
  '.dsh-cf-body[data-bar=show] .cm-scroller{--dsh-scrollbar-thumb:color-mix(in srgb,var(--dsw-alias-scrollbar-bg-l2) var(--dsh-ui-panel-bar-alpha,100%),transparent);--dsh-scrollbar-thumb-hover:color-mix(in srgb,var(--dsw-alias-scrollbar-hover-l2) var(--dsh-ui-panel-bar-alpha,100%),transparent)}',
  // A frozen surface still takes a click and a selection — a reader copies out of
  // it — but draws no caret, because `editable:false` leaves the content box
  // focusable and a caret in a pane that refuses typing reads as a bug.
  '.dsh-cf-source:not(.dsh-cf-source-edit) .cm-content{cursor:text;caret-color:transparent}',
  // The body is the flex box the surface fills. The scrollport itself is the
  // component's (`direction="none"` for both source pans), so declaring
  // `overflow` here would compete with its own rule for no gain.
  '.dsh-cf-body{flex:1 1 auto;min-height:0}',
  // The body and the messages floating over it share this box, which is the
  // positioning context for the messages. Keeping the two together is what lets
  // a message sit a fixed distance from the body's top edge without either side
  // knowing the header's height: the wrapper starts where the body starts.
  '.dsh-cf-body-wrap{position:relative;flex:1 1 auto;display:flex;flex-direction:column;min-height:0}',
  // The message stack. It is a column centred over the body, so a second message
  // pushes the first one up rather than covering it, and it takes no pointer
  // events itself: only the pills do, so the code behind the gaps stays clickable.
  '.dsh-cf-messages{position:absolute;top:10px;left:50%;z-index:2;display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:calc(100% - 32px);transform:translateX(-50%);pointer-events:none}',
  // One message. It floats rather than taking a row because it describes the
  // view, not the document: in the flow it would push the file's first line and
  // its scroll position down, and read as a heading the document does not have.
  // The elevation is the menu's, so it reads as a layer above the text.
  '.dsh-cf-message{pointer-events:auto;display:flex;align-items:center;gap:8px;max-width:100%;padding:6px 6px 6px 10px;border:.5px solid var(--dsw-alias-border-l3);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.45;box-shadow:var(--dsw-shadow-lv2,0 2px 10px rgba(0,0,0,.12))}',
  // A refusal keeps the surface quiet and colours only the words, so the pill
  // still belongs to the same family as the informational one.
  '.dsh-cf-message-error{color:var(--dsw-alias-state-error-primary)}',
  '.dsh-cf-message-icon{flex:none}',
  '.dsh-cf-message-text{min-width:0}',
  '.dsh-cf-message-action{flex:none;padding:0;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-weight:600;cursor:pointer}',
  '.dsh-cf-message-action:hover{text-decoration:underline}',
  '.dsh-cf-message-action:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;border-radius:3px}',
  '.dsh-cf-message-close{flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;cursor:pointer}',
  '.dsh-cf-message-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
  '.dsh-cf-message-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
  // The one strip that still sits in the body's flow: the Markdown renderer's
  // own fallback (see `markdown.tsx`), which is drawn inside the rendered pane
  // rather than above it. Everything else about the view floats.
  '.dsh-cf-truncated{flex:none;margin:8px 16px 0;padding:6px 10px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px}',
  // The image pane. A picture is drawn at its own proportions inside a
  // scrollport rather than cropped to fill the frame: a tall screenshot has to
  // stay readable, and a fixed height with `object-fit:contain` would trade that
  // for a picture the pane made up. The button around the picture is the click
  // target only — no border, no fill, no padding of its own, so the picture is
  // the whole surface, and the pane's padding is what keeps it off the edges.
  '.dsh-cf-image{display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;box-sizing:border-box;min-height:100%;padding:24px}',
  '.dsh-cf-image-open{display:block;max-width:100%;padding:0;border:0;background:transparent;cursor:zoom-in}',
  // The picture draws itself and nothing else. The pane adds no stroke, shadow or
  // corner radius around it: the elevation token's hairline plus its two soft
  // layers read as a frame the page put there, and a screenshot that already
  // carries its own window shadow wears two. No `object-fit` either — the
  // proportions are the picture's, and the scrollport is what makes a big one
  // reachable.
  '.dsh-cf-image-img{display:block;max-width:100%;height:auto}',
  // The picture fades in as it decodes; a half-painted image beside the page's
  // own chrome reads as a glitch, while the status line says what is happening.
  '.dsh-cf-image[data-state=loading] .dsh-cf-image-img{opacity:0}',
  '.dsh-cf-image-status{color:var(--dsw-alias-label-secondary);font-size:11.5px}',
  // A picture the browser could not decode is the one failure an image pane can
  // hit (a mistyped path, a file the Host refuses), so the notice carries the
  // retry beside it instead of sitting above an empty stage.
  '.dsh-cf-image-failed{display:inline-flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-state-error-primary);font-size:11.5px}',
  // The Markdown pane. The shell's renderer brings its own typography (headings,
  // lists, tables, fences), so this rule adds only the document's margins: a page
  // reads better with a little air around it than flush against the pane edge,
  // and the measure is capped so a wide window does not stretch a paragraph to
  // two hundred characters.
  // One measure for every body, so switching files does not slide the left edge:
  // the source view's rows start at the same axis a rendered document's text does.
  '.dsh-cf-markdown{box-sizing:border-box;width:100%;max-width:var(--dsh-cf-measure);margin:0 auto;padding:20px 28px 48px}',
  // Front matter, drawn above a rendered document. It is source, so it looks like
  // the source view's own block: the same surface the notices use, the same mono
  // metrics, and no colour of its own that a theme would have to know about.
  '.dsh-cf-front-matter{margin:0 0 20px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:11.5px;line-height:1.6;overflow-x:auto}',
  '.dsh-cf-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:24px;text-align:center;color:var(--dsw-alias-label-secondary)}',
  '.dsh-cf-empty-title{color:var(--dsw-alias-label-primary);font-size:13px}',
  '.dsh-cf-empty-hint{max-width:320px;font-size:11.5px}',

  // 7. Wallpaper.
  //
  // `dsh-cool-theme` paints a fixed wallpaper layer behind the shell and marks
  // the document with `ct-bg-on` for as long as that layer is mounted; without
  // the theme, or with its wallpaper switched off, the class is absent. The
  // theme clears the shell's own canvas surfaces by name — the conversation
  // root, the layout columns, the right sidebar — but a tab that paints its own
  // canvas still covers the image with it. This page paints one: `bg-base` on
  // the page root (every inner surface is transparent and inherits the cleared
  // token). Rebinding the two canvas tokens inside this root is what lets the
  // image through, and it names nothing about the page's parts.
  //
  // Everything raised above that canvas keeps its fill: the hover and selection
  // washes use the interactive tokens, and the two notice surfaces draw on
  // `layer-2`, which this rule does not touch. The scoping is the whole
  // contract — a profile without the theme never matches the selector, so the
  // tab draws its own opaque canvas exactly as it did before.
  wallpaperCss(FILES_ROOT_CLASS),
]

/**
 * Insert this plugin's stylesheet — and the shared one — once for the plugin
 * lifetime.
 *
 * The tag's ownership record, and why it matters, are `@dsh-cool/ui`'s business
 * rather than this file's: see `insertPluginStyles`. What stays here is the
 * plugin's own id, which is the name that ownership record carries.
 *
 * @returns disposer that removes exactly this sheet.
 */
export function insertFilesStyles(): () => void {
  return insertPluginStyles(PACKAGE_ID, FILES_CSS.join('\n'))
}
