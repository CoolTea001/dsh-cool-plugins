/**
 * The editor body: the same pan as the preview, with a caret in it.
 *
 * This is `CodePreview` in edit mode. It was a textarea with transparent glyphs
 * laid over painted rows; it is now a CodeMirror view, which is why the caret,
 * the selection, the undo history and the bracket match are the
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
 *
 * ## The find widget
 *
 * The bar is React's and floats over the pane (`find.tsx`); the view is CM's.
 * The bar belongs to the page and outlives this surface, so this module only
 * points it at the view while the view exists (`attach`/`detach`) and feeds it
 * updates, which is how the match count follows an edit or a click the bar did
 * not cause. The keys reach it through `FindSeat`.
 */

import { useEffect, useRef, type ReactElement } from 'react'
import { EditorView } from '@codemirror/view'
import type { FindApi } from './find.js'
import { createSeats, createState, wrapExtension, type FindSeat, type SourceSeats } from './source.js'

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
  /** The page's find bar, which this surface points at its document while mounted. */
  readonly find: FindApi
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
  find,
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
  const finder = useRef(find)
  finder.current = find

  useEffect(() => {
    const parent = host.current
    if (parent === null) return
    // Read through the ref so the seat is stable for the life of the view: the
    // keymap captures this object, and a new one per render would leave the
    // surface answering to a bar that is no longer mounted.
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
          mode: 'editor',
          label,
          onChange: (value) => change.current(value),
          onSave: () => save.current(),
          onUpdate: (update) => finder.current.noteUpdate(update),
          find: seat,
        },
        seats.current,
      ),
    })
    view.current = mounted
    // A reader typing in the find bar and clicking another file is still typing
    // a query, so the new document must not take the keyboard out of the field.
    // The field survives the switch — it is the page's — while the surface it was
    // typing into does not, which is why the check is on the field's own DOM
    // focus rather than on `document.activeElement` after the fact.
    const typing = mounted.dom.ownerDocument.activeElement === finder.current.searchField.current
    finder.current.attach(mounted)
    if (!typing) mounted.focus()
    // The caret starts at the first line, not at the end: a file opened for
    // editing is a file the reader is about to read, and `EditorState.create`
    // would otherwise leave the selection at position 0 anyway — the explicit
    // dispatch is for the scroll, which a long file would otherwise open at the
    // bottom with.
    //
    // Skipped while a search is open, because `attach` has just moved the caret
    // onto the first match in this file: resetting it here would undo that, and
    // scroll the reader away from the very line the count names.
    if (!finder.current.fields.open) {
      mounted.dispatch({ selection: { anchor: 0 }, scrollIntoView: true })
    }
    return () => {
      finder.current.detach(mounted)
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

  return (
    <div className="dsh-cf-source dsh-cf-source-edit">
      <div className="dsh-cf-source-mount" ref={host} />
    </div>
  )
}
