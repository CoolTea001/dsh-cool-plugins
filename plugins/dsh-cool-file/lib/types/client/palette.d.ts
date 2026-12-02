/**
 * The one palette: `@lezer/highlight` tags mapped onto the shell's `--shiki-*`
 * custom properties.
 *
 * The preview used to have colours and the editor had none, because Shiki
 * tokenized one and a transparent textarea could not draw the other. Both panes
 * now parse with Lezer and share one highlight spec — and because that spec
 * names the same `--shiki-*` variables the shell's own code blocks and the theme
 * editor already publish, a file's colours in this tab are the colours it has in
 * a transcript, and a third-party preset that rebinds the nine slots carries
 * both panes with it. Nothing here picks a hex value.
 *
 * ## The nine slots are not nine tag families
 *
 * TextMate names a token by scope (`string.quoted.double.js`); Lezer names it by
 * a tag (`tags.string`). The mapping is close for the slots the shell publishes
 * and absent for the ones it does not — `typeName`, `className`,
 * `propertyName`, `attributeName` and `namespace` have no variable of their own.
 * Each of those borrows the nearest slot rather than the plain foreground, which
 * is what keeps a type and a variable distinguishable in a pane that has only
 * nine colours to spend. Every borrowing is listed one by one below, and each is
 * a judgement a reader can disagree with:
 *
 * - a type or a class takes `token-function`, the slot the old grammar gave
 *   `entity.name.type`;
 * - a property or an attribute takes `token-constant`, which is where the old
 *   grammar put `meta.property-name`;
 * - a namespace and a label take `token-function` too: both name something the
 *   reader is being pointed at.
 *
 * ## What the tags do not cover
 *
 * A Lezer tree is a parser's structure, not a theme's taxonomy. A grammar that
 * does not tag a node leaves it plain. Languages served by a stream mode
 * (`@codemirror/legacy-modes`) are the narrow case: their CodeMirror 5 token
 * classes are translated to tags by a fixed table inside `@codemirror/language`
 * (`variable` → `variableName`, `def` → `variableName.definition`, `type` →
 * `typeName`, and so on), and that is the whole vocabulary they can express.
 * The two `standard`/`special` variants below exist for exactly that table, so a
 * stream mode's `builtin` and `variable-2` get a colour instead of falling
 * through to the foreground.
 */
import { HighlightStyle, type LanguageSupport } from '@codemirror/language';
/**
 * The compiled highlight spec, shared by both pans.
 *
 * Exported for the verification harness rather than for the panes: a caller that
 * wants the colours appends {@link cmSourceHighlight}, and reaching past it into
 * the `HighlightStyle` would be a second way to install the same palette.
 */
export declare const highlightSpec: HighlightStyle;
/**
 * The block's own metrics and chrome, as one extension.
 *
 * Every value here is a decision the old pair of stylesheets made twice — once
 * for the painted rows, once for the invisible field over them — and had to keep
 * identical to the pixel or the caret drifted off its glyph. There is one
 * declaration now, so the two cannot disagree.
 *
 * Two rules are load-bearing in ways a reader would not guess:
 *
 * 1. **Ligatures are off.** The pane's font is the workspace's monospace, and a
 *    font that shapes `=>` as one glyph makes a column of text shift by that
 *    glyph's width. The old sheet disabled them for the same reason.
 * 2. **The background is transparent.** The page paints its own canvas — and
 *    `dsh-cool-theme` paints a wallpaper behind it — so an editor with a surface
 *    of its own would be a rectangle of a different colour on the image.
 */
export declare const cmSourceTheme: import("@codemirror/state").Extension;
/**
 * The palette as an extension, for a pane to append to its state.
 *
 * `fallback: true` is what lets the palette win over the library's defaults
 * without a priority fight: a spec marked as a fallback is consulted after every
 * non-fallback one, so a language support that brings colours of its own still
 * takes precedence over these nine slots.
 */
export declare const cmSourceHighlight: import("@codemirror/state").Extension;
/**
 * The extension a language contributes to a pane.
 *
 * @param language - the language the pane is drawing, or null for plain text.
 * @returns the extension to append, or an empty array for plain text.
 */
export declare function languageExtension(language: LanguageSupport | null): readonly LanguageSupport[];
//# sourceMappingURL=palette.d.ts.map