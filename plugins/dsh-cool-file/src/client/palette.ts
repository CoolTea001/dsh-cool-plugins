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

import { HighlightStyle, syntaxHighlighting, type LanguageSupport } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'

/**
 * The shell's nine token variables, named once.
 *
 * Each is a `var()` with a chained fallback, so a profile without
 * `dsh-cool-theme` still draws readable text instead of an invalid colour. The
 * fallbacks are the alias tokens the shell itself uses, not a palette of this
 * plugin's.
 */
const COMMENT = 'var(--shiki-token-comment, var(--dsw-alias-label-secondary))'
const STRING = 'var(--shiki-token-string, var(--dsw-alias-label-primary))'
const STRING_EXPRESSION = 'var(--shiki-token-string-expression, var(--shiki-token-string, var(--dsw-alias-label-primary)))'
const CONSTANT = 'var(--shiki-token-constant, var(--dsw-alias-label-primary))'
const KEYWORD = 'var(--shiki-token-keyword, var(--dsw-alias-label-primary))'
const PARAMETER = 'var(--shiki-token-parameter, var(--dsw-alias-label-primary))'
const FUNCTION = 'var(--shiki-token-function, var(--dsw-alias-label-primary))'
const PUNCTUATION = 'var(--shiki-token-punctuation, var(--dsw-alias-label-primary))'
const LINK = 'var(--shiki-token-link, var(--dsw-alias-link, var(--dsw-alias-label-primary)))'

/**
 * What an untagged node draws in.
 *
 * `--shiki-foreground` is the shell's own code-block foreground, so a plain
 * identifier here is the same colour as a plain identifier in a transcript.
 */
const FOREGROUND = 'var(--shiki-foreground, var(--dsw-alias-label-primary))'

/**
 * The tokens every language is drawn with.
 *
 * Ordered from the most specific tag family to the least, because a
 * `HighlightStyle` resolves a node by its nearest matching rule: `docComment`
 * falls back to `comment` only when nothing names it, and `special(string)` has
 * to beat `string`.
 *
 * The `standard`/`special` wrappers are spelled out rather than composed
 * programmatically: `tags.standard` and `tags.special` are the two modifiers
 * `@codemirror/language`'s stream-mode table produces, and naming them here is
 * what gives a legacy mode's `builtin` and `variable-2` a colour.
 */
const SPEC = [
  // Comments. The italic is the one font attribute the shell's variable theme
  // asks for (`fontStyle: true` on `token-comment`), so a comment looks here
  // exactly as it looks in a transcript.
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: COMMENT, fontStyle: 'italic' },

  // Keywords: the whole family, because a grammar tags the same word differently
  // by where it stands — `import` is a `moduleKeyword`, `if` a `controlKeyword`,
  // `const` a `definitionKeyword`, `this` and `super` the `self` tag.
  {
    tag: [
      t.keyword,
      t.controlKeyword,
      t.moduleKeyword,
      t.operatorKeyword,
      t.definitionKeyword,
      t.modifier,
      t.self,
      t.null,
    ],
    color: KEYWORD,
  },

  // Strings, and the parts of one that are not literal text. `special(string)`
  // is what a grammar uses for an interpolated piece, and `regexp` is a literal
  // the language evaluates rather than prints.
  { tag: [t.string, t.character, t.attributeValue, t.tagName], color: STRING },
  { tag: [t.special(t.string), t.regexp], color: STRING_EXPRESSION },

  // Literals: numbers, booleans, and the atoms a grammar names.
  { tag: [t.number, t.integer, t.float, t.bool, t.atom, t.unit], color: CONSTANT },
  { tag: [t.constant(t.variableName), t.standard(t.variableName)], color: CONSTANT },

  // Names. A definition and a use are separate tags in Lezer, which is how a
  // function's own name and a call to it can be told apart; both take the
  // function slot, as they did under the old grammar.
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: FUNCTION },
  { tag: [t.typeName, t.className, t.namespace, t.labelName], color: FUNCTION },

  // Properties and attributes: the constant slot the old grammar used for
  // `meta.property-name` and `entity.other.attribute-name`.
  { tag: [t.propertyName, t.attributeName, t.special(t.variableName)], color: CONSTANT },

  // A definition is drawn in the foreground rather than in a colour of its own:
  // a declared name and a used name are the same identifier to a reader, and the
  // old grammar agreed. `t.parameter` does not exist in `@lezer/highlight` — a
  // grammar that models parameters uses `local(t.variableName)` — so the
  // parameter slot colours that instead.
  { tag: t.local(t.variableName), color: PARAMETER },
  { tag: t.definition(t.variableName), color: FOREGROUND },

  // Operators and punctuation. Punctuation is the slot the shell's palette gives
  // a dimmer grey, which is what keeps a line's structure from competing with
  // its words.
  {
    tag: [
      t.operator,
      t.punctuation,
      t.bracket,
      t.squareBracket,
      t.brace,
      t.paren,
      t.separator,
      t.angleBracket,
      t.derefOperator,
    ],
    color: PUNCTUATION,
  },

  // Links, in the one pane that draws a Markdown file as source.
  { tag: [t.link, t.url], color: LINK, textDecoration: 'underline' },

  // Markdown and diff: the source fallback a document lands in when it is
  // partial or too large. Naming these costs nothing and is what keeps that
  // fallback legible.
  { tag: t.heading, color: KEYWORD, fontWeight: '600' },
  { tag: t.strong, fontWeight: '600' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.monospace, color: STRING },

  // A parser saying "this is not valid" is a fact about the file, and the shell
  // has a token for it.
  { tag: t.invalid, color: 'var(--dsw-alias-state-error-primary)' },
]

