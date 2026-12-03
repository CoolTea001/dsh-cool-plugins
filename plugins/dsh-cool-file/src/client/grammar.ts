/**
 * The one grammar table: a workspace path in, a CodeMirror language out.
 *
 * Both source panes read this table and nothing else. The preview draws a
 * language's tree as painted rows and the editor draws it as an editable
 * document, but the colours and the grammar behind them are the same object — a
 * file cannot be one language while it is read and another while it is edited,
 * and a language added here reaches both panes at once.
 *
 * ## Why this table replaced the Shiki one
 *
 * The five hundred kilobytes this plugin used to carry were TextMate grammars,
 * which are data: they do not shrink when minified, and every one of them had to
 * be listed twice (once as an import, once in the extension table). The parsers
 * below are Lezer, which is JavaScript — the minifier takes them down — and they
 * are *incremental*, which is what lets the same table serve a read-only preview
 * and a document being typed into.
 *
 * Four approximations keep the table short, and they are choices rather than
 * oversights:
 *
 * 1. **C is read by the C++ parser.** Lezer's C++ grammar covers the C
 *    constructs this pane meets, so `c` is one table entry and no second parser.
 * 2. **Kotlin is read by the C-like mode** from `@codemirror/legacy-modes`,
 *    which is what CodeMirror 5 called Kotlin. It names comments, strings,
 *    keywords and numbers; what it misses is Kotlin's own declarations.
 * 3. **Less is read by the SCSS parser**, which names its comments, strings and
 *    at-rules the same way; what it misses is Less's mixin syntax.
 * 4. **HTML and SVG are read by the HTML parser**, so a Vue or SVG file is drawn
 *    as the markup it is. HTML's implied end tags are the cost; a document that
 *    omits them still gets its tags, attributes and text coloured.
 *
 * The languages Lezer has no parser for — Docker, Make, TOML, INI, Diff,
 * PowerShell — come from `@codemirror/legacy-modes`, which is the same
 * CodeMirror 5 mode data the old preview's grammars were derived from.
 *
 * ## What a `null` answer means
 *
 * A path this table does not name is plain text in both panes: no parser, no
 * colours. That is also what a file outside the parse budget gets (see
 * {@link withinParseBudget}), because a parser that has to be thrown away a
 * moment later is not worth starting — and the two reasons are cheap to tell
 * apart: a path with no grammar, and a document whose size or line shape makes
 * the tree not worth keeping. Neither pane says which one it was: a document
 * that opens and reads is not a document that needs a caption about its
 * renderer.
 */

import { LanguageSupport, StreamLanguage } from '@codemirror/language'
import { cpp } from '@codemirror/lang-cpp'
import { css } from '@codemirror/lang-css'
import { go } from '@codemirror/lang-go'
import { html } from '@codemirror/lang-html'
import { java } from '@codemirror/lang-java'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { markdown } from '@codemirror/lang-markdown'
import { python } from '@codemirror/lang-python'
import { rust } from '@codemirror/lang-rust'
import { sass } from '@codemirror/lang-sass'
import { sql } from '@codemirror/lang-sql'
import { xml } from '@codemirror/lang-xml'
import { yaml } from '@codemirror/lang-yaml'
import { cmake } from '@codemirror/legacy-modes/mode/cmake'
import { diff } from '@codemirror/legacy-modes/mode/diff'
import { dockerFile } from '@codemirror/legacy-modes/mode/dockerfile'
import { kotlin } from '@codemirror/legacy-modes/mode/clike'
import { powerShell } from '@codemirror/legacy-modes/mode/powershell'
import { properties } from '@codemirror/legacy-modes/mode/properties'
import { shell } from '@codemirror/legacy-modes/mode/shell'
import { toml } from '@codemirror/legacy-modes/mode/toml'

/**
 * Largest text either pane parses, in UTF-16 units.
 *
 * Not a CodeMirror limit: the editor has none worth naming, and its incremental
 * parser is happy with a document of this size. The number is the point past
 * which this pane's own costs stop being invisible — a syntax tree of several
 * hundred thousand nodes, kept for as long as the file is open — and it sits just
 * under the two megabytes the editor is allowed to read, so a file that loads at
 * all is normally a file that can be coloured.
 */
const MAX_PARSE_CHARS = 2_000_000

