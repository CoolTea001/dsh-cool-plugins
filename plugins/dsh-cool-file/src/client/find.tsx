/**
 * The in-editor find/replace bar, drawn like VS Code's widget.
 *
 * The matching is CodeMirror's: this module keeps the query in React state,
 * pushes it into the editor with `setSearchQuery`, and calls the library's
 * commands for next/previous/replace. None of the matching, wrapping or `$1`
 * substitution is re-implemented here.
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
  update(patch: Partial<Omit<FindFields, 'open'>>): void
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

/**
 * Keep one editor's find state and hand the bar what it reads.
 *
 * @param view - the editor the bar drives.
 * @param canReplace - whether the surface accepts document changes.
 * @returns the fields, the counts, and the commands.
 */
export function useFind(view: RefObject<EditorView | null>, canReplace: boolean): FindApi {
  const [fields, setFields] = useState<FindFields>({
    open: false,
    replacing: false,
    search: '',
    replacement: '',
    caseSensitive: false,
    regexp: false,
    wholeWord: false,
  })
  // Bumped when the document or the selection moved under an open bar, so the
  // count below is recomputed without the bar having to know why.
  const [epoch, setEpoch] = useState(0)
  const searchField = useRef<HTMLInputElement>(null)
  const fieldsRef = useRef(fields)
  fieldsRef.current = fields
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

  const apply = useCallback((): void => {
    const editor = view.current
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
  }, [view])

  /**
   * Put the caret on a match while the query is typed.
   *
   * This is deliberately not part of {@link apply}: a replace has to act on the
   * match the reader is looking at, and moving the selection first would make
   * "replace this one" a "jump somewhere else and replace that".
   */
  const seed = useCallback((): void => {
    const editor = view.current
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
  }, [view])

  // The query is pushed on every field, the caret only when the thing being
  // searched for changed. Typing a replacement must not move the document.
  const query = useMemo(() => queryOf(fields), [fields])
  useEffect(() => {
    apply()
  }, [apply, fields])
  useEffect(() => {
    seed()
  }, [seed, fields.open, fields.search, fields.caseSensitive, fields.regexp, fields.wholeWord])

  // Focusing every time the bar opens is what makes ⌘F reach the field rather
  // than the document behind it.
  useEffect(() => {
    if (!fields.open) return
    const input = searchField.current
    if (input === null) return
    input.focus()
    input.select()
  }, [fields.open])

  // The count reads that same memo rather than the editor's state: `apply`
  // dispatches `setSearchQuery` in an effect, so on the render after a keystroke
  // the state still holds the previous query and a count read from it would lag
  // one keystroke behind the highlights.
  const stats = useMemo(() => {
    const editor = view.current
    if (!fields.open || fields.search === '' || editor === null) return null
    return scan(editor, query)
  }, [fields.open, fields.search, query, epoch, view])

  const invalid = useMemo(
    () => fields.regexp && fields.search !== '' && !isValidRegExp(fields.search),
    [fields.regexp, fields.search],
  )

  const show = useCallback((replace = false): void => {
    const editor = view.current
    if (editor !== null) origin.current = editor.state.selection.main.from
    seeding.current = true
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
  }, [view])

  const close = useCallback((): void => {
    setFields((previous) => (previous.open ? { ...previous, open: false } : previous))
    view.current?.focus()
  }, [view])

  const update = useCallback((patch: Partial<Omit<FindFields, 'open'>>): void => {
    // The origin is the selection the reader had before the query began, so it is
    // re-read only when the query goes from empty to something: a reader who
    // clears the field and types again is asking from where they stand now.
    const editor = view.current
    if (editor !== null && (patch.search ?? '').length > 0 && fieldsRef.current.search === '') {
      origin.current = editor.state.selection.main.from
      seeding.current = true
    } else {
      seeding.current = false
    }
    setFields((previous) => ({ ...previous, ...patch }))
  }, [view])

  const noteUpdate = useCallback((update: ViewUpdate): void => {
    if (!fieldsRef.current.open) return
    if (!update.docChanged && !update.selectionSet) return
    setEpoch((value) => value + 1)
  }, [])

  const run = useCallback(
    (command: (editor: EditorView) => boolean, fresh = false): void => {
      const editor = view.current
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
  const replaceOne = useCallback((): void => {
    if (canReplace) run(replaceNext, true)
  }, [canReplace, run])
  const replaceEverything = useCallback((): void => {
    if (canReplace) run(replaceAll, true)
  }, [canReplace, run])

  return {
    fields,
    stats,
    invalid,
    searchField,
    show,
    close,
    update,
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
    if (event.key === 'F3' || ((event.metaKey || event.ctrlKey) && event.key === 'g')) {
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
