/**
 * One source surface, built once and used by both pans.
 *
 * The preview and the editor used to be two different things: a painted block of
 * tokenized HTML, and the same block with a transparent textarea laid over it.
 * They are one editor now. `CodePreview` builds a frozen view and `CodeEditor`
 * builds an editable one, and everything between them — the grammar, the
 * palette, the ruler — is assembled here, so the two modes cannot disagree
 * about how a file looks.
 *
 * ## Why one view instead of two renderings
 *
 * The old preview re-tokenized the whole file into a string of `<span>`s and
 * gave the line numbers a `<pre>` of their own, which is why a wrapped row
 * needed a `ResizeObserver` to keep the two columns on the same baselines.
 * CodeMirror draws the rows it can see, keeps the numbers in a gutter it owns,
 * and reflows a wrapped row without help. The frozen mode is the same editor
 * with the document fixed, so a preview of a long file is a few hundred DOM
 * nodes rather than tens of thousands.
 *
 * ## What the mode changes
 *
 * Three things, and nothing else:
 *
 * 1. **Read-only is two facts.** `EditorState.readOnly` refuses every document
 *    change; `EditorView.editable` takes the caret out. Both are needed for a
 *    preview: the first alone leaves a blinking cursor in a pane the reader
 *    cannot type into, which reads as a pane that is broken rather than one that
 *    is closed.
 * 2. **The ruler.** Both modes show line numbers and nothing else. There is no
 *    fold gutter: this pane is a reader with a caret in it, and a column of
 *    fold arrows beside every brace turns a file into a tree the reader did not
 *    ask to prune.
 * 3. **The keys.** The preview keeps the browser's own bindings and the page's
 *    scroll handling; the editor owns history and the indentation keys.
 *
 * ## The scroller
 *
 * `.cm-scroller` owns both axes, so the page's `PanelScroll` is told
 * `direction="none"` for both modes; two nested vertical bars is the one
 * arrangement this module exists to avoid.
 */

import { Compartment, EditorState, Prec, type Extension } from '@codemirror/state'
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  type KeyBinding,
  type Panel,
  type ViewUpdate,
} from '@codemirror/view'
import { bracketMatching, indentOnInput } from '@codemirror/language'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { findNext, findPrevious, highlightSelectionMatches, search } from '@codemirror/search'
import { languageOf } from './grammar.js'
import { cmSourceHighlight, cmSourceTheme, languageExtension } from './palette.js'

/** Which of the two pans a surface is being built for. */
export type SourceMode = 'preview' | 'editor'

/** What a surface is asked to draw. */
export interface SourceOptions {
  /** The text to draw. */
  readonly text: string
  /** The workspace path, which picks the grammar. */
  readonly path: string
  /** Whether long source lines wrap rather than scroll sideways. */
  readonly wrap: boolean
  /** The mode the surface is built in. */
  readonly mode: SourceMode
  /** Called with the whole text after any change. Editor mode only. */
  readonly onChange?: (value: string) => void
  /** Called for ⌘S / Ctrl+S. Editor mode only. */
  readonly onSave?: () => void
  /** The accessible name of the editable surface. Editor mode only. */
  readonly label?: string
  /** Called after every view update, so a host can follow selection changes. */
  readonly onUpdate?: (update: ViewUpdate) => void
  /** The find bar's side of the keyboard: the editor only routes keys here. */
  readonly find?: FindSeat
}

/**
 * The two commands the editor sends to the find bar.
 *
 * The bar is React's and the keys are CodeMirror's, so the editor cannot own
 * either end; this is the narrow seam between them.
 */
export interface FindSeat {
  /** Open the widget, with the replace row already expanded when asked. */
  open(replace: boolean): void
  /** Close the widget. Returns whether it was open, so Escape can fall through. */
  close(): boolean
  /** Whether the widget is on screen; the editor's find keys are inert otherwise. */
  active(): boolean
}