/**
 * Longest single line either pane parses, in UTF-16 units.
 *
 * The shape that actually hurts, and the reason this is not one number: CodeMirror
 * virtualises by *line*, not by character, so a minified bundle is a handful of
 * rows that each hold a whole file's worth of source. Measured on this plugin's
 * own 1 MB `lib/client.js`: its longest row is 226,751 characters, which is one
 * `.cm-line` with close to eight thousand spans inside it — a row that has to be
 * laid out in full before anything can be painted. Ten thousand characters is
 * beyond any line a person writes and well under that failing case, so a large
 * file with ordinary rows keeps its colours while a bundle does not.
 */
const MAX_PARSE_LINE = 10_000

/**
 * Whether the panes will build a grammar for this text.
 *
 * The one answer `languageOf` uses, so the two rules below cannot be read as
 * separate limits: a document that fails either one is plain text, and a caller
 * never has to restate the thresholds to find out which.
 *
 * @param text - the document the pane will draw.
 * @returns whether it is inside the parse budget.
 */
function withinParseBudget(text: string): boolean {
  if (text.length > MAX_PARSE_CHARS) return false
  // A text no longer than the line cap cannot hold a line past it, which is the
  // common case and skips the walk below entirely.
  if (text.length <= MAX_PARSE_LINE) return true
  return !hasLineOver(text, MAX_PARSE_LINE)
}

/**
 * Whether any line of the text is longer than a limit.
 *
 * Walks the newlines rather than splitting: the answer for a minified bundle is
 * reached on its first row, and no array of every line is built on the way.
 *
 * @param text - the document to measure.
 * @param limit - the longest line allowed.
 * @returns whether at least one line exceeds the limit.
 */
function hasLineOver(text: string, limit: number): boolean {
  let start = 0
  while (start < text.length) {
    const newline = text.indexOf('\n', start)
    const end = newline === -1 ? text.length : newline
    if (end - start > limit) return true
    start = end + 1
  }
  return false
}


/** One language a workspace path can select. */
export interface LanguageChoice {
  /** The CodeMirror language, or null for plain text. */
  readonly language: LanguageSupport | null
  /**
   * The table key the choice came from.
   *
   * It is what the pane names when it has to say which grammar it drew with, and
   * it is stable per language, so it can key a memo.
   */
  readonly name: string
}

/** A bare `StreamLanguage` mode, as `legacy-modes` exports them. */
type StreamMode = Parameters<typeof StreamLanguage.define>[0]

/**
 * The plain-text answer, shared so both panes can compare against one object.
 *
 * Frozen because it is handed to memoised renderers: a caller that mutated it
 * would change the language of every unknown file at once.
 */
const PLAIN: LanguageChoice = Object.freeze({ language: null, name: 'plain' })

/**
 * The one instance per language, built on first use.
 *
 * A `LanguageSupport` holds parser state and must not be rebuilt per render: two
 * instances of one language are two caches, and the editor would re-parse the
 * whole document every time the pane re-rendered.
 */
const INSTANCES = new Map<string, LanguageSupport>()

/**
 * How each named language is built.
 *
 * The stream modes are wrapped here rather than at module load because wrapping
 * is the expensive half — `StreamLanguage.define` builds the mode's state
 * machine — and a table of already-wrapped modes would pay for every one of them
 * on the first file opened.
 */
const FACTORIES: Readonly<Record<string, () => LanguageSupport>> = {
  bash: () => new LanguageSupport(StreamLanguage.define(shell as StreamMode)),
  c: () => cpp(),
  cmake: () => new LanguageSupport(StreamLanguage.define(cmake as StreamMode)),
  cpp: () => cpp(),
  css: () => css(),
  diff: () => new LanguageSupport(StreamLanguage.define(diff as StreamMode)),
  docker: () => new LanguageSupport(StreamLanguage.define(dockerFile as StreamMode)),
  go: () => go(),
  html: () => html(),
  ini: () => new LanguageSupport(StreamLanguage.define(properties as StreamMode)),
  java: () => java(),
  javascript: () => javascript(),
  json: () => json(),
  jsonc: () => json(),
  kotlin: () => new LanguageSupport(StreamLanguage.define(kotlin as StreamMode)),
  markdown: () => markdown(),
  powershell: () => new LanguageSupport(StreamLanguage.define(powerShell as StreamMode)),
  python: () => python(),
  rust: () => rust(),
  scss: () => sass({ indented: false }),
  sql: () => sql(),
  toml: () => new LanguageSupport(StreamLanguage.define(toml as StreamMode)),
  tsx: () => javascript({ jsx: true, typescript: true }),
  typescript: () => javascript({ typescript: true }),
  xml: () => xml(),
  yaml: () => yaml(),
}