/**
 * The compiled highlight spec, shared by both pans.
 *
 * Exported for the verification harness rather than for the panes: a caller that
 * wants the colours appends {@link cmSourceHighlight}, and reaching past it into
 * the `HighlightStyle` would be a second way to install the same palette.
 */
export const highlightSpec = HighlightStyle.define(SPEC)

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
export const cmSourceTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      backgroundColor: 'transparent',
      color: FOREGROUND,
      fontFamily: 'var(--dsw-font-family-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)',
      fontSize: '12px',
      lineHeight: '1.8',
      fontVariantLigatures: 'none',
    },
    // The pane is inside a page that already states focus; a ring around the
    // whole editor would draw a box the reader did not ask for.
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit', overflow: 'auto' },
    '.cm-content': {
      // The insets the old sheet gave the rows: 12px above the first line, 24px
      // below the last, and the 8px that separates text from the ruler.
      padding: '12px 16px 24px 8px',
      caretColor: 'var(--dsw-alias-brand-primary)',
    },
    '.cm-line': { padding: '0' },
    // The ruler is the pane's own: no fill, no border, tabular digits, and the
    // secondary label colour at the opacity the tree's quiet text uses.
    '.cm-gutters': {
      backgroundColor: 'transparent',
      border: 'none',
      color: 'var(--dsw-alias-label-secondary)',
      opacity: '0.55',
    },
    '.cm-gutterElement': { padding: '0 8px 0 0', fontVariantNumeric: 'tabular-nums' },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '0' },
    // The active line is marked in the ruler and not in the text: a wash behind
    // the row would fight the wallpaper and the selection both.
    '.cm-activeLine': { backgroundColor: 'transparent' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--dsw-alias-label-primary)' },
    // Selection, in the accent the page spends on what the reader chose.
    //
    // The selector is the layer path, spelled exactly, and that is load-bearing
    // rather than fussy. `drawSelection()` paints a custom layer
    // (`.cm-selectionBackground`) and hides the browser's own `::selection`; the
    // library's base theme then styles that layer through
    // `&dark.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground`
    // — five classes. A rule written as `&.cm-focused .cm-selectionBackground` is
    // three, so the library's near-black block won the cascade over the reader's
    // accent. Matching the full path gives equal specificity, and this theme is
    // installed after the base one, so order decides in its favour.
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
      backgroundColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent)',
    },
    // A pane the reader is not typing in still shows its selection — that is what
    // lets a block stay findable after a click elsewhere — but one step quieter,
    // so the focused pane remains the one that reads as active. This is the rule
    // the frozen preview leans on: it never takes focus, so without it the
    // preview's selection would be the library's dark default rather than the
    // page's accent.
    //
    // The browser's own `::selection` is deliberately not styled here.
    // `drawSelection()` hides it with `Prec.highest` and `!important` and paints
    // the layer above instead, so a `::selection` rule of ours would be dead
    // code that reads as if it did something.
    '&:not(.cm-focused) > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
      backgroundColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent)',
    },
    // The other occurrences of the word under the caret, which
    // `highlightSelectionMatches()` marks. The library ships its own wash for
    // these — a saturated `#99ff7780` green — and leaves them to a `baseTheme`,
    // so without this rule a selected identifier lit up every other use of it in
    // a colour from no palette on this page. The accent is used one step weaker
    // than the selection itself, so the word the reader picked stays the one the
    // eye lands on and the others read as "also here".
    //
    // `.cm-selectionMatch-main` is the occurrence the caret itself sits in: it is
    // already under the selection layer, so it takes no wash of its own — two
    // tints stacked on one word would read as a third colour.
    '.cm-selectionMatch': {
      backgroundColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent)',
    },
    '.cm-selectionMatch-main': { backgroundColor: 'transparent' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--dsw-alias-brand-primary)' },
    '&.cm-focused .cm-matchingBracket': {
      backgroundColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent)',
      outline: 'none',
    },
    '.cm-searchMatch': {
      backgroundColor: 'color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent)',
    },
    '.cm-searchMatch.cm-searchMatch-selected': {
      backgroundColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 34%, transparent)',
    },
    // The find panel is CodeMirror's own strip. The page draws its menus through
    // the shell's `Menu`, but a find bar is not a menu; it is dressed in the same
    // surface tokens so it does not arrive in the library's default grey.
    '.cm-panels': {
      backgroundColor: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
      fontFamily: 'var(--dsw-font-family, sans-serif)',
      fontSize: '11.5px',
    },
    '.cm-panels.cm-panels-top': { borderBottom: '1px solid var(--dsw-alias-border-l2)' },
    '.cm-textfield': {
      backgroundColor: 'var(--dsw-alias-bg-base)',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '4px',
      color: 'var(--dsw-alias-label-primary)',
      fontFamily: 'inherit',
      fontSize: 'inherit',
    },
    '.cm-button': {
      backgroundImage: 'none',
      backgroundColor: 'var(--dsw-alias-bg-layer-2)',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: '4px',
      color: 'var(--dsw-alias-label-primary)',
      fontFamily: 'inherit',
      fontSize: 'inherit',
    },
  },
  { dark: true },
)

/**
 * The palette as an extension, for a pane to append to its state.
 *
 * `fallback: true` is what lets the palette win over the library's defaults
 * without a priority fight: a spec marked as a fallback is consulted after every
 * non-fallback one, so a language support that brings colours of its own still
 * takes precedence over these nine slots.
 */
export const cmSourceHighlight = syntaxHighlighting(highlightSpec, { fallback: true })

/**
 * The extension a language contributes to a pane.
 *
 * @param language - the language the pane is drawing, or null for plain text.
 * @returns the extension to append, or an empty array for plain text.
 */
export function languageExtension(language: LanguageSupport | null): readonly LanguageSupport[] {
  return language === null ? [] : [language]
}
