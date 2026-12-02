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
import { LanguageSupport } from '@codemirror/language';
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
export declare const MAX_PARSE_CHARS = 400000;
/** One language a workspace path can select. */
export interface LanguageChoice {
    /** The CodeMirror language, or null for plain text. */
    readonly language: LanguageSupport | null;
    /**
     * The table key the choice came from.
     *
     * It is what the pane names when it has to say which grammar it drew with, and
     * it is stable per language, so it can key a memo.
     */
    readonly name: string;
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
export declare function languageOf(path: string, size?: number): LanguageChoice;
//# sourceMappingURL=grammar.d.ts.map