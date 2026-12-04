/**
 * The find/replace bar, drawn like VS Code's widget and shared by every file the
 * page draws.
 *
 * The matching is CodeMirror's: this module keeps the query in React state,
 * pushes it into the attached editor with `setSearchQuery`, and calls the
 * library's commands for next/previous/replace. None of the matching, wrapping
 * or `$1` substitution is re-implemented here.
 *
 * ## Why the bar is the page's rather than the pane's
 *
 * The fields used to live inside each source surface, so every file switch
 * unmounted them: the query, the options and the open state all belonged to a
 * document that was no longer on screen. A reader who searches a word and then
 * walks the tree has not changed what they are looking for, so the fields are
 * held above the surfaces and the surface only says which document the bar is
 * pointed at (`attach`). One widget, rendered by `files.tsx`, outliving every
 * file until the reader closes it.
 *
 * ## Why the panel is invisible
 *
 * `@codemirror/search` paints its own panel and — the part that matters — only
 * draws match highlights while `searchPanelOpen` is true. `createPanel` is the
 * documented way to replace the panel's contents, but the replacement must be a
 * CM-owned DOM node, and a React tree cannot own a node CM moves into
 * `.cm-panels`: React would re-create it on the next render. So the panel is
 * overridden with a hidden, empty node and this widget is React's. "Open" then
 * means "the highlighter is on", not "a panel is drawn".
 *
 * ## The match count
 *
 * CM marks only the visible ranges, so the count comes from walking a cursor
 * over the whole document. It is capped: an editor-sized file can hold hundreds
 * of thousands of matches, and rescanning all of them per keystroke would stall
 * the pane.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactElement, type RefObject } from 'react'
import type { EditorState } from '@codemirror/state'
import { EditorView, type ViewUpdate } from '@codemirror/view'
import {
  SearchQuery,
  closeSearchPanel,
  findNext,
  findPrevious,
  openSearchPanel,
  replaceAll,
  replaceNext,
  setSearchQuery,
} from '@codemirror/search'
import { IconArrowDown, IconArrowUp, IconCheck, IconCheckCheck, IconChevronDown, IconChevronRight, IconX } from '@dsh-cool/icons'
import { Tooltip } from '@dsh-cool/ui'
import type { Translate } from './locales.js'

/** How many matches are counted before the count reads "N+". */
const MATCH_CAP = 1000

/**
 * How long a hover bubble waits before it appears.
 *
 * Matches the rest of the page so no control reads as a different pace.
 */
const TOOLTIP_DELAY_MS = 750

/**
 * The widest a bubble is allowed to grow.
 *
 * The primitive's own cap is half the viewport, which makes a short label wrap
 * differently on a laptop and on a wide screen.
 */
const TOOLTIP_MAX_WIDTH = 500

/** A document range, in the shape `SearchQuery.test` sees. */
interface Range {
  readonly from: number
  readonly to: number
}

/** The query fields the bar owns. */
interface FindFields {
  /** Whether the bar is on screen. */
  readonly open: boolean
  /** Whether the replace row is expanded. */
  readonly replacing: boolean
  readonly search: string
  readonly replacement: string
  readonly caseSensitive: boolean
  readonly regexp: boolean
  readonly wholeWord: boolean
}

/** How many matches the document holds, and which one the caret is on. */
export interface FindStats {
  /** Matches found, never more than {@link MATCH_CAP}. */
  readonly total: number
  /** 1-based position of the current match; 0 when the caret sits outside one. */
  readonly index: number
  /** Whether more matches exist than were counted. */
  readonly capped: boolean
}

