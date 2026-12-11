/**
 * The Reader panel.
 *
 * The page is the whole of the main area and has two states: the library grid,
 * and one book's reading view. They are states of one panel rather than two, so
 * opening a book is a move inside the page and going back returns to the grid
 * exactly as it was left.
 *
 * It is a global panel reached from the sidebar, not a conversation tab: a book
 * belongs to no session, and the library is the same wherever the reader is
 * working.
 *
 * The page owns no book data of its own. Every value is a plain record fetched
 * from the Host over this package's own same-origin routes (see `api.ts`); the
 * local state is which view is showing, which book is open, which chapter is
 * loaded, the import rows currently on screen, and the reading preferences.
 *
 * Reading preferences — font size and line height — live in `localStorage`
 * rather than on the Host: they are a property of this reader on this machine,
 * not of a book, and a preference that failed to save should not stop a book
 * from opening.
 *
 * The book that is open lives there too, and for a harder reason: this panel is
 * unmounted whenever the reader switches to another page, so `view` is rebuilt
 * from nothing on the way back. Where they were *inside* the book is the Host's
 * record; *which* book it was has to be written down here, or every visit would
 * open on the shelf again.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  deleteBook,
  fetchLibrary,
  importFile,
  openBook,
  type BookSummary,
  type ImportResult,
  type NoteAnchor,
  type NoteView,
  type OutlineEntry,
} from './api.js'
// The suffixes the empty state advertises are the ones the importer accepts,
// read from the contract rather than typed out a second time beside them.
import { FORMAT_OF_SUFFIX, readFraction, statusOf } from '../shared/contract.js'
import { IconDownload, IconEdit, IconMoreHorizontal, IconSearch, IconSettings, IconTrash } from '@dsh-cool/icons'

import { Button, Input, Menu, Pill, Tag, Toast } from '@dsh-cool/ui'

import type { Translate } from './locales.js'
import { readPreferences, writePreferences, type Preferences } from './preferences.js'
import { readOpenBookId, writeOpenBookId } from './resume.js'
import { ReadingView } from './reading.js'
import { BookCover } from './cover.js'
import { BookEditor } from './editor.js'
import { NotesView } from './notes-page.js'
import { ShelfSettings } from './settings.js'
import {
  SHELF_TABS,
  SHELF_TAB_LABEL,
  TAB_EMPTY,
  countByTab,
  orderShelf,
  type ShelfTab,
} from './shelf.js'
import { StatsView } from './stats-page.js'
import { READER_ROOT_CLASS } from './styles.js'

/** Where a reading view was opened from, so going back returns there. */
type Origin = 'library' | 'notes'

/** What the grid is showing when it is not a book. */
type View =
  | { kind: 'library' }
  | { kind: 'notes' }
  | { kind: 'stats' }
  | {
    kind: 'reading'
    book: BookSummary
    outline: OutlineEntry[]
    /** The passage to open on, when the reader arrived from the notes page. */
    focus: NoteAnchor | null
    from: Origin
  }

/**
 * The suffixes the empty state lists, in a fixed order.
 *
 * Iterated off the contract's table so a format added to the importer is
 * advertised without a second edit; the order is written down because a set's
 * would follow insertion order, which is not a reading order.
 */
const FORMAT_SUFFIXES = ['.epub', '.md', '.txt'].filter((suffix) => suffix in FORMAT_OF_SUFFIX)

/** Props the shell hands a root-scoped `main` panel whose registration names this locale. */
interface ReaderViewProps {
  /** The translate seat, bound to this plugin's namespace by the shell. */
  t: Translate
}

/**
 * The Reader panel.
 *
 * @param props - the shell's injected seats.
 */