/**
 * The two seats a live surface reconfigures instead of rebuilding.
 *
 * A `Compartment` is a named slot in the state's extension list: reconfiguring
 * one swaps an extension without touching the document, the history, or the
 * scroll offset. A surface rebuilt when the reader flipped the wrap switch would
 * throw away the undo stack and jump back to the top of the file.
 */
export interface SourceSeats {
  /** The grammar, swapped when the path changes. */
  readonly language: Compartment
  /** The wrap setting, swapped when the reader flips it. */
  readonly wrap: Compartment
}

/**
 * Build the seats one mounted surface keeps for its lifetime.
 *
 * @returns two fresh seats, one per swappable extension.
 */
export function createSeats(): SourceSeats {
  return { language: new Compartment(), wrap: new Compartment() }
}

/**
 * Wrapping, as the presence or absence of one extension.
 *
 * @param wrap - whether long lines wrap.
 * @returns the extension to seat.
 */
export function wrapExtension(wrap: boolean): Extension {
  return wrap ? EditorView.lineWrapping : []
}

/**
 * The grammar for one path, as an extension.
 *
 * The parse budget lives in the grammar table, so a file outside it answers with
 * plain text from the same call a small file answers a parser from. The text is
 * passed rather than its length because the budget reads its shape as well as
 * its size.
 *
 * @param path - the workspace path.
 * @param text - the document the surface will hold.
 * @returns the extension to seat.
 */
export function languageExtensionFor(path: string, text: string): Extension {
  return languageExtension(languageOf(path, text).language) as Extension
}

/**
 * The stand-in for `@codemirror/search`'s own panel.
 *
 * The library only paints match highlights while `searchPanelOpen` is true, so a
 * panel has to exist; it must not be drawn, because the widget is React's. A
 * `display:none` node keeps the highlighter on and puts nothing on the page.
 *
 * @returns a panel whose DOM is an empty hidden box.
 */
function hiddenPanel(): Panel {
  const dom = document.createElement('div')
  dom.style.display = 'none'
  return { dom, top: true }
}

/**
 * ⌘F / ⌘H / F3 in the editor, routed to the widget.
 *
 * `searchKeymap` is deliberately not used: its ⌘F would open the hidden panel and
 * focus nothing, and its Escape would close the highlighter while leaving the
 * widget on screen. Every binding answers false when the widget declines, so a
 * key this pane does not want keeps falling through to the browser.
 *
 * @param find - the seat the keys are routed to.
 * @returns the bindings to append to the surface's keymap.
 */
function findKeymap(find: FindSeat): KeyBinding[] {
  return [
    {
      key: 'Mod-f',
      preventDefault: true,
      run: () => {
        find.open(false)
        return true
      },
    },
    {
      key: 'Mod-h',
      preventDefault: true,
      run: () => {
        find.open(true)
        return true
      },
    },
    // `findNext` falls back to opening CM's own panel when no query is loaded,
    // which with the hidden panel means highlights with no widget. These keys
    // therefore do nothing while the bar is closed.
    {
      key: 'F3',
      run: (view) => (find.active() ? findNext(view) : false),
      shift: (view) => (find.active() ? findPrevious(view) : false),
    },
    {
      key: 'Mod-g',
      run: (view) => (find.active() ? findNext(view) : false),
      shift: (view) => (find.active() ? findPrevious(view) : false),
    },
    {
      key: 'Escape',
      run: () => find.close(),
    },
  ]
}

/**
 * The extensions both modes share.
 *
 * `basicSetup` is deliberately not used: it brings a completion source, a lint
 * gutter and a paste handler this pane has no use for, and each of them is bytes
 * in a bundle the reader downloads whether or not they open a file.
 *
 * @param options - the text, mode and callbacks.
 * @param seats - the two seats the surface reconfigures.
 * @returns the extensions to create the state with.
 */
