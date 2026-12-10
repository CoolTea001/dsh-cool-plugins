/**
 * The notes page: every passage the reader has marked or written down, across
 * every book on the shelf.
 *
 * It is a view of the Reader panel rather than a panel of its own, because it is
 * reached from the shelf and returns to it. A second sidebar row would put two
 * entries for one plugin beside each other, and the page it opened would have to
 * rebuild the same library read.
 *
 * Filtering happens here rather than on the Host. A personal library's notes are
 * a few hundred rows at most, the page already holds them all after one request,
 * and a filter that never waits on a round trip is what makes switching between
 * "thoughts" and "all books" feel like a view rather than a query.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { IconArrowLeft, IconArrowRight, IconChevronDown, IconSearch } from '@dsh-cool/icons'
import { Button, Input, Menu, PanelShadow, Pill, Tag } from '@dsh-cool/ui'

import { fetchNotes, removeNote, type NoteKind, type NoteView } from './api.js'
import type { MessageKey, Translate } from './locales.js'

/** Props the Reader page hands the notes view. */
export interface NotesViewProps {
  t: Translate
  onBack: () => void
  /** Open the note's passage in its book. */
  onLocate: (note: NoteView) => void
}

/** The kind filter's value: one kind, or every kind. */
type KindFilter = NoteKind | 'all'

/**
 * The four pills, in drawing order.
 *
 * The order is the reading one, not the data's: "all" first, then the three
 * marks, so the row itself explains what the page contains and the first pill is
 * the way back to everything.
 */
const KINDS: readonly { value: KindFilter; label: MessageKey }[] = [
  { value: 'all', label: 'notes.kind.all' },
  { value: 'underline', label: 'note.kind.underline' },
  { value: 'wavy', label: 'note.kind.wavy' },
  { value: 'highlight', label: 'note.kind.highlight' },
]

/**
 * How far the list dissolves at an edge it continues past, in CSS pixels.
 *
 * A row's top padding plus its head line: deep enough that the card leaving the
 * fold dissolves from its title down instead of being sliced, and shallow enough
 * that a note in the middle of the pane is never hazy.
 */
const NOTES_SHADE_SIZE = 28

/** What the page is showing. */
interface NotesState {
  loading: boolean
  error: string | null
  notes: NoteView[]
}

/**
 * Render the notes page.
 *
 * @param props - the translate seat and the two commands.
 */