/** What the bar reads and what its controls call. */
export interface FindApi {
  readonly fields: FindFields
  /** Null while the bar is closed, the query is empty, or it cannot compile. */
  readonly stats: FindStats | null
  /** True when the typed text is a regular expression the engine rejects. */
  readonly invalid: boolean
  readonly searchField: RefObject<HTMLInputElement>
  show(replace?: boolean): void
  close(): void
  /** Close the bar and forget the query, for a page that now holds another workspace. */
  reset(): void
  update(patch: Partial<Omit<FindFields, 'open'>>): void
  /** Point the bar at the document a surface just mounted. */
  attach(view: EditorView): void
  /** Let go of a surface that is going away, unless it has already been replaced. */
  detach(view: EditorView): void
  /** Re-count after an edit or a selection change the bar did not cause. */
  noteUpdate(update: ViewUpdate): void
  next(): void
  previous(): void
  replaceOne(): void
  replaceEverything(): void
}

/** The query the editor should hold for these fields. */
function queryOf(fields: FindFields): SearchQuery {
  return new SearchQuery({
    search: fields.search,
    replace: fields.replacement,
    caseSensitive: fields.caseSensitive,
    regexp: fields.regexp,
    wholeWord: fields.wholeWord,
    // VS Code reads a plain query literally, so `\n` and `\r` are text there.
    // CM's default would turn both into control characters.
    literal: true,
  })
}

/** Whether a regexp the reader typed can be compiled at all. */
function isValidRegExp(source: string): boolean {
  try {
    new RegExp(source)
    return true
  } catch {
    return false
  }
}

/** What {@link Tip} draws. */
interface TipProps {
  readonly label: string
  readonly children: ReactElement
}

/**
 * Wrap a control in a hover bubble.
 *
 * The span in between is not decoration: a disabled button emits no pointer
 * events, so neither a native `title` nor the bubble can hang off the button
 * itself.
 *
 * @param props - the label and the control to wrap.
 * @returns the wrapped control.
 */
function Tip({ label, children }: TipProps): ReactElement {
  return (
    <Tooltip label={label} side="bottom" delayMs={TOOLTIP_DELAY_MS} portal maxWidth={TOOLTIP_MAX_WIDTH}>
      <span className="dsh-cf-tip">{children}</span>
    </Tooltip>
  )
}


/**
 * The first match at or after a position, wrapping to the top of the document.
 *
 * @param query - the query the editor holds.
 * @param state - the editor's state.
 * @param from - where to look from.
 * @returns the range, or null when the document holds no match.
 */
function firstFrom(query: SearchQuery, state: EditorState, from: number): Range | null {
  const forward = query.getCursor(state, from)
  const hit = forward.next()
  if (!hit.done) return hit.value
  const wrapped = query.getCursor(state, 0)
  const first = wrapped.next()
  return first.done ? null : first.value
}

/**
 * Count the matches and locate the caret among them.
 *
 * The caret's own range wins, because that is the match the reader is looking
 * at; otherwise the next match at or after it, which is the one Find Next would
 * jump to.
 */
function scan(view: EditorView, query: SearchQuery): FindStats {
  if (!query.valid) return { total: 0, index: 0, capped: false }
  const selection = view.state.selection.main
  // `getCursor` answers a bare iterator rather than an iterable, so this walks
  // it by hand instead of using `for…of`.
  const cursor = query.getCursor(view.state)
  let total = 0
  let exact = 0
  let upcoming = 0
  let capped = false
  for (let step = cursor.next(); !step.done; step = cursor.next()) {
    if (total === MATCH_CAP) {
      capped = true
      break
    }
    total += 1
    const { from, to } = step.value
    if (from === selection.from && to === selection.to) exact = total
    else if (upcoming === 0 && from >= selection.to) upcoming = total
  }
  return { total, index: exact === 0 ? upcoming : exact, capped }
}

/** The fields a bar that has never been opened holds. */
const CLOSED: FindFields = {
  open: false,
  replacing: false,
  search: '',
  replacement: '',
  caseSensitive: false,
  regexp: false,
  wholeWord: false,
}

/**
 * Hold one search across every document the page draws.
 *
 * The bar outlives the surfaces it drives: `attach` points it at whichever
 * document is on screen now, and the query, the options and the open state stay
 * put across the switch. Nothing here belongs to a file except `origin`, which
 * is where the search resumes from inside the document just attached.
 *
 * @returns the fields, the counts, and the commands.
 */
