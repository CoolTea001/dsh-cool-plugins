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

import { useEffect, useRef, type ReactElement } from 'react'
import { EditorView } from '@codemirror/view'
import type { FindApi } from './find.js'
import { createSeats, createState, revealLine, wrapExtension, type FindSeat, type SourceSeats } from './source.js'

/** Props of the preview body. */
interface CodePreviewProps {
  /** The file text exactly as the Host returned it. */
  readonly text: string
  /** The workspace path, which chooses the grammar. */
  readonly path: string
  /** Whether a long source line continues on the next visual row. */
  readonly wrap: boolean
  /**
   * The 1-based line to bring into view once drawn.
   *
   * Absent means "start at the top", which is what a file opened from the tree
   * wants.
   */
  readonly line?: number | undefined
  /** The page's find bar, which this surface points at its document while mounted. */
  readonly find: FindApi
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
export function CodePreview({ text, path, wrap, line, find }: CodePreviewProps): ReactElement {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const seats = useRef<SourceSeats>(createSeats())

  // The reveal is a fact about the file that was opened, not about the render.
  // Captured in a ref so the mount effect can read it without listing it as a
  // dependency, which would re-scroll the reader on every re-render.
  const revealTo = useRef(line)
  revealTo.current = line

  // Wrapping is read through a ref for the same reason: it is applied by the
  // effect below when it changes, and by the mount effect when the view is made.
  const wrapped = useRef(wrap)
  wrapped.current = wrap

  const finder = useRef(find)
  finder.current = find

  useEffect(() => {
    const parent = host.current
    if (parent === null) return
    const seat: FindSeat = {
      open: (replace) => finder.current.show(replace),
      close: () => {
        if (!finder.current.fields.open) return false
        finder.current.close()
        return true
      },
      active: () => finder.current.fields.open,
    }
    const mounted = new EditorView({
      parent,
      state: createState(
        {
          text,
          path,
          wrap: wrapped.current,
          mode: 'preview',
          // A preview never edits, so `onChange` and `onSave` stay off; the find
          // bar still needs the selection changes to keep its count honest.
          onUpdate: (update) => finder.current.noteUpdate(update),
          find: seat,
        },
        seats.current,
      ),
    })
    view.current = mounted
    finder.current.attach(mounted)
    if (revealTo.current !== undefined) revealLine(mounted, revealTo.current)
    return () => {
      finder.current.detach(mounted)
      mounted.destroy()
      view.current = null
    }
    // A fresh mount per file: `files.tsx` keys this component by the selected
    // path, so `text` and `path` are constant for the life of this effect, and
    // listing them here would only re-run it for a render the parent already
    // threw away.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Wrapping is reconfigured rather than rebuilt: a new view would lose the
  // scroll position the reader had reached, and a preview that jumped to the top
  // when the wrap switch was flipped would be answering the wrong question.
  useEffect(() => {
    const mounted = view.current
    if (mounted === null) return
    mounted.dispatch({
      effects: seats.current.wrap.reconfigure(wrapExtension(wrap)),
    })
  }, [wrap])

  return (
    <div className="dsh-cf-source dsh-cf-source-preview">
      <div className="dsh-cf-source-mount" ref={host} />
    </div>
  )
}