export function ReaderView({ t }: ReaderViewProps): JSX.Element {
  const [view, setView] = useState<View>({ kind: 'library' })
  const [books, setBooks] = useState<BookSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [libraryError, setLibraryError] = useState<string | null>(null)
  // One line of feedback at a time, shown as a toast. Importing several files
  // used to paint a banner row per file above the shelf, which pushed the shelf
  // down for something the reader already knew they asked for.
  const [notice, setNotice] = useState<{ id: number; text: string; tone: 'success' | undefined } | null>(null)
  const [importing, setImporting] = useState(false)
  const [dropping, setDropping] = useState(false)
  const [preferences, setPreferences] = useState<Preferences>(() => readPreferences())
  const [confirming, setConfirming] = useState<BookSummary | null>(null)
  // The book whose dialog is open, or null. Held as the summary rather than as
  // an id so the dialog opens on the values the card is already drawing, with no
  // second read between the click and the fields.
  const [editing, setEditing] = useState<BookSummary | null>(null)
  // Whether the shelf's own settings dialog is open. It is a shelf concern — the
  // title switch and the library's backup — so it belongs to the page's state,
  // not to the grid's.
  const [settingsOpen, setSettingsOpen] = useState(false)
  // The search and the status tab are view filters, not Host questions: the
  // library is small enough to filter here, and keeping them in the page means
  // a click or a keystroke never waits on a round trip.
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<ShelfTab>('all')
  const inputRef = useRef<HTMLInputElement | null>(null)

  /**
   * The book that was open when the reader last left this page.
   *
   * Read once at mount, into state rather than a ref: the restore below clears
   * the stored id when it fails, so a second read would see its own clear. It is
   * also the decision not to draw the shelf at all — the restore can only know a
   * book after the Host answers, but whether to draw the grid is known here — so
   * without it the page paints every cover for a frame and then replaces them
   * with a chapter, which reads as two navigations for one visit.
   */
  const [rememberedBookId] = useState<string | null>(readOpenBookId)
  const [restoring, setRestoring] = useState(rememberedBookId !== null)

  // Preferences are written whenever they change rather than on unmount, so a
  // closed tab keeps the last choice.
  useEffect(() => {
    writePreferences(preferences)
  }, [preferences])

  const refresh = useCallback(async (): Promise<void> => {
    const answer = await fetchLibrary()
    if (answer.ok === true) {
      setBooks(answer.books)
      setLibraryError(null)
    } else {
      setLibraryError(answer.error)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const runImport = useCallback(
    async (files: File[]): Promise<void> => {
      if (files.length === 0) return
      setImporting(true)
      setNotice(null)
      const collected: ImportResult[] = []
      // One request per file, in order: the Host answers per file, and a file
      // that fails must not stop the ones after it.
      for (const file of files) {
        collected.push(await importFile(file))
      }
      setImporting(false)
      await refresh()
      announce(t, collected, setNotice)
    },
    [refresh],
  )

  /**
   * Show one book, or report why it could not be opened.
   *
   * The failure is announced only when the reader asked for this book. A restore
   * is not a request: a remembered book that is gone by now drops the page back
   * to the shelf, which is the answer they would have chosen anyway.
   *
   * @param bookId - the book to open.
   * @param announceFailure - whether a refusal is worth a toast.
   * @param jump - the passage to land on, and where the reader came from.
   */
  const showBook = useCallback(
    async (
      bookId: string,
      announceFailure: boolean,
      jump?: { focus: NoteAnchor; from: Origin },
    ): Promise<boolean> => {
      const answer = await openBook(bookId)
      if (answer.ok !== true) {
        if (announceFailure) setNotice({ id: Date.now(), text: answer.error, tone: undefined })
        return false
      }
      setView({
        kind: 'reading',
        book: answer.book,
        outline: answer.outline,
        focus: jump?.focus ?? null,
        from: jump?.from ?? 'library',
      })
      // A book opened to show one note is not "the book I am reading": writing
      // its id would reopen it on the next visit, at a passage the reader had
      // only come to look at.
      if (jump === undefined) writeOpenBookId(bookId)
      return true
    },
    [],
  )

  const openBookById = useCallback(
    (book: BookSummary): void => {
      void showBook(book.id, true)
    },
    [showBook],
  )

  /** Open the notes page from the shelf. */
  const openNotes = useCallback((): void => {
    // The notes page is a place the reader navigated to, so a later visit to
    // this panel opens there rather than in a book this page had open.
    writeOpenBookId(null)
    setView({ kind: 'notes' })
  }, [])

  /** Open the statistics page from the shelf, for the same reason. */
  const openStats = useCallback((): void => {
    writeOpenBookId(null)
    setView({ kind: 'stats' })
  }, [])

  /**
   * Follow one note back to the passage it was written on.
   *
   * The book is opened through the same route the shelf uses, so its notes and
   * its progress arrive with it; the passage then decides the chapter and the
   * scroll, which is the one thing the shelf cannot express.
   */
  const locateNote = useCallback(
    (note: NoteView): void => {
      void showBook(note.bookId, true, { focus: note.anchor, from: 'notes' })
    },
    [showBook],
  )

  const removeBookById = useCallback(
    async (book: BookSummary): Promise<void> => {
      const answer = await deleteBook(book.id)
      setConfirming(null)
      if (answer.ok !== true) {
        setNotice({ id: Date.now(), text: answer.error, tone: undefined })
        return
      }
      setBooks((current) => current.filter((entry) => entry.id !== book.id))
      // A reminder to open a book that is no longer on the shelf would be a
      // dead id kept until the next visit fails on it.
      if (readOpenBookId() === book.id) writeOpenBookId(null)
    },
    [],
  )

  // Leaving the reading view is the reader deciding they are done with this
  // book for now, so the shelf is what a later visit returns to. A book opened
  // from the notes page goes back there instead: the reader was reading a list
  // and only stepped aside to see one passage.
  const backToLibrary = useCallback((): void => {
    const cameFrom = view.kind === 'reading' ? view.from : 'library'
    writeOpenBookId(null)
    setView(cameFrom === 'notes' ? { kind: 'notes' } : { kind: 'library' })
    void refresh()
  }, [refresh, view])

  /**
   * Reopen the book that was open when this page was last left.
   *
   * The page is unmounted on every switch to another page, so this runs on the
   * way back, not just on a reload. The guard keeps it to one attempt: a restore
   * that fails — the book was removed elsewhere, or the id belongs to a library
   * this machine no longer has — must not be retried on every re-render.
   *
   * A failure is silent rather than announced. The reader never asked for this
   * book in this visit, so the shelf they land on is a complete answer; a toast
   * explaining a book they did not choose would only be noise. The stored id is
   * dropped so the next visit does not try it again.
   */
  const restoreAttempted = useRef(false)
  useEffect(() => {
    if (restoreAttempted.current) return
    restoreAttempted.current = true
    const remembered = rememberedBookId
    if (remembered === null) {
      setRestoring(false)
      return
    }
    void showBook(remembered, false).then((opened) => {
      if (!opened) writeOpenBookId(null)
      setRestoring(false)
    })
  }, [rememberedBookId, showBook])

  // Dragging a file over the tab is the fastest import path, so the whole page
  // is a drop target while the library is showing — and not while a book is
  // open or the shelf is still being decided, where a drop would land on a page
  // that is not the shelf the reader is looking at.
  const onDragOver = useCallback((event: React.DragEvent): void => {
    if (view.kind !== 'library' || restoring) return
    if (!Array.from(event.dataTransfer.types).includes('Files')) return
    event.preventDefault()
    setDropping(true)
  }, [restoring, view.kind])

  const onDragLeave = useCallback((event: React.DragEvent): void => {
    // A drag over a child element reports a leave on its parent, so the overlay
    // is only cleared when the pointer really left the page.
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setDropping(false)
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent): void => {
      if (view.kind !== 'library' || restoring) return
      event.preventDefault()
      setDropping(false)
      void runImport(Array.from(event.dataTransfer.files))
    },
    [restoring, runImport, view.kind],
  )

  const reading = view.kind === 'reading'

  return (
    <div
      className={READER_ROOT_CLASS}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {reading ? (
        <ReadingView
          t={t}
          book={view.book}
          outline={view.outline}
          preferences={preferences}
          onPreferences={setPreferences}
          onBack={backToLibrary}
          focus={view.focus}
        />
      ) : restoring ? (
        // The same centred line the shelf uses while it first loads: the reader
        // is waiting for a page either way, and drawing the grid here would be
        // the flash this state exists to prevent.
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{t('reader.loading')}</div>
        </div>
      ) : view.kind === 'notes' ? (
        <NotesView
          t={t}
          onBack={() => setView({ kind: 'library' })}
          onLocate={locateNote}
        />
      ) : view.kind === 'stats' ? (
        <StatsView t={t} onBack={() => setView({ kind: 'library' })} />
      ) : (
        <LibraryView
          t={t}
          books={books}
          loading={loading}
          error={libraryError}
          importing={importing}
          query={query}
          hideTitles={preferences.hideTitles}
          tab={tab}
          onQuery={setQuery}
          onTab={setTab}
          onImport={() => inputRef.current?.click()}
          onNotes={openNotes}
          onStats={openStats}
          onSettings={() => setSettingsOpen(true)}
          onOpen={openBookById}
          onEdit={(book) => setEditing(book)}
          onRemove={(book) => setConfirming(book)}
        />
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".epub,.md,.markdown,.txt"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          void runImport(files)
          // Clearing the value lets the same file be picked again after a fix.
          event.target.value = ''
        }}
      />

      {notice === null ? null : (
        <Toast
          key={notice.id}
          text={notice.text}
          tone={notice.tone}
          onDone={() => {
            // A later notice may have replaced this one while it was showing, so
            // only the one still on screen is cleared.
            setNotice((current) => (current?.id === notice.id ? null : current))
          }}
        />
      )}

      {dropping ? <div className="dsh-cr-drop">{t('library.drop')}</div> : null}

      {editing === null ? null : (
        <BookEditor
          t={t}
          book={editing}
          onClose={() => setEditing(null)}
          onSaved={(book) => {
            // Replace the one card rather than refreshing the shelf: the grid
            // re-sorts on title, and a book that jumped rows under the reader's
            // pointer would be the page moving instead of the book changing.
            setBooks((current) => current.map((entry) => (entry.id === book.id ? book : entry)))
            setEditing(null)
          }}
        />
      )}

      {confirming !== null ? (
        <ConfirmRemove
          t={t}
          book={confirming}
          onCancel={() => setConfirming(null)}
          onConfirm={() => void removeBookById(confirming)}
        />
      ) : null}

      {settingsOpen ? (
        <ShelfSettings
          t={t}
          hideTitles={preferences.hideTitles}
          onHideTitles={(next) => setPreferences((current) => ({ ...current, hideTitles: next }))}
          language={preferences.translationLanguage}
          onLanguage={(next) => setPreferences((current) => ({ ...current, translationLanguage: next }))}
          onRestored={(payload) => {
            // Only a restore that wrote a book changes the shelf. A restore that
            // skipped every book already had them all, and re-reading the list
            // would be a request whose answer is what is on screen.
            if (payload.restored > 0) void refresh()
          }}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </div>
  )
}

/** The library grid: every book, the import action, and the empty state. */
function LibraryView(props: {
  t: Translate
  books: BookSummary[]
  loading: boolean
  error: string | null
  importing: boolean
  query: string
  hideTitles: boolean
  tab: ShelfTab
  onQuery: (next: string) => void
  onTab: (next: ShelfTab) => void
  onImport: () => void
  onNotes: () => void
  onStats: () => void
  onSettings: () => void
  onOpen: (book: BookSummary) => void
  onEdit: (book: BookSummary) => void
  onRemove: (book: BookSummary) => void
}): JSX.Element {
  const {
    t, books, loading, error, importing, query, hideTitles, tab, onQuery, onTab, onImport, onNotes, onStats,
    onSettings, onOpen, onEdit, onRemove,
  } = props

  // Title and author both count as a match: a reader looking for a book may
  // remember either, and matching both costs nothing on a library this size.
  const needle = query.trim().toLowerCase()
  const matched = needle === ''
    ? books
    : books.filter((book) =>
        book.title.toLowerCase().includes(needle) || book.author.toLowerCase().includes(needle))

  // The tabs count what the search admits rather than the whole library: a tab
  // reading 3 while the search hides them is a tab whose result is an empty page.
  const counts = countByTab(matched)
  const inTab = tab === 'all' ? matched : matched.filter((book) => statusOf(book) === tab)
  // The order the shelf promises, applied after filtering so a hidden book
  // cannot hold the pinned first slot.
  const shown = orderShelf(inTab)
  // Which empty message to draw, when the grid has nothing in it. The search is
  // checked first: a query that hides everything is answered with the query.
  const emptyKey = query.trim() !== '' ? 'library.search.empty' : TAB_EMPTY[tab]

  return (
    <>
      <header className="dsh-cr-header">
        <div className="dsh-cr-column">
          <h1 className="dsh-cr-page-title">{t('library.title')}</h1>
          <p className="dsh-cr-page-sub">{t('library.description')}</p>
          <div className="dsh-cr-toolbar">
            <div className="dsh-cr-search">
              <Input
                className="dsh-cr-search-field"
                type="search"
                value={query}
                placeholder={t('library.search')}
                aria-label={t('library.search')}
                icon={<IconSearch size={14} />}
                spellCheck={false}
                autoComplete="off"
                onChange={(event) => onQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && query !== '') {
                    event.preventDefault()
                    onQuery('')
                  }
                }}
              />

            </div>
            {/* The notes and statistics pages are destinations, not actions on
                the shelf, so they are the outline weight beside the filled
                Import button rather than two more primaries — and neither
                carries a glyph: the word is what a reader scans for, and a pen
                or a chart mark beside it was decoration on the controls whose
                labels are already unambiguous.

                The four are one box so the toolbar has exactly two ends to
                spread apart: the field on the left, the actions on the right.
                The shelf's own settings closes that box, which is where a reader
                looks for a preference that is not about a particular book. */}
            <div className="dsh-cr-toolbar-actions">
              <Button variant="primary" onClick={onImport} disabled={importing}>
                <IconDownload size={14} />
                {importing ? t('library.importing') : t('library.import')}
              </Button>
              <Button variant="outline" onClick={onNotes}>{t('notes.open')}</Button>
              <Button variant="outline" onClick={onStats}>{t('stats.open')}</Button>
              {/* Settings is the one control here that is not about a book on
                  the shelf: it is a glyph button so the row ends on a mark rather
                  than a third word of the same weight, and its name lives in the
                  tooltip and the accessible label. */}
              <Button
                variant="outline"
                className="dsh-cr-settings-button"
                onClick={onSettings}
                aria-label={t('shelf.settings.open')}
                title={t('shelf.settings.open')}
              >
                <IconSettings size={16} />
              </Button>
            </div>
          </div>
          {/* The tabs sit under the toolbar rather than beside it: the row above
              already ends in four controls, and a fifth would have pushed the
              search field to nothing at a narrow pane. Each tab carries its own
              count, so the row says how much of each state there is before the
              reader scrolls.

              They are `Pill`s rather than the shell's segmented control for the
              reason the notes page gives: a control that divides its width
              equally between four options stretches "未读" and "正在读" to the
              same size, and the counts it would have carried have to be squeezed
              in after the strip. A pill takes the width of its own label.

              An empty shelf draws no row: four zeros over an empty grid say "you
              have nothing" four more times, and the empty state below already
              says it once with the instruction that fixes it. */}
          {books.length === 0 ? null : (
            <div className="dsh-cr-shelf-tabs" role="group" aria-label={t('library.filter.status')}>
              {SHELF_TABS.map((value) => (
                <Pill
                  key={value}
                  active={tab === value}
                  aria-pressed={tab === value}
                  onClick={() => onTab(value)}
                >
                  {t(SHELF_TAB_LABEL[value])}
                  <span className="dsh-cr-shelf-count">{counts[value]}</span>
                </Pill>
              ))}
            </div>
          )}
        </div>
      </header>


      {loading ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{t('reader.loading')}</div>
        </div>
      ) : error !== null ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{error}</div>
        </div>
      ) : books.length === 0 ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-title">{t('library.empty.title')}</div>
          <div className="dsh-cr-empty-body">{t('library.empty.body')}</div>
          <div className="dsh-cr-formats">
            <span className="dsh-cr-formats-label">{t('library.formats')}</span>
            {FORMAT_SUFFIXES.map((suffix) => (
              <Tag key={suffix} tone="outline">{suffix}</Tag>
            ))}
          </div>
        </div>
      ) : shown.length === 0 ? (
        <div className="dsh-cr-empty">
          {/* A search that hides everything is answered with the query; a tab
              that is simply empty is answered with which state is empty, so the
              reader is not told their search found nothing when they never
              typed one. */}
          <div className="dsh-cr-empty-body">
            {emptyKey === 'library.search.empty'
              ? t(emptyKey).replace('{query}', query.trim())
              : t(emptyKey)}
          </div>
        </div>
      ) : (
        <div className="dsh-ui-scroll">
          <div className="dsh-cr-column">
          <div className="dsh-cr-grid">
            {shown.map((book) => (
              <BookCard
                key={book.id}
                t={t}
                book={book}
                hideTitle={hideTitles}
                onOpen={() => onOpen(book)}
                onEdit={() => onEdit(book)}
                onRemove={() => onRemove(book)}
              />
            ))}
          </div>
          </div>
        </div>
      )}
    </>
  )
}

