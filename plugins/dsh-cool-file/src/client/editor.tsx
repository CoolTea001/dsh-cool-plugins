/**
 * The editor body: the same pan as the preview, with a caret in it.
 *
 * This is `CodePreview` in edit mode. It was a textarea with transparent glyphs
 * laid over painted rows; it is now a CodeMirror view, which is why the caret,
 * the selection, the undo history, the find panel and the bracket match are the
 * library's rather than this plugin's. The rows, the
 * colours and the ruler are still the preview's — both modes build their state
 * in `source.ts` — so switching between reading and editing a file changes what
 * the pane accepts, not what it looks like.
 *
 * ## The three things this module owns
 *
 * 1. **The draft.** Every document change is reported upward as the whole text,
 *    because the page's drafts are a map from path to string (see `files.tsx`).
 *    Reporting is one way: the view is the source of truth while it is mounted,
 *    and a change that came from outside is applied below as a single
 *    transaction, which the history records as one step.
 * 2. **Saving.** ⌘S / Ctrl+S writes the draft. The shortcut lives here because
 *    the field is where the reader's hands are; the page owns what saving means
 *    (`save` in `files.tsx`).
 * 3. **The wrap switch.** Re-applied through a compartment, not by rebuilding:
 *    a rebuilt view would lose the undo stack and the scroll offset.
 */

import { useEffect, useRef, type ReactElement } from 'react'
import { EditorView } from '@codemirror/view'
import { createSeats, createState, wrapExtension, type SourceSeats } from './source.js'

/** Props of the editor body. */
interface CodeEditorProps {
  /** The LF-normalized draft text. */
  readonly text: string
  /** The workspace path, which chooses the grammar. */
  readonly path: string
  /** Whether long source lines wrap rather than scroll horizontally. */
  readonly wrap: boolean
  /** Called with the complete text after any change. */
  readonly onChange: (value: string) => void
  /** Called for ⌘S / Ctrl+S. */
  readonly onSave: () => void
  /** Accessible name for the surface: the file's workspace path. */
  readonly label: string
}

/**
 * Draw the editor for one file.
 *
 * The callbacks are read through refs, so a re-render of the page does not
 * rebuild the view: the state is created once per mount, and a change to
 * `onChange`'s identity (which happens whenever the file list re-renders) would
 * otherwise destroy the reader's undo history mid-sentence.
 *
 * @param props - the draft, its sinks, and the surface's name.
 * @returns the editable source surface.
 */
export function CodeEditor({
  text,
  path,
  wrap,
  onChange,
  onSave,
  label,
}: CodeEditorProps): ReactElement {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const seats = useRef<SourceSeats>(createSeats())

  const change = useRef(onChange)
  change.current = onChange
  const save = useRef(onSave)
  save.current = onSave
  const wrapped = useRef(wrap)
  wrapped.current = wrap

  useEffect(() => {
    const parent = host.current
    if (parent === null) return
    const mounted = new EditorView({
      parent,
      state: createState(
        {
          text,
          path,
          wrap: wrapped.current,
          mode: 'editor',
          label,
          onChange: (value) => change.current(value),
          onSave: () => save.current(),
        },
        seats.current,
      ),
    })
    view.current = mounted
    mounted.focus()
    // The caret starts at the first line, not at the end: a file opened for
    // editing is a file the reader is about to read, and `EditorState.create`
    // would otherwise leave the selection at position 0 anyway — the explicit
    // dispatch is for the scroll, which a long file would otherwise open at the
    // bottom with.
    mounted.dispatch({ selection: { anchor: 0 }, scrollIntoView: true })
    return () => {
      mounted.destroy()
      view.current = null
    }
    // A fresh mount per file, keyed by the page (see `files.tsx`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // An external edit — a reload from disk, or a draft the page restored — is
  // applied as one transaction so one ⌘Z undoes all of it. The echo of the
  // reader's own typing is already in the document, so `text` matching what was
  // last reported is the signal to do nothing.
  useEffect(() => {
    const mounted = view.current
    if (mounted === null) return
    const current = mounted.state.doc.toString()
    if (current === text) return
    mounted.dispatch({ changes: { from: 0, to: current.length, insert: text } })
  }, [text])

  useEffect(() => {
    const mounted = view.current
    if (mounted === null) return
    mounted.dispatch({ effects: seats.current.wrap.reconfigure(wrapExtension(wrap)) })
  }, [wrap])

  return <div className="dsh-cf-source dsh-cf-source-edit" ref={host} />
}
