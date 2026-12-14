/**
 * The code body of the preview pane.
 *
 * A file opened as source is drawn by a frozen CodeMirror view: the same
 * grammar, palette and ruler the editor uses, with the document fixed and the
 * caret taken out. What used to be here — a tokenized HTML string, a `<pre>` of
 * line numbers beside it, and a `ResizeObserver` keeping the two columns on the
 * same baselines when a long row wrapped — is now the library's own gutter and
 * its own row layout, which is why this module is one component instead of two
 * hundred lines.
 *
 * Two things the old preview owned and this one still must:
 *
 * 1. **The reveal.** A Markdown link may name a line (`README.md#L24`), and a
 *    file that opened at the top regardless would make the link look broken. It
 *    is scrolled into view once, when the file is drawn, and never again — a
 *    later render must not move the reader's scroll.
 * 2. **The plain fallback.** A path the grammar table does not name, or a file
 *    past the parse budget, is plain text: it keeps its numbers and its rows and
 *    loses only the colours. The frozen view draws that without a special case,
 *    because "no language" is a legal state for it.
 *
 * ## Finding in a preview
 *
 * ⌘F works here too. Reading is where a reader most often wants to locate a word
 * in a file they are not editing, and a tab that only searched in one of its two
 * modes would be answering half the question. The bar belongs to the page
 * (`find.tsx`) and simply points at this surface while it is mounted, which is
 * what lets the same query follow the reader from file to file; the replace row
 * is absent here because `EditorState.readOnly` says this document takes no
 * change.
 */
import { type ReactElement } from 'react';
import type { FindApi } from './find.js';
/** Props of the preview body. */
interface CodePreviewProps {
    /** The file text exactly as the Host returned it. */
    readonly text: string;
    /** The workspace path, which chooses the grammar. */
    readonly path: string;
    /** Whether a long source line continues on the next visual row. */
    readonly wrap: boolean;
    /**
     * The 1-based line to bring into view once drawn.
     *
     * Absent means "start at the top", which is what a file opened from the tree
     * wants.
     */
    readonly line?: number | undefined;
    /** The page's find bar, which this surface points at its document while mounted. */
    readonly find: FindApi;
}
/**
 * Draw one file's text as frozen source.
 *
 * The view is created once per mount and destroyed on unmount. A change of file
 * arrives as a new mount, because `files.tsx` keys this component by the
 * selected file — which is what lets the surface be built with its document
 * already in place instead of dispatching a replacement on the first frame.
 *
 * @param props - the text to draw and the path it came from.
 * @returns the code body.
 */
export declare function CodePreview({ text, path, wrap, line, find }: CodePreviewProps): ReactElement;
export {};
//# sourceMappingURL=code.d.ts.map