/** One book: its cover, its title, and how far into it the reader is. */
function BookCard(props: {
  t: Translate
  book: BookSummary
  hideTitle: boolean
  onOpen: () => void
  onEdit: () => void
  onRemove: () => void
}): JSX.Element {
  const { t, book, hideTitle, onOpen, onEdit, onRemove } = props
  const [menuOpen, setMenuOpen] = useState(false)

  // A summary can arrive from a record this version does not fully recognise, so
  // every field the card draws is read defensively: a book that cannot describe
  // its own position should still be openable rather than crash the grid. The
  // two derivations live in the contract because the shelf's tabs and its order
  // read the same rule, and a card that computed its own could disagree with the
  // tab it was counted in.
  const progress = book.progress ?? null
  const fraction = readFraction(book)
  const finished = statusOf(book) === 'finished'

  // A book that has been opened always reports at least 1%: rounding a long book
  // down to "0%" reads as unstarted, which is the one thing the badge is not
  // meant to say. A book with no position draws no badge at all, so the floor
  // only applies to the percentages that are drawn.
  const percent = Math.max(1, Math.round(fraction * 100))

  // The badge rides the cover's bottom-right corner, inside it, so the cover's
  // own `overflow:hidden` clips it to the artwork and the two controls on a card
  // (menu, progress) sit on the same inset from opposite corners.
  //
  // Both states are the same `solid` tone, which is an opaque inverted fill: it
  // carries its own backdrop, so it reads on a white cover and a black one alike.
  // A tinted tone was tried first and measured 2:1 against light artwork — the
  // tint composited with whatever photograph was behind it, and a finished book
  // became unreadable. `solid` is the tone the shell already ships for "this one
  // is the current answer", which is also what the label says.
  //
  // A bar was tried before that and given up on: drawn on the cover's bottom edge
  // it vanished against dark artwork, and its length was unreadable as a number
  // on a 132px cover. A capsule survives any artwork.
  const progressBadge = progress === null || book.chapterCount <= 0 ? null : (
    <span className="dsh-cr-cover-tag" title={t('library.progress')}>
      <Tag tone="solid">{finished ? t('library.finished') : `${percent}%`}</Tag>
    </span>
  )

  // The card's actions live behind one trigger rather than under two buttons on
  // the artwork. The card opens the book, so every control on it has to stop its
  // click from reaching the card; one trigger with a menu means one such stop,
  // and it is the same affordance a reader knows from the rest of the shell.
  //
  // The menu is the shell's `Menu`, anchored to this button: the shell owns the
  // card, the keyboard walk, Escape, and returning focus here when it closes.
  const menu = (
    <span className="dsh-cr-menu" onClick={(event) => event.stopPropagation()}>
      <Menu
        open={menuOpen}
        anchor={(
          <button
            type="button"
            className="dsh-cr-more"
            aria-label={t('library.more')}
            title={t('library.more')}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <IconMoreHorizontal size={14} />
          </button>
        )}
        items={[
          { id: 'edit', label: t('library.edit'), icon: <IconEdit size={14} /> },
          { type: 'separator', id: 'remove-separator' },
          { id: 'remove', label: t('library.remove'), icon: <IconTrash size={14} />, danger: true },
        ]}
        onSelect={(id) => {
          setMenuOpen(false)
          if (id === 'edit') onEdit()
          else if (id === 'remove') onRemove()
        }}
        onClose={() => setMenuOpen(false)}
        align="end"
        side="bottom"
      />
    </span>
  )

  return (
    <div
      className="dsh-cr-card"
      role="button"
      tabIndex={0}
      // The card's own name, stated rather than inherited from the title line:
      // with titles hidden the line is gone, and a button whose only text was
      // that line would become an unnamed button.
      aria-label={book.title}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen()
        }
      }}
    >
      <div className="dsh-cr-cover-wrap">
        <BookCover book={book} badge={progressBadge} />
        {menu}
      </div>
      {hideTitle ? null : <div className="dsh-cr-card-title" title={book.title}>{book.title}</div>}
    </div>
  )
}