export function useFind(): FindApi {
  const [fields, setFields] = useState<FindFields>(CLOSED)
  // Bumped when the document or the selection moved under an open bar, and when
  // the bar is pointed at another document, so the count below is recomputed
  // without it having to know why.
  const [epoch, setEpoch] = useState(0)
  const searchField = useRef<HTMLInputElement>(null)
  const fieldsRef = useRef(fields)
  fieldsRef.current = fields
  const viewRef = useRef<EditorView | null>(null)
  const panelOpen = useRef(false)
  // Where the reader was when the query started. VS Code keeps searching from
  // there while the query is typed; jumping from the current match instead makes
  // every keystroke walk the document to the end of the file (`value7` landing on
  // `value70`).
  const origin = useRef(0)
  // Whether the query is being typed for the first time since the bar opened,
  // which is the one moment the caret should jump to the first match. Later
  // keystrokes keep the caret where it is: moving it on every character would
  // drag the reader's eye down the file while they type.
  const seeding = useRef(true)
  /**
   * Counts the requests to put the focus in the field.
   *
   * A counter rather than a flag on `open`, because the bar can be open already
   * when ⌘F is pressed again — the reader clicked into the code and wants the
   * field back — and a boolean that does not change would not re-run the effect.
   */
  const [focusTick, setFocusTick] = useState(0)

  const apply = useCallback((): void => {
    const editor = viewRef.current
    if (editor === null) return
    const current = fieldsRef.current
    if (!current.open) {
      if (panelOpen.current) {
        closeSearchPanel(editor)
        panelOpen.current = false
      }
      return
    }
    // The panel has to exist for CM to draw match highlights, and closing it is
    // the only way to take them away again.
    if (!panelOpen.current) {
      openSearchPanel(editor)
      panelOpen.current = true
    }
    editor.dispatch({ effects: setSearchQuery.of(queryOf(current)) })
  }, [])

  /**
   * Put the caret on a match while the query is typed.
   *
   * This is deliberately not part of {@link apply}: a replace has to act on the
   * match the reader is looking at, and moving the selection first would make
   * "replace this one" a "jump somewhere else and replace that".
   */
  const seed = useCallback((): void => {
    const editor = viewRef.current
    if (editor === null) return
    const current = fieldsRef.current
    const query = queryOf(current)
    if (!query.valid) return
    const selection = editor.state.selection.main
    const nearest = firstFrom(query, editor.state, seeding.current ? origin.current : selection.from)
    if (nearest === null) return
    if (nearest.from === selection.from && nearest.to === selection.to) return
    editor.dispatch({
      selection: { anchor: nearest.from, head: nearest.to },
      effects: EditorView.scrollIntoView(nearest.from, { y: 'center' }),
    })
  }, [])

  // The query is pushed on every field, the caret only when the thing being
  // searched for changed. Typing a replacement must not move the document.
  const query = useMemo(() => queryOf(fields), [fields])
  useEffect(() => {
    apply()
  }, [apply, fields])
  useEffect(() => {
    seed()
  }, [seed, fields.open, fields.search, fields.caseSensitive, fields.regexp, fields.wholeWord])

  // Focusing when the bar opens is what makes ⌘F reach the field rather than the
  // document behind it. It is deliberately not tied to the attached document: a
  // reader who opens a second file with a search still running is browsing, and
  // pulling the focus into the field would take the arrow keys away from the
  // tree they are walking.
  useEffect(() => {
    if (!fields.open) return
    const input = searchField.current
    if (input === null) return
    input.focus()
    input.select()
  }, [fields.open, focusTick])

  // The count reads that same memo rather than the editor's state: `apply`
  // dispatches `setSearchQuery` in an effect, so on the render after a keystroke
  // the state still holds the previous query and a count read from it would lag
  // one keystroke behind the highlights.
  const stats = useMemo(() => {
    const editor = viewRef.current
    if (!fields.open || fields.search === '' || editor === null) return null
    return scan(editor, query)
  }, [fields.open, fields.search, query, epoch])

  const invalid = useMemo(
    () => fields.regexp && fields.search !== '' && !isValidRegExp(fields.search),
    [fields.regexp, fields.search],
  )

  const show = useCallback((replace = false): void => {
    const editor = viewRef.current
    if (editor !== null) origin.current = editor.state.selection.main.from
    seeding.current = true
    setFocusTick((value) => value + 1)
    setFields((previous) => {
      let seed = previous.search
      if (editor !== null) {
        const selection = editor.state.selection.main
        if (!selection.empty) {
          const text = editor.state.sliceDoc(selection.from, selection.to)
          if (text.length <= 100 && !text.includes('\n')) seed = text
        }
      }
      return { ...previous, open: true, replacing: replace || previous.replacing, search: seed }
    })
  }, [])

  const close = useCallback((): void => {
    setFields((previous) => (previous.open ? { ...previous, open: false } : previous))
    viewRef.current?.focus()
  }, [])

  const reset = useCallback((): void => {
    setFields((previous) => (previous === CLOSED ? previous : CLOSED))
  }, [])

  const update = useCallback((patch: Partial<Omit<FindFields, 'open'>>): void => {
    // The origin is the selection the reader had before the query began, so it is
    // re-read only when the query goes from empty to something: a reader who
    // clears the field and types again is asking from where they stand now.
    const editor = viewRef.current
    if (editor !== null && (patch.search ?? '').length > 0 && fieldsRef.current.search === '') {
      origin.current = editor.state.selection.main.from
      seeding.current = true
    } else {
      seeding.current = false
    }
    setFields((previous) => ({ ...previous, ...patch }))
  }, [])

  /**
   * Point the bar at the document a surface just mounted.
   *
   * A new document is a new origin and a fresh seed: the caret has not been
   * anywhere in it yet, so the search resumes at its top rather than at an
   * offset that belonged to the file the reader left. The panel that draws the
   * highlights is per-editor, so the new view starts with it closed.
   *
   * The query is pushed here rather than left to the effect that watches
   * `fields`: those dependencies have not changed, so that effect would not run
   * at all, and the new file would sit unhighlighted until the reader typed.
   * The caret is placed by the same call, so the file opens on its first match
   * rather than at the line the previous file was left at.
   *
   * The epoch is what re-renders the bar: {@link attach} is not state the page
   * can watch, so without it the count on screen would still be the previous
   * document's.
   */
  const attach = useCallback(
    (next: EditorView): void => {
      viewRef.current = next
      panelOpen.current = false
      origin.current = 0
      seeding.current = true
      apply()
      seed()
      setEpoch((value) => value + 1)
    },
    [apply, seed],
  )

  const detach = useCallback((leaving: EditorView): void => {
    // A surface unmounts after the replacement has already attached, so this
    // only lets go when the view going away is the one the bar holds.
    if (viewRef.current !== leaving) return
    viewRef.current = null
    panelOpen.current = false
    setEpoch((value) => value + 1)
  }, [])

  const noteUpdate = useCallback((update: ViewUpdate): void => {
    if (!fieldsRef.current.open) return
    if (!update.docChanged && !update.selectionSet) return
    setEpoch((value) => value + 1)
  }, [])

  const run = useCallback(
    (command: (editor: EditorView) => boolean, fresh = false): void => {
      const editor = viewRef.current
      if (editor === null) return
      // A replace issued from a key press can outrun the effect that pushes the
      // replacement into the query, so the query is re-applied first.
      if (fresh) apply()
      command(editor)
    },
    [apply],
  )

  const next = useCallback((): void => run(findNext), [run])
  const previous = useCallback((): void => run(findPrevious), [run])
  // Whether this document accepts the change is the document's answer, not the
  // page's: the bar rides across a preview and an editor, and a frozen surface
  // refuses every write. `replaceNext`/`replaceAll` already return silently on a
  // read-only state, so no check stands in front of them here.
  const replaceOne = useCallback((): void => run(replaceNext, true), [run])
  const replaceEverything = useCallback((): void => run(replaceAll, true), [run])

  return {
    fields,
    stats,
    invalid,
    searchField,
    show,
    close,
    reset,
    update,
    attach,
    detach,
    noteUpdate,
    next,
    previous,
    replaceOne,
    replaceEverything,
  }
}