/**
 * Language per file extension.
 *
 * An extension maps to a *name*, and the name picks the factory above, so an
 * extension can be added without touching how the language is built — and two
 * extensions that mean the same grammar (`js`/`jsx`/`mjs`) share one instance.
 */
const BY_EXTENSION: Readonly<Record<string, string>> = {
  bash: 'bash',
  c: 'c',
  cc: 'cpp',
  cfg: 'ini',
  cjs: 'javascript',
  cjsx: 'javascript',
  cmake: 'cmake',
  conf: 'ini',
  cpp: 'cpp',
  css: 'css',
  cxx: 'cpp',
  diff: 'diff',
  dockerfile: 'docker',
  go: 'go',
  h: 'c',
  hh: 'cpp',
  hpp: 'cpp',
  htm: 'html',
  html: 'html',
  hxx: 'cpp',
  ini: 'ini',
  java: 'java',
  js: 'javascript',
  json: 'json',
  json5: 'json',
  jsonc: 'jsonc',
  jsx: 'tsx',
  ksh: 'bash',
  kt: 'kotlin',
  kts: 'kotlin',
  less: 'scss',
  markdown: 'markdown',
  md: 'markdown',
  mdx: 'markdown',
  mjs: 'javascript',
  mts: 'typescript',
  patch: 'diff',
  properties: 'ini',
  ps1: 'powershell',
  psm1: 'powershell',
  py: 'python',
  pyw: 'python',
  rs: 'rust',
  sass: 'scss',
  scss: 'scss',
  sh: 'bash',
  sql: 'sql',
  svg: 'xml',
  toml: 'toml',
  ts: 'typescript',
  tsx: 'tsx',
  vue: 'html',
  xhtml: 'html',
  xml: 'xml',
  yaml: 'yaml',
  yml: 'yaml',
  zsh: 'bash',
}

/**
 * Whole names that carry their language instead of an extension.
 *
 * Docker reads a `Dockerfile` by name, and CMake's entry file has an extension
 * after a dot, so it is matched here rather than split.
 *
 * A `Makefile` is deliberately absent: `@codemirror/legacy-modes` ships no Make
 * mode, and the nearest one (`properties`) would colour a recipe's `:` rule the
 * way it colours an INI assignment — a wrong colour is worse than none, and the
 * file still reads perfectly as plain text with its numbers.
 */
const BY_NAME: Readonly<Record<string, string>> = {
  'cmakelists.txt': 'cmake',
  'dockerfile': 'docker',
}

/**
 * The table key for a file's extension.
 *
 * `Dockerfile.dev` and friends are still Dockerfiles, which is why the prefix is
 * checked before the dot is trusted.
 *
 * @param name - the lower-cased file name, without its directory.
 * @returns the table key, or undefined when no extension is known.
 */
function extensionKey(name: string): string | undefined {
  if (name.startsWith('dockerfile.')) return 'docker'
  const dot = name.lastIndexOf('.')
  if (dot <= 0) return undefined
  return BY_EXTENSION[name.slice(dot + 1)]
}

/**
 * The language a workspace path is drawn with.
 *
 * The budget is checked first and answers plainly: a file too large — or shaped
 * so that one row is too long — must not build a language it will not use, which
 * is why the answer can be `plain` even when the path names a grammar. A caller
 * that has only the path still gets its grammar, which is what the table's own
 * caller in this module relies on.
 *
 * @param path - the file's workspace path.
 * @param text - the document the pane will draw, when it is already known; the
 *   budget is skipped when it is not.
 * @returns the language and the name it is known by.
 */
export function languageOf(path: string, text?: string): LanguageChoice {
  if (text !== undefined && !withinParseBudget(text)) return PLAIN
  const name = path.slice(path.lastIndexOf('/') + 1).toLowerCase()
  const key = BY_NAME[name] ?? extensionKey(name)
  if (key === undefined) return PLAIN
  const factory = FACTORIES[key]
  if (factory === undefined) return PLAIN
  return { language: built(key), name: key }
}

/**
 * Read a language by name, building it once.
 *
 * @param name - the key in {@link BY_EXTENSION} or {@link BY_NAME}.
 * @returns the shared instance for that name.
 */
function built(name: string): LanguageSupport {
  const cached = INSTANCES.get(name)
  if (cached !== undefined) return cached
  const made = FACTORIES[name]!()
  INSTANCES.set(name, made)
  return made
}