/**
 * Turn one batch of import results into the single line a toast can carry.
 *
 * A toast is one line, and an import is one action, so the batch is summarised
 * rather than listed: a clean batch names the book it added, a troublesome one
 * leads with the failure because that is what the reader has to act on.
 *
 * @param t - the plugin's translate seat.
 * @param results - what the Host answered, one entry per file.
 * @param announce - receives the line, or null when there is nothing to say.
 */
function announce(
  t: Translate,
  results: readonly ImportResult[],
  announce: (next: { id: number; text: string; tone: 'success' | undefined } | null) => void,
): void {
  const added = results.filter((result) => result.status === 'added')
  const failed = results.filter((result) => result.status === 'failed')
  const duplicate = results.filter((result) => result.status === 'duplicate')

  // The reader asked for a result; a batch that produced none is silent only
  // when they cancelled the picker, which never reaches this function.
  if (added.length === 0 && failed.length === 0 && duplicate.length === 0) {
    announce(null)
    return
  }

  if (failed.length > 0) {
    const first = failed[0]
    const text = failed.length === 1
      ? describeFailure(t, first)
      : `${describeFailure(t, first)} ${t('import.moreFailed').replace('{count}', String(failed.length - 1))}`
    announce({ id: Date.now(), text, tone: undefined })
    return
  }

  if (added.length > 0) {
    const text = added.length === 1
      ? t('import.added').replace('{title}', added[0].book?.title ?? added[0].name)
      : t('import.addedMany').replace('{count}', String(added.length))
    announce({ id: Date.now(), text, tone: 'success' })
    return
  }

  const text = duplicate.length === 1
    ? t('import.duplicate').replace('{name}', duplicate[0].existing?.title ?? duplicate[0].name)
    : t('import.duplicateMany').replace('{count}', String(duplicate.length))
  announce({ id: Date.now(), text, tone: undefined })
}