/** What {@link FindBar} draws. */
interface FindBarProps {
  readonly api: FindApi
  /**
   * Whether the document on screen accepts changes.
   *
   * A prop rather than a fact read off the attached view: the view is created in
   * an effect, so on the first frame after a file switch there is none yet, and a
   * bar that learned the answer from it would draw the replace row a frame late —
   * a visible collapse and re-expansion of the widget on every file switch. The
   * page knows the answer synchronously, because it is the page that chose which
   * surface to draw.
   */
  readonly canReplace: boolean
  readonly t: Translate
}

/**
 * Draw the bar.
 *
 * @param props - the controller, whether replace applies, and the copy.
 * @returns the floating widget.
 */
export function FindBar({ api, canReplace, t }: FindBarProps): ReactElement {
  const { fields } = api

  // One template for every state, `0 / 0` included. A separate "No results"
  // sentence was both wider than any count and — because the field beside it is
  // the flex item that absorbs the remainder — a resize of the field each time
  // the bar crossed between the two. An empty query prints the same thing, so
  // the slot never collapses to nothing. `hint` carries only the reason a reader
  // cannot see in the numbers.
  const status = ((): { text: string; empty: boolean; hint: string | undefined } => {
    const stats = api.stats
    if (fields.search === '' || api.invalid || stats === null || stats.total === 0) {
      return {
        text: t('find.results', { index: 0, total: 0 }),
        empty: true,
        hint: api.invalid ? t('find.invalid') : undefined,
      }
    }
    return {
      text: t('find.results', {
        index: stats.index === 0 ? 1 : stats.index,
        total: stats.capped ? `${stats.total}+` : String(stats.total),
      }),
      empty: false,
      hint: undefined,
    }
  })()
  const idle = status.empty

  // The bar owns two keys wherever the focus sits inside it, which is why this
  // is on the container rather than on the fields: Escape has to close the
  // widget while the reader is on one of its buttons, and ⌘F typed mid-query
  // must reach this field instead of the page's own find.
  const barKeys = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Escape') {
      event.preventDefault()
      api.close()
      return
    }
    if (event.key !== 'f' && event.key !== 'F') return
    if (!event.metaKey && !event.ctrlKey) return
    event.preventDefault()
    api.searchField.current?.focus()
    api.searchField.current?.select()
  }

  const keydown = (event: ReactKeyboardEvent<HTMLInputElement>, replace: boolean): void => {
    // F3 / ⌘G keep working while the caret is in either field: the reader who
    // typed a query and wants the next hit presses the same key as in VS Code,
    // and the editor behind the widget never sees it because the input has focus.
    // `toLowerCase` because macOS reports Shift+g as `G`: a literal `'g'` would
    // leave ⇧⌘G, the "previous match" key this bar advertises, doing nothing.
    if (event.key === 'F3' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'g')) {
      event.preventDefault()
      if (event.shiftKey) api.previous()
      else api.next()
      return
    }
    if (event.key !== 'Enter') return
    event.preventDefault()
    const modified = event.metaKey || event.ctrlKey
    if (!replace) {
      if (event.shiftKey) api.previous()
      else api.next()
      return
    }
    if (modified) api.replaceEverything()
    else api.replaceOne()
  }

  return (
    <div
      className="dsh-cf-find"
      role="search"
      aria-label={t('find.label')}
      data-can-replace={canReplace ? undefined : 'off'}
      onKeyDown={barKeys}
    >
      <div className="dsh-cf-find-row">
        {canReplace ? (
          <Tip label={t('find.toggleReplace')}>
            <button
              type="button"
              className="dsh-cf-find-reveal"
              aria-expanded={fields.replacing}
              aria-label={t('find.toggleReplace')}
              onClick={() => api.update({ replacing: !fields.replacing })}
            >
              {fields.replacing ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
            </button>
          </Tip>
        ) : null}
        <div className="dsh-cf-find-frame">
          <input
            ref={api.searchField}
            className="dsh-cf-find-input"
            value={fields.search}
            placeholder={t('find.placeholder')}
            aria-label={t('find.placeholder')}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            onChange={(event) => api.update({ search: event.target.value })}
            onKeyDown={(event) => keydown(event, false)}
          />
          <div className="dsh-cf-find-options">
            <Tip label={t('find.matchCase')}>
              <button
                type="button"
                className="dsh-cf-find-option"
                aria-pressed={fields.caseSensitive}
                aria-label={t('find.matchCase')}
                onClick={() => api.update({ caseSensitive: !fields.caseSensitive })}
              >
                Aa
              </button>
            </Tip>
            <Tip label={t('find.wholeWord')}>
              <button
                type="button"
                className="dsh-cf-find-option"
                data-word=""
                aria-pressed={fields.wholeWord}
                aria-label={t('find.wholeWord')}
                onClick={() => api.update({ wholeWord: !fields.wholeWord })}
              >
                ab
              </button>
            </Tip>
            <Tip label={t('find.regexp')}>
              <button
                type="button"
                className="dsh-cf-find-option"
                aria-pressed={fields.regexp}
                aria-label={t('find.regexp')}
                onClick={() => api.update({ regexp: !fields.regexp })}
              >
                .*
              </button>
            </Tip>
          </div>
        </div>
        <span
          className="dsh-cf-find-status"
          data-empty={status.empty ? '' : undefined}
          data-invalid={api.invalid ? '' : undefined}
          role="status"
          aria-live="polite"
          title={status.hint}
        >
          {status.text}
        </span>
        {/* The bubble hangs off the span, not the button: a disabled button
            takes no pointer events, so a native `title` on it never shows —
            which is exactly the state these controls spend most of their time
            in, since `0 / 0` disables both. */}
        <Tip label={t('find.previous')}>
          <button
            type="button"
            className="dsh-cf-icon-btn"
            aria-label={t('find.previous')}
            disabled={idle}
            onClick={api.previous}
          >
            <IconArrowUp size={14} />
          </button>
        </Tip>
        <Tip label={t('find.next')}>
          <button
            type="button"
            className="dsh-cf-icon-btn"
            aria-label={t('find.next')}
            disabled={idle}
            onClick={api.next}
          >
            <IconArrowDown size={14} />
          </button>
        </Tip>
        <Tip label={t('find.close')}>
          <button
            type="button"
            className="dsh-cf-icon-btn"
            aria-label={t('find.close')}
            onClick={api.close}
          >
            <IconX size={14} />
          </button>
        </Tip>
      </div>
      {canReplace && fields.replacing ? (
        <div className="dsh-cf-find-row dsh-cf-find-row-replace">
          <div className="dsh-cf-find-frame dsh-cf-find-frame-replace">
            <input
              className="dsh-cf-find-input"
              value={fields.replacement}
              placeholder={t('find.replacePlaceholder')}
              aria-label={t('find.replacePlaceholder')}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              onChange={(event) => api.update({ replacement: event.target.value })}
              onKeyDown={(event) => keydown(event, true)}
            />
          </div>
          <div className="dsh-cf-find-replace-actions">
            <Tip label={t('find.replace')}>
              <button
                type="button"
                className="dsh-cf-icon-btn"
                aria-label={t('find.replace')}
                disabled={idle}
                onClick={api.replaceOne}
              >
                <IconCheck size={14} />
              </button>
            </Tip>
            <Tip label={t('find.replaceAll')}>
              <button
                type="button"
                className="dsh-cf-icon-btn"
                aria-label={t('find.replaceAll')}
                disabled={idle}
                onClick={api.replaceEverything}
              >
                <IconCheckCheck size={14} />
              </button>
            </Tip>
          </div>
        </div>
      ) : null}
    </div>
  )
}
