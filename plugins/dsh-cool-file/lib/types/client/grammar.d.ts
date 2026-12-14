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
import { LanguageSupport } from '@codemirror/language';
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
export declare function languageOf(path: string, text?: string): LanguageChoice;
//# sourceMappingURL=grammar.d.ts.map