/** One failure, worded for the reader. */
function describeFailure(t: Translate, result: ImportResult): string {
  return t('import.failed').replace('{name}', result.name).replace('{error}', result.error ?? '')
}


/** Removing a book needs a confirmation, because its position goes with it. */
function ConfirmRemove(props: {
  t: Translate
  book: BookSummary
  onCancel: () => void
  onConfirm: () => void
}): JSX.Element {
  const { t, book, onCancel, onConfirm } = props
  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'absolute', inset: 0, zIndex: 40, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: 'rgb(0 0 0 / 32%)',
      }}
      onClick={onCancel}
    >
      <div
        style={{
          maxWidth: 420, margin: 20, padding: 20, borderRadius: 10,
          background: 'var(--dsw-alias-bg-layer-1)',
          boxShadow: 'var(--dsw-shadow-lv2)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>{t('library.remove')}</div>
        <div style={{ fontSize: 12.5, lineHeight: 1.65, color: 'var(--dsw-alias-label-secondary)' }}>
          {t('library.remove.confirm').replace('{title}', book.title)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <Button variant="outline" onClick={onCancel}>{t('library.cancel')}</Button>
          <Button variant="primary" onClick={onConfirm}>{t('library.remove.action')}</Button>
        </div>
      </div>
    </div>
  )
}