export function NotesView({ t, onBack, onLocate }: NotesViewProps): ReactElement {
  const [state, setState] = useState<NotesState>({ loading: true, error: null, notes: [] })
  const [kind, setKind] = useState<KindFilter>('all')
  const [query, setQuery] = useState('')
  const [bookId, setBookId] = useState<string>('all')
  const [bookMenuOpen, setBookMenuOpen] = useState(false)
  /** The note waiting on a confirmation, held by id so the list can stay live. */
  const [confirming, setConfirming] = useState<string | null>(null)

  const refresh = useCallback(async (): Promise<void> => {
    const answer = await fetchNotes()
    if (answer.ok === true) setState({ loading: false, error: null, notes: answer.notes })
    else setState({ loading: false, error: answer.error, notes: [] })
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  /**
   * The books these notes belong to, in the order the notes name them.
   *
   * Derived from the notes rather than from the shelf: a filter that offers a
   * book with no notes in it is a row that can only come back empty.
   */
  const books = useMemo(() => {
    const seen = new Map<string, string>()
    for (const note of state.notes) {
      if (!seen.has(note.bookId)) seen.set(note.bookId, note.bookTitle)
    }
    return [...seen.entries()].map(([id, title]) => ({ id, title }))
  }, [state.notes])

  const needle = query.trim().toLowerCase()

  /**
   * The notes the two menu filters admit, before the kind filter.
   *
   * The pills count this set rather than the whole library, so a count always
   * answers "how many would I see if I picked this" — a pill that reads 3 while
   * the current book holds none is a filter whose result is an empty page.
   */
  const scoped = useMemo(
    () => state.notes.filter((note) => (bookId === 'all' || note.bookId === bookId)
      // A note is found by what it quotes as well as by what the reader wrote:
      // half the page's use is "where was that sentence about the wind".
      && (needle === ''
        || note.anchor.quote.toLowerCase().includes(needle)
        || note.text.toLowerCase().includes(needle))),
    [bookId, needle, state.notes],
  )

  const counts = useMemo(() => {
    const total = { all: scoped.length, underline: 0, wavy: 0, highlight: 0 }
    for (const note of scoped) total[note.kind] += 1
    return total
  }, [scoped])

  const shown = useMemo(
    () => (kind === 'all' ? scoped : scoped.filter((note) => note.kind === kind)),
    [kind, scoped],
  )

  // A filtered book that no longer has notes in it — its last one was deleted
  // while this page was open — would leave the select pointing at nothing. The
  // filter falls back to every book rather than showing an empty page whose
  // cause is a menu the reader is not looking at.
  useEffect(() => {
    if (bookId !== 'all' && !books.some((book) => book.id === bookId)) setBookId('all')
  }, [bookId, books])

  const drop = useCallback(async (note: NoteView): Promise<void> => {
    const answer = await removeNote(note.bookId, note.id)
    setConfirming(null)
    if (answer.ok !== true) {
      // The list is the truth here as well: a note the Host no longer has is
      // dropped from the page whether or not the delete was the one that did it.
      await refresh()
      return
    }
    setState((current) => ({ ...current, notes: current.notes.filter((entry) => entry.id !== note.id) }))
  }, [refresh])

  const currentBook = books.find((book) => book.id === bookId)

  return (
    <>
      {/* The notes header ends in a list rather than in the shelf's toolbar, so
          it carries the tighter variant: the shelf's 18px bottom padding left a
          gap under the filter pills twice the 10px one above them. */}
      <header className={state.notes.length === 0 ? 'dsh-cr-header' : 'dsh-cr-header dsh-cr-header-notes'}>
        <div className="dsh-cr-column">
          <div className="dsh-cr-notes-head">
            <Button variant="outline" icon={<IconArrowLeft size={14} />} onClick={onBack}>
              {t('notes.back')}
            </Button>
          </div>
          <h1 className="dsh-cr-page-title">{t('notes.title')}</h1>
          <p className="dsh-cr-page-sub">{t('notes.description')}</p>

          {/* With no notes at all, the row of filters has nothing to filter and
              each pill reads "0": four zeros over an empty page say "you have
              nothing" four more times. The empty state below already says it
              once, with the instruction that fixes it. */}
          {state.notes.length === 0 ? null : (
            <>
              <div className="dsh-cr-toolbar">
                <div className="dsh-cr-search">
                  <Input
                    className="dsh-cr-search-field"
                    type="search"
                    value={query}
                    placeholder={t('notes.search')}
                    aria-label={t('notes.search')}
                    icon={<IconSearch size={14} />}
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape' && query !== '') {
                        event.preventDefault()
                        setQuery('')
                      }
                    }}
                  />
                </div>
                <Menu
                  open={bookMenuOpen}
                  className="dsh-cr-notes-book-wrap"
                  anchor={(
                    <Button
                      variant="outline"
                      className="dsh-cr-notes-book"
                      aria-haspopup="menu"
                      aria-expanded={bookMenuOpen}
                      onClick={() => setBookMenuOpen((open) => !open)}
                    >
                      {/* The title is cut, not wrapped: a long one would
                          otherwise grow the trigger by its own length and
                          squeeze the field beside it. The menu rows carry the
                          whole of it. */}
                      <span className="dsh-cr-notes-book-title">
                        {currentBook === undefined ? t('notes.book.all') : currentBook.title}
                      </span>
                      <IconChevronDown size={14} />
                    </Button>
                  )}
                  // The chosen book is also marked inside the list: the trigger
                  // can be a truncated title, and the row with the check is the
                  // one that says which of several similarly named books is
                  // being read.
                  items={[
                    { id: 'all', label: t('notes.book.all') },
                    ...books.map((book) => ({ id: book.id, label: book.title })),
                  ]}
                  selectedId={bookId}
                  onSelect={(id) => {
                    setBookMenuOpen(false)
                    setBookId(id)
                  }}
                  onClose={() => setBookMenuOpen(false)}
                  align="end"
                  side="bottom"
                />
              </div>

              {/* One pill per mark, each carrying its own count. The counts were
                  a line under the list first; beside the filter that acts on
                  them they answer "how much of each" before the reader scrolls,
                  and the row is the same height as the field and the book
                  filter above it. */}
              <div className="dsh-cr-notes-kinds" role="group" aria-label={t('notes.filter.kind')}>
                {KINDS.map((entry) => (
                  <Pill
                    key={entry.value}
                    active={kind === entry.value}
                    aria-pressed={kind === entry.value}
                    onClick={() => setKind(entry.value)}
                  >
                    {t(entry.label)}
                    <span className="dsh-cr-notes-kind-count">{counts[entry.value]}</span>
                  </Pill>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {state.loading ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{t('notes.loading')}</div>
        </div>
      ) : state.error !== null ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{state.error}</div>
        </div>
      ) : state.notes.length === 0 ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-title">{t('notes.empty.title')}</div>
          <div className="dsh-cr-empty-body">{t('notes.empty.body')}</div>
        </div>
      ) : shown.length === 0 ? (
        // A filtered page with no rows is almost always a search that missed or
        // a book that was picked and forgotten. The way out is one button that
        // resets every filter at once, rather than a sentence telling the reader
        // which of three controls is the one hiding their notes.
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{t('notes.empty.filtered')}</div>
          <Button
            variant="outline"
            onClick={() => {
              setQuery('')
              setKind('all')
              setBookId('all')
            }}
          >
            {t('notes.clear')}
          </Button>
        </div>
      ) : (
        <PanelShadow
          className="dsh-cr-notes-scroll"
          axis="y"
          direction="y"
          shadeSize={NOTES_SHADE_SIZE}
        >
          <div className="dsh-cr-column">
            <ul className="dsh-cr-notes-list">
              {shown.map((note) => (
                <NoteRow
                  key={note.id}
                  t={t}
                  note={note}
                  confirming={confirming === note.id}
                  onLocate={() => onLocate(note)}
                  onAskRemove={() => setConfirming(note.id)}
                  onCancelRemove={() => setConfirming(null)}
                  onConfirmRemove={() => void drop(note)}
                />
              ))}
            </ul>
          </div>
        </PanelShadow>
      )}
    </>
  )
}

/**
 * One note in the list.
 *
 * The row reads top to bottom in the order a note is used: what was quoted,
 * what was written about it, and then — in one quiet line at the foot — which
 * mark it is, when it was made, where it lives, and the two things that can be
 * done with it. The passage comes first because it is the anchor; an earlier
 * layout put the metadata above it and every row began with three facts that
 * only matter once you have decided to keep reading.
 *
 * @param props - the note, its confirm state, and the three actions.
 */
function NoteRow(props: {
  t: Translate
  note: NoteView
  confirming: boolean
  onLocate: () => void
  onAskRemove: () => void
  onCancelRemove: () => void
  onConfirmRemove: () => void
}): ReactElement {
  const { t, note, confirming, onLocate, onAskRemove, onCancelRemove, onConfirmRemove } = props
  const chapter = note.chapterTitle === ''
    ? t('notes.chapter').replace('{index}', String(note.anchor.chapterIndex + 1))
    : note.chapterTitle

  const [open, setOpen] = useState(false)
  const text = useRef<HTMLParagraphElement | null>(null)
  const more = useRef<HTMLButtonElement | null>(null)
  /** Whether the thought is taller than its two-line clamp. */
  const [clipped, setClipped] = useState(false)
  /**
   * The width the clamped paragraph must keep clear for the control.
   *
   * Measured from the button itself rather than fixed in the stylesheet: the
   * label is "点击展开" in one locale and "Show more" in the other, and a reserve
   * wide enough for the English leaves a third of a Chinese line empty.
   */
  const [reserve, setReserve] = useState(0)

  // Measured rather than guessed from the character count: the clamp is two
  // *rendered* lines, and how many characters that is depends on the pane's
  // width, the font and the script.
  //
  // The clamp has to be lifted to measure at all. On a `-webkit-box` with
  // `-webkit-line-clamp`, Chrome reports the clamped height from
  // `scrollHeight` as well — measured in the harness, where a four-line thought
  // reported 46px for both — so comparing the two says "fits" for every
  // paragraph. The element is unclamped for the read and put back in the same
  // task, so nothing is ever painted in the unclamped state.
  useEffect(() => {
    const element = text.current
    if (element === null || open) return
    const measure = (): void => {
      const clamped = element.getBoundingClientRect().height
      element.style.display = 'block'
      element.style.webkitLineClamp = 'unset'
      const full = element.getBoundingClientRect().height
      element.style.display = ''
      element.style.webkitLineClamp = ''
      setClipped(full - clamped > 1)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [note.text, open])

  // The control's own width plus its left margin, so the pinned button covers
  // only the padding it is given and no glyph ends up underneath it. Re-read on
  // every commit that can change the label: opening swaps "点击展开" for "收起",
  // and the two are not the same width.
  useEffect(() => {
    const element = more.current
    if (element === null) return
    const width = element.getBoundingClientRect().width
    if (width > 0) setReserve(Math.ceil(width + 8))
  }, [clipped, open, note.text])

  return (
    <li className="dsh-cr-note-row" data-kind={note.kind}>
      {/* The passage as the reader saw it, on two lines: a note is looked for by
          its words, and a full quotation would push the thought it belongs to
          off the screen. `title` still carries the whole of it. */}
      <blockquote className="dsh-cr-note-row-quote" title={note.anchor.quote}>{note.anchor.quote}</blockquote>

      {note.text === '' ? null : (
        <div className="dsh-cr-note-text">
          <p
            ref={text}
            className="dsh-cr-note-row-body"
            data-open={open ? '' : undefined}
            data-clipped={clipped && !open ? '' : undefined}
            style={clipped && !open ? { '--dsh-cr-more-reserve': `${reserve}px` } as React.CSSProperties : undefined}
            // The whole thought is already in the DOM; expanding is a style
            // change, not a second render, so the toggle cannot lose the caret
            // position or re-clamp on the way back.
            title={open ? undefined : note.text}
          >
            {note.text}
            {/* The control rides inside the paragraph as its last inline box
                when open, so the text flows around it. When clamped it cannot
                do that: a float there is pushed to the next line — which the
                clamp then hides, taking the control with it — so it is pulled
                out of the flow and pinned to the end of the second line by the
                rules, with the paragraph reserving room for it. */}
            {clipped ? (
              <button
                ref={more}
                type="button"
                className="dsh-cr-note-more"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? t('notes.less') : t('notes.more')}
              </button>
            ) : null}
          </p>
        </div>
      )}

      <div className="dsh-cr-note-row-foot">
        <div className="dsh-cr-note-row-meta">
          <Tag tone={toneOf(note.kind)}>{kindLabel(t, note.kind)}</Tag>
          <time className="dsh-cr-note-row-time" dateTime={note.createdAt}>{formatDay(note.createdAt)}</time>
          <span className="dsh-cr-note-row-book" title={note.bookTitle}>
            {t('notes.bookRef').replace('{title}', note.bookTitle)}
          </span>
          <span className="dsh-cr-note-row-sep" aria-hidden="true">·</span>
          <span className="dsh-cr-note-row-chapter" title={chapter}>{chapter}</span>
        </div>
        {/* The actions are one group, and the group wraps as a whole: left as
            loose children of the foot they were given whatever width was left
            and each button's label broke onto two lines in a narrow pane. */}
        <div className="dsh-cr-note-row-actions">
          {confirming ? (
            <>
              <span className="dsh-cr-note-row-ask">{t('notes.delete')}?</span>
              <Button variant="outline" size="sm" onClick={onCancelRemove}>{t('note.cancel')}</Button>
              <Button variant="primary" size="sm" onClick={onConfirmRemove}>{t('note.remove')}</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={onLocate}>
                {t('notes.locate')}
                <IconArrowRight size={13} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="dsh-cr-note-row-delete"
                onClick={onAskRemove}
              >
                {t('notes.delete')}
              </Button>
            </>
          )}
        </div>
      </div>
    </li>
  )
}

/**
 * One note's kind, in the active language.
 *
 * @param t - the translate seat.
 * @param kind - the note's kind.
 */
function kindLabel(t: Translate, kind: NoteKind): string {
  if (kind === 'underline') return t('note.kind.underline')
  if (kind === 'wavy') return t('note.kind.wavy')
  return t('note.kind.highlight')
}

/**
 * Which capsule tone a mark draws.
 *
 * The capsule names which of the three marks the row is; the marks are the same
 * family, so the tones only differ enough to keep two rows apart in a list.
 *
 * @param kind - the note's kind.
 */
function toneOf(kind: NoteKind): 'outline' | 'neutral' | 'info' {
  if (kind === 'underline') return 'outline'
  if (kind === 'wavy') return 'neutral'
  return 'info'
}

/**
 * The day a note was written, in the reader's own time zone.
 *
 * @param iso - the stored instant.
 */
function formatDay(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
