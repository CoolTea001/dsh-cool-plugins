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
 * colours. That is also what a very large file gets (see
 * {@link MAX_PARSE_CHARS}), because a parser that has to be thrown away a moment
 * later is not worth starting.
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
 * Largest text either pane parses.
 *
 * The editor needs a number of its own because it parses as it is typed: Lezer
 * is incremental, so a document of a few hundred kilobytes costs about a
 * millisecond to update, but a megabyte of minified JavaScript is a tree with
 * hundreds of thousands of nodes, and both the walk and the memory grow with it.
 * Past this size the rows keep their numbers and lose their colours, which is
 * the difference between a pane that opens and one that stalls the tab.
 */
export const MAX_PARSE_CHARS = 400_000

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
 * The size cap is checked first and answers plainly: a file too large to parse
 * must not build a language it will not use, which is why the answer can be
 * `plain` even when the path names a grammar.
 *
 * @param path - the file's workspace path.
 * @param size - the text's length in UTF-16 units, or undefined to skip the cap.
 * @returns the language and the name it is known by.
 */
export function languageOf(path: string, size?: number): LanguageChoice {
  if (size !== undefined && size > MAX_PARSE_CHARS) return PLAIN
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