function sharedExtensions(options: SourceOptions, seats: SourceSeats): Extension[] {
  const { text, path, wrap, mode, onChange, onSave, label, onUpdate, find } = options
  const editing = mode === 'editor'
  const extensions: Extension[] = [
    lineNumbers(),
    highlightSpecialChars(),
    drawSelection(),
    indentOnInput(),
    bracketMatching(),
    cmSourceHighlight,
    cmSourceTheme,
    EditorState.tabSize.of(2),
    seats.language.of(languageExtensionFor(path, text)),
    seats.wrap.of(wrapExtension(wrap)),
    // Both modes search: reading a file is where a reader most often looks for
    // a word. The panel this extension insists on is replaced with a hidden node
    // because the widget is React's (see `find.tsx`).
    search({ createPanel: hiddenPanel }),
  ]

  if (editing) {
    extensions.push(
      history(),
      // Without this the editor keeps only the main range, so every multi-caret
      // command silently collapses to one selection — CM reports success while
      // nothing changed.
      EditorState.allowMultipleSelections.of(true),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      highlightSelectionMatches(),
      keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
    )
    if (label !== undefined) {
      extensions.push(EditorView.contentAttributes.of({ 'aria-label': label, role: 'textbox' }))
    }
  }

  if (find !== undefined) {
    // `Prec.high` puts these before `defaultKeymap`, whose Escape
    // (`simplifySelection`) would otherwise swallow the key whenever a second
    // selection existed, leaving the widget open.
    extensions.push(Prec.high(keymap.of(findKeymap(find))))
    // A frozen pane is `contenteditable=false`, which also makes it unreachable
    // by keyboard and therefore deaf to ⌘F. A tab stop restores that without
    // making it writable: the document refuses every change either way.
    if (!editing) {
      extensions.push(EditorView.contentAttributes.of({ tabindex: '0' }))
    }
  }

  if (onUpdate !== undefined) {
    extensions.push(EditorView.updateListener.of(onUpdate))
  }

  // Registered for both modes rather than only the editor: a preview's state is
  // read-only, so this never fires there, and one list of extensions is what
  // keeps the two pans from drifting apart. The caller's handler is read through
  // a closure over `options`, and the surface is rebuilt when the file changes
  // (see `files.tsx`), so a stale handler cannot outlive its document.
  if (onChange !== undefined) {
    extensions.push(
      EditorView.updateListener.of((update) => {
        if (update.docChanged) onChange(update.state.doc.toString())
      }),
    )
  }

  if (onSave !== undefined) {
    extensions.push(
      keymap.of([
        {
          key: 'Mod-s',
          preventDefault: true,
          run: () => {
            onSave()
            return true
          },
        },
      ]),
    )
  }

  return extensions
}

/**
 * Create the state one surface draws.
 *
 * @param options - the text, mode and callbacks.
 * @param seats - the two seats the surface reconfigures.
 * @returns a fresh state for a fresh view, with the document placed in it.
 */
export function createState(options: SourceOptions, seats: SourceSeats): EditorState {
  const editing = options.mode === 'editor'
  return EditorState.create({
    doc: options.text,
    extensions: [
      sharedExtensions(options, seats),
      EditorState.readOnly.of(!editing),
      EditorView.editable.of(editing),
    ],
  })
}

/**
 * Scroll a frozen surface so one line is visible.
 *
 * A Markdown link may name a line (`README.md#L24`), and a preview that opened
 * at the top regardless would make the link look broken. The line is centred
 * when it fits, which is what the old reveal did; a line near either end is
 * clamped by CodeMirror itself.
 *
 * @param view - the mounted surface.
 * @param line - the 1-based line to bring into view.
 */
export function revealLine(view: EditorView, line: number): void {
  if (line < 1 || line > view.state.doc.lines) return
  const at = view.state.doc.line(line).from
  view.dispatch({ effects: EditorView.scrollIntoView(at, { y: 'center' }) })
}
