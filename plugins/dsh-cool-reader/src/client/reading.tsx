/**
 * The reading view: one book, one chapter at a time.
 *
 * A chapter arrives as HTML the Host already sanitized, so this view's only job
 * is to draw it inside the reader's own typography and remember where the reader
 * is. The book's own stylesheet was dropped at import; everything visible here
 * comes from this plugin's stylesheet.
 *
 * The page carries no surface of its own: the chapter is one centred measure
 * over the panel's transparent canvas, so a theme wallpaper shows through it.
 * Every control therefore lives in the dock — the dark capsule floating over the
 * bottom edge — rather than in a header or a contents rail, and the contents
 * themselves are a popover raised from that dock.
 *
 * Position is stored as a character offset into the chapter's text, never as a
 * scroll pixel or a page number: those change with font size, window width and
 * mode, and a book that forgets where its reader was whenever a window is
 * resized is worse than one that starts at the current chapter.
 *
 * Images in a chapter arrive as stored asset names; they are rewritten to the
 * asset route as the chapter is drawn.
 *
 * The prose scrolls through an edge fade rather than being cut off. That is
 * `@dsh-cool/ui`'s `PanelShadow`: a mask on the scroller, so the rows lose alpha
 * and the wallpaper behind them shows through, and it appears only while the
 * fold really hides a line. A painted gradient in the page's own colour could
 * not do that here — the page has no colour to paint with.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { IconArrowLeft, IconArrowRight, IconList, IconUndo2 } from '@dsh-cool/icons'
import { MenuSurface, PanelShadow, Switch, TextShimmer, Toast, Tooltip, useDismissOnOutsidePointer } from '@dsh-cool/ui'
import {
  fetchFocus,
  fetchNotes,
  fetchTranslation,
  readChapter,
  removeNote as deleteNote,
  saveNote,
  saveProgress,
  type Answer,
  type BookSummary,
  type FocusPayload,
  type FocusSpan,
  type NoteAnchor,
  type NoteKind,
  type NoteView,
  type OutlineEntry,
  type TranslationPayload,
} from './api.js'
import { blockBookAuxClick, followBookLink, scrollToFragment } from './links.js'
import { FONT_SIZES, TRANSLATION_MODES, type Preferences, type TranslationMode } from './preferences.js'
import type { MessageKey, Translate } from './locales.js'
import { PAGE_CLASS, READING_SHADE_SIZE } from './styles.js'
import { boxOfOffset, buildRawTextMap, buildTextMap, offsetAtViewportTop, offsetOfPoint, type TextMap } from './text-map.js'
import { clearFocus, clearNotes, noteAtOffset, paintFocus, paintNotes } from './highlights.js'
import { clearSelection, readSelection, type SelectionRead } from './selection.js'
import { insertTranslations, replaceBlockTexts } from './translation-layer.js'
import { SelectionBar } from './selection-bar.js'
import { NoteSheet } from './note-sheet.js'
import { trackReading } from './session.js'

/** Props the reading view takes from the page that owns it. */
export interface ReadingViewProps {
  t: Translate
  book: BookSummary
  outline: OutlineEntry[]
  preferences: Preferences
  onPreferences: (next: Preferences) => void
  onBack: () => void
  /**
   * The note to open on arrival, from the notes page.
   *
   * It is an anchor rather than a note id because the arrival has to scroll to a
   * character, and the note may have been deleted between the click and the
   * load — in which case the reader still lands on the passage they asked for.
   */
  focus?: NoteAnchor | null
}

/** The chapter currently on screen. */
interface LoadedChapter {
  index: number
  title: string
  html: string
  text: string
  count: number
  previous: string | null
  next: string | null
}

/** How long the reader must be still before a position is reported. */
const PROGRESS_DEBOUNCE_MS = 700

/**
 * How long the pointer rests on a dock button before its name appears, in ms.
 *
 * Long enough that crossing the bar on the way to a chapter does not flash five
 * bubbles, short enough that a reader who stops to ask gets an answer.
 */
const TOOLTIP_DELAY_MS = 500

/** The bubble's width cap, in px: these labels are two to four characters. */
const TOOLTIP_MAX_WIDTH = 240

/**
 * How far the contents list's edge fade reaches, in CSS pixels.
 *
 * One row of the list, so the dissolve reads as "there is another chapter above"
 * rather than as a band laid over the titles.
 */
const TOC_SHADE_SIZE = 26

/** The contents list's scrollbar alpha, matching the reading pane's quiet bar. */
const TOC_BAR_OPACITY = 0.5

/**
 * The reading scrollbar's alpha.
 *
 * Held below the shell's opaque default: a bar that sits beside a line of prose
 * is a stripe the eye keeps finding, so it is there for the pointer and quiet.
 */
const READING_BAR_OPACITY = 0.55

/**
 * How long a selection must be quiet before the bar is drawn for it, in
 * milliseconds.
 *
 * A safety net only: the normal path is the gesture's own end event. This is for
 * a selection that no end event can report — set programmatically, or made by a
 * drag whose release landed outside the window. Long enough that a burst of
 * `selectionchange` events reads once, short enough that the bar still feels
 * like an answer to the gesture.
 */
const SELECTION_SETTLE_MS = 120

/**
 * The gap between the companion's popover and the dock capsule it opens above,
 * in CSS pixels.
 *
 * One dock gap, so the panel reads as belonging to the capsule rather than
 * floating near it. Set here rather than in the stylesheet because the same
 * number is also the margin kept at the top of the pane when a short window
 * forces the panel down, and the two must agree.
 */
const COMPANION_PANEL_GAP = 8

/**
 * The offset map of the page as it stands right now.
 *
 * The layout effect that keeps {@link ReadingView}'s `mapRef` current runs when
 * the chapter renders, but the page's DOM is replaced whenever React re-assigns
 * `dangerouslySetInnerHTML` — and a translation arriving is a render. A map read
 * from the ref at that point describes nodes that are no longer on the page, so
 * the translation effects build their own instead.
 *
 * The ref's map is still used when it matches: the text comparison is cheap and
 * a rebuild walks every node, which is what the ref exists to avoid in the
 * first place.
 *
 * @param page - the element holding the chapter's markup.
 * @param chapter - the chapter it should hold.
 */
function currentMap(page: HTMLElement, chapter: LoadedChapter): TextMap {
  const existing = mapCache.get(page)
  if (existing !== undefined && existing.chapter === chapter.index && existing.margin === countTranslations(page)) {
    return existing.map
  }
  const map = buildMapOf(page, chapter)
  mapCache.set(page, { chapter: chapter.index, margin: countTranslations(page), map })
  return map
}

/** How many translation paragraphs this plugin has inserted into a page. */
function countTranslations(page: HTMLElement): number {
  return page.querySelectorAll('[data-cr-translation]').length
}

/**
 * Build an offset map for a page, keeping this plugin's own insertions out of it.
 *
 * The only thing this plugin inserts into a page is a translation paragraph, and
 * those are siblings of the paragraphs they belong to — so they sit *inside* the
 * element a map walks. Folding their text into the map would make it disagree
 * with `Chapter.text` and send the chapter down the raw-offset fallback, whose
 * text has no line breaks and therefore no divisible blocks; a second run of the
 * insertion would then find one block instead of twenty-nine.
 *
 * The clone exists only to be measured. Its runs name the clone's text nodes,
 * so they are discarded: what is taken from it is the block *ranges*, which are
 * character offsets and identical in the real page.
 *
 * @param page - the element holding the chapter's markup.
 * @param chapter - the chapter it holds.
 */
function buildMapOf(page: HTMLElement, chapter: LoadedChapter): TextMap {
  const withInsertions = countTranslations(page) > 0
  if (!withInsertions) {
    const folded = buildTextMap(page)
    return folded.text === chapter.text ? folded : buildRawTextMap(page)
  }
  const copy = page.cloneNode(true) as HTMLElement
  for (const element of [...copy.querySelectorAll('[data-cr-translation]')]) element.remove()
  const folded = buildTextMap(copy)
  const pristine = folded.text === chapter.text ? folded : buildRawTextMap(copy)
  // The ranges are shared, so the real page's runs supply the DOM side while the
  // clone supplies the offsets.
  const real = buildTextMap(page)
  return { text: pristine.text, runs: real.runs, blocks: pristine.blocks }
}

/** The last map built for a page element, keyed by that element. */
const mapCache = new WeakMap<HTMLElement, { chapter: number; margin: number; map: TextMap }>()

/**
 * Rewrite a stored image name to the address this package serves it on.
 *
 * The Host stored each image under its own content hash, so a chapter's markup
 * carries a bare file name. This is the one place that name becomes a URL.
 */
function resolveImages(html: string, bookId: string): string {
  return html.replace(
    /(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']+)\2/giu,
    (whole, prefix: string, quote: string, src: string) => {
      // An absolute URL is the publisher's own remote image; the sanitizer
      // already dropped those that could not be fetched, so it is left as-is.
      if (/^(?:https?:|data:|\/)/iu.test(src)) return whole
      const address = `/dsh-cool-reader/api/asset?bookId=${encodeURIComponent(bookId)}&name=${encodeURIComponent(src)}`
      return `${prefix}${quote}${address}${quote}`
    },
  )
}

/**
 * The reading view.
 *
 * @param props - the book, its outline, and the reader's preferences.
 */
export function ReadingView(props: ReadingViewProps): JSX.Element {
  const { t, book, outline, preferences, onPreferences, onBack, focus } = props

  const [chapter, setChapter] = useState<LoadedChapter | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  // How far into the chapter the viewport is, as a share of its scrollable
  // height. It is read off the rendered page rather than stored, because it is a
  // property of this window at this font size.
  const [progress, setProgress] = useState(0)
  const [tocOpen, setTocOpen] = useState(false)
  /** Whether the AI companion's popover is up. It lives here because the panel is a
   * child of the dock, not of the bar the button sits in. */
  const [companionOpen, setCompanionOpen] = useState(false)
  /**
   * Every note of this book.
   *
   * The whole book's notes rather than this chapter's, because a click anywhere
   * in the prose has to answer "is this passage marked", and a chapter change
   * then costs no request: the marks are painted from what is already here.
   *
   * It is loaded once on mount and kept current by the writes this view makes.
   * A note made in the notes page while this view is open is the one case it
   * cannot see, and that page is not reachable without leaving this one.
   */
  const [notes, setNotes] = useState<NoteView[]>([])
  /** The passage the selection bar is drawn for, or null when nothing is selected. */
  const [selection, setSelection] = useState<SelectionRead | null>(null)
  /** The note whose sheet is open, and where the passage it marks sits. */
  const [sheet, setSheet] = useState<{ note: NoteView; rect: DOMRect } | null>(null)
  /** One line of feedback, shown as a toast. */
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null)
  /**
   * The AI companion's marks for the chapter on screen.
   *
   * Keyed to the chapter they were located in rather than replaced blindly, so a
   * slow answer that arrives after the reader has turned the page is dropped
   * instead of drawn over the new chapter's text.
   */
  const [focusMarks, setFocusMarks] = useState<{ chapterIndex: number; spans: FocusSpan[] } | null>(null)
  /** Whether the marks are still being found for the chapter on screen. */
  const [focusPhase, setFocusPhase] = useState<'idle' | 'working'>('idle')
  /**
   * The translation of the chapter on screen, keyed to the chapter it belongs to.
   *
   * `null` is both "not asked for" and "asked for, still running": the phase below
   * distinguishes them, and the page draws the original until a translation for
   * *this* chapter arrives. A translation whose chapter index no longer matches is
   * dropped rather than drawn, for the same reason the focus marks are.
   */
  const [translated, setTranslated] = useState<{ chapterIndex: number; blocks: string[] } | null>(null)
  /**
   * Whether a translation is still being fetched for the chapter on screen.
   *
   * Separate from the marks' phase because the two answer at very different
   * speeds, and the control reports whichever is busy — see `companionPhase`.
   */
  const [translationPhase, setTranslationPhase] = useState<'idle' | 'working'>('idle')
  /**
   * Whether the page is drawing the translation in place of the original.
   *
   * `only` is the one mode that changes the page's own markup rather than
   * inserting beside it: the reader asked to see the translated chapter, so the
   * chapter's paragraphs are replaced wholesale. The markup is rebuilt from the
   * translation as plain paragraphs — not from the original HTML run through a
   * string replacement — because a translated block is text, not markup, and any
   * emphasis inside the original would have no counterpart in it.
   *
   * A translation that has not arrived yet leaves the original on the page:
   * blanking a chapter because a model call is still running would be a reader
   * staring at nothing.
   */
  const translationOnly =
    preferences.translationMode === 'only' &&
    preferences.translateReading &&
    translated !== null &&
    chapter !== null &&
    translated.chapterIndex === chapter.index
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const dockRef = useRef<HTMLDivElement | null>(null)
  /** The AI companion's button, which the popover aligns to. */
  const companionRef = useRef<HTMLButtonElement | null>(null)
  /** The dock's capsule, so the popover opens above whatever rows are up. */
  const barRef = useRef<HTMLDivElement | null>(null)
  /**
   * The reading view's own box.
   *
   * The bar and the sheet are positioned against it rather than against the
   * window: this page is a panel with the shell's chrome around it, and a
   * viewport coordinate would be off by however much that chrome occupies.
   */
  const readerRef = useRef<HTMLDivElement | null>(null)
  /**
   * The offset map of the chapter on screen.
   *
   * Built once per rendered chapter rather than on every read: it walks every
   * text node, and a selection fires on every keystroke of a shift-select. A
   * ref rather than state because the map is read inside event handlers and
   * effects that must see the current one without re-subscribing.
   */
  const mapRef = useRef<TextMap | null>(null)
  /** The chapter a restored offset still has to be applied to. */
  const pendingRestore = useRef<{ index: number; offset: number } | null>(
    book.progress === null ? null : { index: book.progress.chapterIndex, offset: book.progress.offset },
  )
  /**
   * The passage a jump from the notes page still has to scroll to.
   *
   * A `focus` outranks the stored progress: the reader asked for a particular
   * note, not for where they left off.
   */
  const pendingFocus = useRef<NoteAnchor | null>(focus ?? null)
  /**
   * The element a link into another chapter still has to scroll to.
   *
   * A link carries both the chapter and the id inside it (`ch7.xhtml#fig3`),
   * and the id can only be looked up once that chapter is on screen — so the
   * fragment waits here the way an offset does.
   */
  const pendingFragment = useRef<{ index: number; id: string } | null>(null)
  const progressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const measureFrame = useRef<number | null>(null)
  /**
   * The character the viewport top was on before a font change reflowed the page.
   *
   * It is captured in the change's own event handler rather than in an effect:
   * by the time an effect runs the page has already been re-laid out, and the
   * scroll position it left behind no longer names the same character.
   */
  const anchorAfterReflow = useRef<number | null>(null)

  // The progress record and the outline both come from the Host, and either may
  // describe a book this version does not fully recognise; a missing chapter
  // index reads as the first chapter rather than as a request for chapter NaN.
  const firstChapter = Number.isInteger(book.progress?.chapterIndex) ? (book.progress?.chapterIndex ?? 0) : 0

  const load = useCallback(
    async (index: number, restoreOffset?: number): Promise<void> => {
      setLoading(true)
      setError(null)
      const answer = await readChapter(book.id, index)
      if (answer.ok !== true) {
        // A fragment that never reached a rendered chapter must not be applied
        // to the next one that does: the reader asked for a place in a chapter
        // this load did not produce.
        pendingFragment.current = null
        setError(answer.error)
        setLoading(false)
        return
      }
      if (restoreOffset !== undefined) pendingRestore.current = { index, offset: restoreOffset }
      setChapter({
        index,
        title: answer.chapter.title,
        html: answer.chapter.html,
        text: answer.chapter.text,
        count: answer.chapterCount,
        previous: answer.previous,
        next: answer.next,
      })
      setLoading(false)
    },
    [book.id],
  )

  useEffect(() => {
    const restore = pendingRestore.current
    // A jump from the notes page decides which chapter opens, not the stored
    // position: the reader asked for a passage, and the passage names a chapter.
    // Where to land inside that chapter is `pendingFocus`'s job, not this one's.
    const target = focus !== null && focus !== undefined ? focus.chapterIndex : firstChapter
    void load(target, restore !== null && restore.index === target ? restore.offset : undefined)
    // The first load is tied to the book, not to every later change of position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id, firstChapter])

  // The book's notes are read once, for the whole visit: the lines follow the
  // chapter, but the set they are drawn from does not change between chapters,
  // and every write goes through the handlers below, which keep this in step.
  useEffect(() => {
    let live = true
    void fetchNotes(book.id).then((answer) => {
      if (!live || answer.ok !== true) return
      setNotes(answer.notes)
    })
    return () => {
      live = false
    }
  }, [book.id])

  /**
   * Rebuild the offset map for the chapter that was just rendered.
   *
   * The map is built from the page rather than from `chapter.text` because the
   * page is what a selection is taken in; its text is then compared against the
   * chapter's, and a mismatch means this version's folding rule has drifted from
   * the Host's. That is not a reason to stop reading — it is a reason to fall
   * back to raw offsets, which place by position rather than by meaning, and to
   * say so once instead of misplacing every note silently.
   */
  const mapWarning = useRef(false)
  useLayoutEffect(() => {
    const page = pageRef.current
    // The map is built in every mode, including `only`: that mode rewrites the
    // chapter's text nodes rather than its markup, so the page is still the
    // book's own and still maps. It is measured before any translation is
    // applied — this is a layout effect and the replacement runs after paint.
    if (chapter === null || page === null) {
      mapRef.current = null
      return
    }
    const folded = buildTextMap(page)
    if (folded.text === chapter.text) {
      mapRef.current = folded
      return
    }
    if (!mapWarning.current) {
      mapWarning.current = true
      // eslint-disable-next-line no-console
      console.warn(
        '[dsh-cool-reader] chapter projection mismatch; falling back to raw offsets',
        { chapter: chapter.index, expected: chapter.text.length, built: folded.text.length },
      )
    }
    mapRef.current = buildRawTextMap(page)
  }, [chapter])

  /**
   * Repaint the chapter's marks.
   *
   * It runs after the map is rebuilt, so a note is drawn against the same
   * offsets its selection was read in. A note that cannot be placed is counted
   * rather than dropped quietly: a passage that no longer exists in the chapter
   * means the book's stored text and its markup disagree, and the reader is the
   * only one who can decide what to do about that.
   */
  useEffect(() => {
    const map = mapRef.current
    if (chapter === null || map === null) return
    const missed = paintNotes(map, notes, chapter.index)
    if (missed > 0) setNotice({ id: Date.now(), text: t('note.error.missed').replace('{count}', String(missed)) })
    return () => clearNotes()
  }, [chapter, notes, t])

  /**
   * Ask for one chapter's marks, and remember the in-flight call.
   *
   * `fetchFocus` rejects on nothing — every failure comes back as `{ok:false}` —
   * so the only thing to remember is the promise, which a page turn cancels by
   * ignoring. A duplicate request for a chapter already being fetched is
   * returned rather than sent: the prefetch for chapter n+1 and the page turn
   * into it would otherwise be two model calls for the same text.
   */
  const focusCalls = useRef(new Map<number, Promise<Answer<FocusPayload>>>())
  // Keyed by chapter alone, so the map is emptied when the book changes: chapter
  // 3 of the next book is not the call already in flight for chapter 3 of this one.
  useEffect(() => {
    focusCalls.current.clear()
  }, [book.id, preferences.focusReading])
  const requestFocus = useCallback(
    (index: number): Promise<Answer<FocusPayload>> => {
      const pending = focusCalls.current.get(index)
      if (pending !== undefined) return pending
      const call = fetchFocus(book.id, index).finally(() => {
        focusCalls.current.delete(index)
      })
      focusCalls.current.set(index, call)
      return call
    },
    [book.id],
  )

  /**
   * Ask for the chapter's focus marks whenever the switch is on.
   *
   * The chapter is analysed as soon as it is on screen rather than as it is
   * scrolled into view: the answer is a property of the chapter, the reader
   * asked for the whole of it, and a line that appeared halfway down a
   * paragraph the reader had already passed would be a mark they never saw.
   *
   * The answer is applied only to the chapter it was asked for. A model call
   * takes seconds, and a reader turning pages while it runs must not have the
   * previous chapter's marks drawn over the new one.
   */
  useEffect(() => {
    if (!preferences.focusReading || chapter === null) {
      setFocusMarks(null)
      setFocusPhase('idle')
      return
    }
    const index = chapter.index
    let live = true
    setFocusPhase('working')
    void requestFocus(index).then((answer) => {
      if (!live) return
      if (answer.ok !== true) {
        // The switch stays on: this was a failed call, not a refusal, and the
        // next chapter change asks again.
        setFocusPhase('idle')
        setNotice({ id: Date.now(), text: t('focus.error').replace('{error}', answer.error) })
        setFocusMarks(null)
        return
      }
      setFocusMarks({ chapterIndex: index, spans: answer.focus.spans })
      setFocusPhase('idle')
      // The chapter after this one, while the reader is still in this one: a
      // page turn then finds its marks already located, so the dashed line is
      // there on arrival instead of seconds later.
      //
      // Only when nothing else is in flight. A reader holding the page arrow
      // crosses five chapters in a second, and without this guard each crossing
      // would start a model call that the next one never waits for — six
      // requests billed for one reader arriving at chapter six. This call's own
      // entry is already gone (it is removed before this handler runs), so an
      // empty map means the prefetch is the only thing that would run.
      if (index + 1 < chapter.count && focusCalls.current.size === 0) {
        void requestFocus(index + 1).catch(() => undefined)
      }
    })
    return () => {
      live = false
    }
  }, [book.id, chapter, preferences.focusReading, requestFocus, t])


  /** Paint the focus marks, on the map the notes were painted against. */
  useEffect(() => {
    const map = mapRef.current
    if (map === null || focusMarks === null || chapter === null || focusMarks.chapterIndex !== chapter.index) {
      clearFocus()
      return
    }
    paintFocus(map, focusMarks.spans)
  }, [chapter, focusMarks])

  /**
   * Draw the paired translations, in `both` mode.
   *
   * Runs after the map is built and after the marks are painted, and inserts
   * paragraphs beside the chapter's own — see `translation-layer.ts` for why the
   * insertion is DOM rather than React. Every path out of this effect removes
   * what it inserted, so switching the mode back to `original`, changing the
   * chapter, or receiving a new translation cannot leave a stale paragraph
   * under a paragraph that has moved.
   *
   * `only` and `original` both insert nothing: the first rewrites the chapter's
   * own text nodes in place (see the next effect), and the second is the book as
   * imported.
   */
  useEffect(() => {
    const page = pageRef.current
    if (page === null || translated === null || chapter === null) return
    if (!preferences.translateReading) return
    if (preferences.translationMode !== 'both') return
    if (translated.chapterIndex !== chapter.index) return
    return insertTranslations(page, currentMap(page, chapter), translated.blocks)
  }, [chapter, translated, preferences.translateReading, preferences.translationMode])

  /**
   * Draw the translation *instead of* the chapter's words, in `only` mode.
   *
   * The chapter keeps its own markup: the pictures, their captions and the
   * rules between sections stay where the book put them, and only the text
   * nodes are rewritten. That distinction is the whole point — a chapter rebuilt
   * from the translated strings has no block for a picture, because a picture
   * contributes no characters to `Chapter.text` and so has no entry in the
   * translation at all.
   *
   * The effect restores the original words on the way out, which is what makes
   * switching back to `original` or `both` show the book again: React owns the
   * markup as one `innerHTML` string, and it has not changed, so React will not
   * re-render the subtree to undo this.
   */
  useEffect(() => {
    const page = pageRef.current
    if (page === null || translated === null || chapter === null) return
    if (!preferences.translateReading) return
    if (preferences.translationMode !== 'only') return
    if (translated.chapterIndex !== chapter.index) return
    return replaceBlockTexts(page, currentMap(page, chapter), translated.blocks)
  }, [chapter, translated, preferences.translateReading, preferences.translationMode])

  /**
   * The language this reader's translations are written in.
   *
   * The reader's own name when they typed one, and otherwise the language the
   * reading interface is in. The interface's language is read off
   * `<html lang>`, which the shell's locale service keeps current — `zh` becomes
   * `zh-CN` there — because the `t` seat answers translated strings and cannot
   * say which language it answered in. Resolved here rather than stored, so a
   * reader who switches DSH's language gets the next chapter in the new one.
   */
  const translationLanguage = useMemo((): string => {
    // Read defensively: `Preferences` is stored in `localStorage` and written by
    // an older build of this page too, so a field this version added may be
    // missing at runtime even though the type says otherwise.
    const named = (preferences.translationLanguage ?? '').trim()
    if (named !== '') return named
    const tag = typeof document === 'undefined' ? '' : document.documentElement.lang
    return tag === '' ? 'en' : tag
  }, [preferences.translationLanguage])

  /**
   * The same language as a name, for the popover's copy.
   *
   * The tag the translation is requested by is `zh-CN`, which is exactly right
   * for the Host and unreadable on screen. `Intl.DisplayNames` is CLDR's own
   * answer to "what is this language called, in the language the reader is
   * reading in", so the popover says 简体中文 to a Chinese reader and Japanese to
   * one reading in English. A tag the engine has no name for — or an engine
   * without `Intl.DisplayNames` — keeps the tag rather than showing nothing,
   * because a technical name is still true and a blank is not.
   */
  const translationLanguageName = useMemo((): string => {
    const tag = translationLanguage
    if (typeof Intl.DisplayNames !== 'function') return tag
    try {
      const ui = typeof document === 'undefined' ? 'en' : document.documentElement.lang || 'en'
      return new Intl.DisplayNames([ui], { type: 'language' }).of(tag) ?? tag
    } catch {
      return tag
    }
  }, [translationLanguage])

  // A phase change from one chapter's translation must not leave the previous
  // chapter's blocks on the page, so the answer is dropped the moment the chapter
  // changes. The request that is still in flight is not aborted — its answer is
  // ignored by the index check — because cancelling would throw away a model call
  // the reader has already paid for and is likely to page back onto.
  useEffect(() => {
    setTranslated(null)
    setTranslationPhase('idle')
  }, [book.id, chapter?.index, translationLanguage])

  /**
   * Ask for the chapter's translation whenever the switch is on.
   *
   * The two features share one phase in the control — it says "a model is
   * working" — but they run on separate effects: a translation is far slower
   * than the marks, and waiting for the slower one to finish before drawing the
   * dashes would hide an answer the reader had already received.
   */
  useEffect(() => {
    // The switch going off, or the reader turning to another chapter, ends this
    // effect without the call having answered. The phase is reset on the way out
    // rather than only in the `then`: `live` stops the late answer from touching
    // state, and without this line the control would keep saying a model is
    // working for a call nobody is waiting for any more.
    if (!preferences.translateReading || chapter === null) {
      setTranslationPhase('idle')
      return
    }
    const index = chapter.index
    const language = translationLanguage
    let live = true
    setTranslationPhase('working')
    void fetchTranslation(book.id, index, language).then((answer) => {
      if (!live) return
      if (answer.ok !== true) {
        setTranslationPhase('idle')
        setNotice({ id: Date.now(), text: t('translate.error').replace('{error}', answer.error) })
        return
      }
      // Blocks are stored per block of the chapter's text, so a record of a
      // different length cannot have been produced from this chapter — the hash
      // check on the Host already refuses that, and this is the page's own guard
      // against drawing a list whose indices do not name its paragraphs.
      setTranslated({ chapterIndex: index, blocks: answer.translation.blocks })
      setTranslationPhase('idle')
    })
    return () => {
      live = false
    }
  }, [book.id, chapter, preferences.translateReading, translationLanguage, t])

  /**
   * What the control's text says, when the two features disagree.
   *
   * `working` if either is running: the shimmer is the product's word for "a
   * model is working", and it is true while any call this control caused is
   * still in flight. Neither finishing early nor the other failing turns it off
   * while the other is still running.
   */
  const companionPhase: 'idle' | 'working' =
    focusPhase === 'working' || translationPhase === 'working' ? 'working' : 'idle'

  /**
   * Read how far into the chapter the viewport currently sits.
   *
   * A chapter shorter than its pane has nothing to scroll, so it counts as fully
   * seen rather than as zero: the reader is looking at all of it either way.
   */
  const measureProgress = useCallback((): void => {
    const scroller = scrollerRef.current
    if (scroller === null) return
    const span = scroller.scrollHeight - scroller.clientHeight
    setProgress(span <= 0 ? 1 : Math.min(1, Math.max(0, scroller.scrollTop / span)))
  }, [])

  /** Coalesce the many scroll events of one gesture into one measurement. */
  const scheduleMeasure = useCallback((): void => {
    if (measureFrame.current !== null) return
    measureFrame.current = requestAnimationFrame(() => {
      measureFrame.current = null
      measureProgress()
    })
  }, [measureProgress])

  /**
   * Re-apply the restore once the chapter's images have taken their space.
   *
   * A chapter's pictures arrive from the asset route after the markup renders, so
   * the first measurement happens against images that are still 0px tall: the
   * character the reader left on sits higher in the flow than it will, and the
   * restore lands above it. Every image that finishes loading above the fold
   * pushes the text down again, so the position is re-applied against the
   * measured height — once per image, and only while a restore still owns the
   * scroll port.
   *
   * It stops as soon as the reader scrolls: from then on the position on screen
   * is theirs, not the stored one.
   */
  const pendingImageRestore = useRef<{ index: number; offset: number } | null>(null)
  useEffect(() => {
    if (chapter === null) return
    const scroller = scrollerRef.current
    const page = pageRef.current
    if (scroller === null || page === null) return
    const pending = pendingImageRestore.current
    if (pending === null || pending.index !== chapter.index) return

    /** Put the remembered character back under the top edge. */
    const settle = (): void => {
      const target = pendingImageRestore.current
      const map = mapRef.current
      if (target === null || map === null) return
      const rect = boxOfOffset(map, target.offset)
      if (rect === null) return
      scroller.scrollTop += rect.top - scroller.getBoundingClientRect().top - 8
    }

    const images = [...page.querySelectorAll('img')].filter((image) => !image.complete)
    const onSettled = (): void => settle()
    // A load that already finished before this ran has nothing to wait for, and
    // a listener added to it would never fire.
    for (const image of images) {
      image.addEventListener('load', onSettled)
      image.addEventListener('error', onSettled)
    }
    // The reader taking over ends the re-application for this chapter.
    const release = (): void => {
      pendingImageRestore.current = null
    }
    scroller.addEventListener('wheel', release, { passive: true })
    scroller.addEventListener('touchstart', release, { passive: true })
    scroller.addEventListener('keydown', release)
    return () => {
      for (const image of images) {
        image.removeEventListener('load', onSettled)
        image.removeEventListener('error', onSettled)
      }
      scroller.removeEventListener('wheel', release)
      scroller.removeEventListener('touchstart', release)
      scroller.removeEventListener('keydown', release)
    }
  }, [chapter])

  /**
   * Restore the saved character offset, then report positions as they change.
   *
   * The offset is turned into a scroll position through the chapter's offset
   * map, which is the same correspondence an annotation is placed with: offsets
   * in, DOM ranges out.
   */
  useLayoutEffect(() => {
    if (chapter === null) return
    const scroller = scrollerRef.current
    const page = pageRef.current
    const map = mapRef.current
    const coming = pendingFocus.current
    if (coming !== null && coming.chapterIndex === chapter.index && scroller !== null && map !== null) {
      // A note the reader asked to see outranks both a link's fragment and the
      // stored position: they came here for this passage.
      pendingFocus.current = null
      pendingFragment.current = null
      pendingRestore.current = null
      const rect = boxOfOffset(map, coming.start)
      if (rect !== null) {
        const base = scroller.getBoundingClientRect()
        // A third of the way down rather than at the very top: a passage with no
        // line above it gives no sense of where in the chapter it sits.
        scroller.scrollTop += rect.top - base.top - scroller.clientHeight / 3
      }
    } else if (pendingFragment.current !== null && pendingFragment.current.index === chapter.index) {
      const fragment = pendingFragment.current
      // A link's fragment wins over any stored offset: the reader clicked a
      // specific anchor, not the position they last left this chapter at.
      pendingFragment.current = null
      pendingRestore.current = null
      pendingImageRestore.current = null
      if (scroller !== null && page !== null) scrollToFragment(page, scroller, fragment.id)
    } else {
      const pending = pendingRestore.current
      if (pending !== null && pending.index === chapter.index) {
        pendingRestore.current = null
        if (scroller !== null && map !== null && pending.offset > 0) {
          const rect = boxOfOffset(map, pending.offset)
          if (rect !== null) {
            const base = scroller.getBoundingClientRect()
            scroller.scrollTop += rect.top - base.top - 8
          }
          // The images have not laid out yet, so this position is provisional:
          // the effect above re-applies it as each one arrives.
          pendingImageRestore.current = { index: pending.index, offset: pending.offset }
        } else if (scroller !== null) {
          scroller.scrollTop = 0
        }
      }
    }
    // The restore is applied against the page that was just rendered, so the
    // share shown for the chapter is measured once that page has settled.
    const frame = requestAnimationFrame(() => measureProgress())
    return () => cancelAnimationFrame(frame)
  }, [chapter, measureProgress])

  /** Turn the current scroll position into a character offset. */
  const reportPosition = useCallback((): void => {
    if (chapter === null) return
    const scroller = scrollerRef.current
    const map = mapRef.current
    if (scroller === null || map === null) return
    const offset = offsetAtViewportTop(map, scroller)
    void saveProgress(book.id, chapter.index, offset)
  }, [book.id, chapter])

  const onScroll = useCallback((): void => {
    if (chapter === null) return
    // The bar is anchored to words that are leaving the screen, so a scroll ends
    // it. The sheet stays: it holds what the reader may be typing, and the words
    // it quotes are carried in its own blockquote.
    setSelection(null)
    scheduleMeasure()
    if (progressTimer.current !== null) clearTimeout(progressTimer.current)
    progressTimer.current = setTimeout(() => {
      progressTimer.current = null
      reportPosition()
    }, PROGRESS_DEBOUNCE_MS)
  }, [chapter, reportPosition, scheduleMeasure])

  /**
   * The newest `reportPosition`, for the unmount flush below.
   *
   * Kept in a ref so that flush can be declared once. A cleanup depending on the
   * reporting callback would also run on every chapter change, reporting a
   * position for the chapter that is already leaving the screen.
   */
  const reportRef = useRef(reportPosition)
  useLayoutEffect(() => {
    reportRef.current = reportPosition
  })

  // Switching to another page unmounts this view, and the reader's last scroll
  // may still be waiting on the debounce; that position is exactly the one the
  // restored book resumes at, so it is reported rather than dropped.
  //
  // This is a layout cleanup, not a passive one: React detaches the deleted
  // tree's DOM refs before passive cleanups run, and measuring a position needs
  // the rendered page. Layout cleanups on the deleting component run first, with
  // the tree still in place.
  useLayoutEffect(() => () => {
    if (progressTimer.current !== null) {
      clearTimeout(progressTimer.current)
      progressTimer.current = null
      reportRef.current()
    }
  }, [])

  useEffect(() => () => {
    if (measureFrame.current !== null) cancelAnimationFrame(measureFrame.current)
  }, [])

  // The reading timer. It starts with the book and stops with the view, and the
  // chapter it reports is read live rather than captured, so a session is filed
  // against the chapter the reader was actually in when it ended.
  //
  // The timer is keyed on the book, not the chapter: changing chapters inside one
  // visit is the same stretch of reading, and restarting it there would split a
  // single sitting into a row per chapter.
  const chapterIndexRef = useRef(0)
  useLayoutEffect(() => {
    if (chapter !== null) chapterIndexRef.current = chapter.index
  })
  useEffect(
    () => trackReading(book.id, () => chapterIndexRef.current),
    [book.id],
  )

  // A new font size or line height rewrites the page's height, so a scroll
  // position in pixels is not the same place any more. The offset is captured
  // before the reflow and put back under the top edge afterwards.
  useLayoutEffect(() => {
    const offset = anchorAfterReflow.current
    anchorAfterReflow.current = null
    if (offset === null) return
    const scroller = scrollerRef.current
    const map = mapRef.current
    if (scroller === null || map === null) return
    const rect = boxOfOffset(map, offset)
    if (rect === null) return
    scroller.scrollTop += rect.top - scroller.getBoundingClientRect().top
  }, [preferences.fontSize, preferences.lineHeight])

  // The share shown follows the reflow too: the chapter's height just changed
  // without a pixel being scrolled.
  useEffect(() => {
    const frame = requestAnimationFrame(() => measureProgress())
    return () => cancelAnimationFrame(frame)
  }, [measureProgress, preferences.fontSize, preferences.lineHeight])

  // The pane itself changes height when the window is resized.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (scroller === null) return
    const observer = new ResizeObserver(() => scheduleMeasure())
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [scheduleMeasure])

  // Opening the contents moves focus into the list and closing it returns focus
  // to the button that opened it; without both halves a keyboard reader who
  // opened the list with Enter is left on an element that no longer exists, at
  // the top of the document.
  //
  // A dismissal by clicking somewhere else is the one close that must not do
  // this: the reader has already chosen where they wanted to be, and pulling
  // focus back to the dock would undo their click.
  const contentsRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocus = useRef(false)
  const tocWasOpen = useRef(false)
  useEffect(() => {
    const wasOpen = tocWasOpen.current
    tocWasOpen.current = tocOpen
    if (!wasOpen || tocOpen) return
    if (restoreFocus.current) contentsRef.current?.focus()
    restoreFocus.current = false
  }, [tocOpen])

  useDismissOnOutsidePointer(dockRef, tocOpen, () => {
    restoreFocus.current = false
    setTocOpen(false)
  })

  useEffect(() => {
    if (!tocOpen) return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      restoreFocus.current = true
      setTocOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [tocOpen])

  const goto = useCallback(
    (index: number): void => {
      setTocOpen(false)
      if (chapter !== null && index === chapter.index) return
      // A chapter change starts at its beginning; the reader asked for the
      // chapter, not for the position they left it at.
      pendingRestore.current = { index, offset: 0 }
      void load(index)
    },
    [chapter, load],
  )

  /**
   * Follow a chapter link from inside a chapter's prose.
   *
   * A link into the chapter already on screen only scrolls: reloading it would
   * throw away the reader's place for a jump of a few paragraphs.
   */
  const followChapterLink = useCallback(
    (index: number, fragment: string): void => {
      if (chapter !== null && index === chapter.index) {
        const scroller = scrollerRef.current
        const page = pageRef.current
        if (scroller !== null && page !== null) scrollToFragment(page, scroller, fragment)
        return
      }
      pendingFragment.current = { index, id: fragment }
      // The fragment decides where in the chapter to land, so the recorded place
      // for that chapter has to be dropped rather than restored under it.
      pendingRestore.current = null
      void load(index)
    },
    [chapter, load],
  )

  // Choosing a chapter is a question that has been answered, so the reader is put
  // back on the dock they opened the list from. The two page arrows call `goto`
  // too and must not: they never had the list open, and focusing a button the
  // reader did not press would move them somewhere they did not ask to be.
  const selectChapter = useCallback(
    (index: number): void => {
      restoreFocus.current = tocOpen
      goto(index)
    },
    [goto, tocOpen],
  )

  const seekTo = useCallback((fraction: number): void => {
    const scroller = scrollerRef.current
    if (scroller === null) return
    const span = scroller.scrollHeight - scroller.clientHeight
    if (span <= 0) return
    scroller.scrollTop = Math.min(1, Math.max(0, fraction)) * span
  }, [])

  const html = useMemo(
    () => (chapter === null ? '' : resolveImages(chapter.html, book.id)),
    [book.id, chapter],
  )

  /**
   * Change the text size, keeping the reader on the character they were on.
   *
   * The character is captured here, before React re-renders: the effect that
   * puts it back runs after the page has been re-laid out, and by then the pixel
   * offset has already stopped naming the same place.
   */
  const stepFont = useCallback((nextSize: number): void => {
    const scroller = scrollerRef.current
    const map = mapRef.current
    if (scroller !== null && map !== null) {
      anchorAfterReflow.current = offsetAtViewportTop(map, scroller)
    }
    onPreferences({ ...preferences, fontSize: nextSize })
  }, [onPreferences, preferences])

  /**
   * Show the bar over a fresh selection, once the gesture that made it is over.
   *
   * `selectionchange` fires *throughout* a drag, so reading it there drew the
   * bar over a half-finished range and then moved it on every subsequent frame:
   * the control appeared while the reader was still dragging, wobbled along the
   * passage, and only settled at the end. The bar is a decision about a passage,
   * and a passage is not decided until the pointer is released.
   *
   * So the read waits for the gesture's own end — `pointerup` for a mouse or a
   * touch, `keyup` for shift-arrow — and `selectionchange` only records that
   * something is selected. A range that never got a matching end event (a
   * programmatic selection, a gesture that ended outside the window) is still
   * picked up by the `selectionchange` fallback after a short quiet period,
   * so no selection can leave the bar permanently unshown.
   *
   * The read is deferred by a frame in every path for the same reason as before:
   * the range reported before the frame is the one from the previous layout, and
   * measuring there puts the bar on the wrong line.
   */
  const selectionFrame = useRef<number | null>(null)
  /** Trailing read for a selection whose end event never arrived. */
  const selectionSettle = useRef<ReturnType<typeof setTimeout> | null>(null)
  /** Whether a gesture is under way: a drag, a shift-select, a long press. */
  const gestureOpen = useRef(false)

  useEffect(() => {
    /**
     * Whether a pointer press landed on the selection bar itself.
     *
     * The bar's buttons act on the passage the bar was drawn for, so a press
     * there is not the start of a new selection and must not clear the one it is
     * about to read. This listener is on the document in the capture phase, so it
     * runs *before* the bar's own `stopPropagation` can help — measured, which is
     * why the check is here rather than left to the bar. The class name is the
     * one handle the two modules share; `SelectionBar` owns the markup.
     *
     * @param target - the event's target.
     */
    const insideBar = (target: EventTarget | null): boolean =>
      target instanceof Element && target.closest('.dsh-cr-selbar') !== null

    /**
     * Measure the current range and draw the bar for it.
     */
    const measure = (): void => {
      if (selectionFrame.current !== null) return
      selectionFrame.current = requestAnimationFrame(() => {
        selectionFrame.current = null
        selectionSettle.current = null
        // A sheet is already asking about a passage; a new selection under it is
        // not a second question to ask at the same time.
        if (sheet !== null) return
        const page = pageRef.current
        const map = mapRef.current
        if (page === null || map === null || chapter === null) return
        setSelection(readSelection(page, map, chapter.index))
      })
    }

    const clearSettle = (): void => {
      if (selectionSettle.current === null) return
      clearTimeout(selectionSettle.current)
      selectionSettle.current = null
    }

    const onSelectionChange = (): void => {
      // Mid-drag this fires on every frame; the bar is drawn by the end event
      // below, and drawing it here as well is the wobble this listener no longer
      // causes. `gestureOpen` is the only guard that can tell the two apart —
      // the selection itself looks the same either way.
      if (gestureOpen.current) return
      // No gesture is open, so this is a selection nothing will end: a
      // programmatic one, or a drag whose `pointerup` landed outside the window.
      // The timer is the safety net, and it is reset rather than added to, so a
      // burst of changes reads once at the end of the burst.
      clearSettle()
      selectionSettle.current = setTimeout(measure, SELECTION_SETTLE_MS)
    }

    const onPointerDown = (event: PointerEvent): void => {
      if (insideBar(event.target)) return
      gestureOpen.current = true
      clearSettle()
      // The previous passage's bar goes as soon as a new gesture begins: left up,
      // it would hover over text the reader is in the middle of re-selecting.
      setSelection(null)
    }
    const onPointerEnd = (event: PointerEvent): void => {
      if (insideBar(event.target)) return
      const wasOpen = gestureOpen.current
      gestureOpen.current = false
      clearSettle()
      // Only a gesture that this listener saw begin is worth measuring: a
      // `pointerup` with no press before it (a synthetic one) has no range the
      // reader just finished making.
      if (wasOpen) measure()
    }

    // A shift-select is a keyboard gesture with no pointer events at all, and
    // only a key held *with* shift extends a selection — an unrelated keystroke
    // must not tear down the bar that is already up.
    const onKeyDown = (event: KeyboardEvent): void => {
      if (!event.shiftKey) return
      if (gestureOpen.current) return
      gestureOpen.current = true
      clearSettle()
      setSelection(null)
    }
    const onKeyUp = (): void => {
      if (!gestureOpen.current) return
      gestureOpen.current = false
      clearSettle()
      measure()
    }

    document.addEventListener('selectionchange', onSelectionChange)
    // Capture on the document so a drag that began on the page and ended over
    // the dock still reports its end: `pointerup` does not bubble from a target
    // the pointer left, but capture phase sees it on the way to whatever it hit.
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('pointerup', onPointerEnd, true)
    document.addEventListener('pointercancel', onPointerEnd, true)
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('keyup', onKeyUp, true)
    return () => {
      document.removeEventListener('selectionchange', onSelectionChange)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('pointerup', onPointerEnd, true)
      document.removeEventListener('pointercancel', onPointerEnd, true)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('keyup', onKeyUp, true)
      clearSettle()
      // A gesture is not "still open" once this view is gone; leaving the flag
      // set would make the next chapter's first selection wait for an end event
      // that already happened.
      gestureOpen.current = false
      // The ref is cleared with the frame. A cancelled frame never runs its own
      // reset, so a ref left holding its id makes every later selection look
      // like one that is already being measured — and the bar never returns.
      if (selectionFrame.current !== null) {
        cancelAnimationFrame(selectionFrame.current)
        selectionFrame.current = null
      }
    }
  }, [chapter, sheet])

  // Any movement of the page ends the bar: it is anchored to words that are
  // leaving the screen, and a control floating over different prose is a control
  // for something that is no longer selected. It is kept as a callback because
  // the bar's dismiss path is not the only one (see `onScroll`).
  const dismissSelection = useCallback((): void => setSelection(null), [])

  /**
   * Mark the selected passage, without writing anything about it.
   *
   * The mark is the whole record for a reader who wants to mark a line and move
   * on; a thought about it is added later from the sheet the mark opens.
   *
   * A passage carries one mark, so the Host folds this write into any note the
   * passage already had: the answer names the records it absorbed, and they have
   * to leave this page's list with it or a mark that is no longer in the store
   * would still be drawn and still open a sheet.
   *
   * A successful write says nothing: the mark appearing under the words *is* the
   * confirmation, and a toast over the passage the reader just marked covers the
   * thing they were looking at. Only a refusal has no other way to be noticed.
   */
  const markSelection = useCallback(async (kind: NoteKind): Promise<void> => {
    const picked = selection
    if (picked === null) return
    setSelection(null)
    clearSelection()
    const answer = await saveNote({ bookId: book.id, kind, anchor: picked.anchor, text: '' })
    if (answer.ok !== true) {
      setNotice({ id: Date.now(), text: answer.error })
      return
    }
    setNotes((current) => replaceNote(withoutNotes(current, answer.dropped), answer.note))
  }, [book.id, selection])

  /**
   * Save what the sheet holds.
   *
   * A note keeps the mark it was made with: the words are what changed, so the
   * rule under the passage or the wash behind it stays where the reader put it.
   *
   * The card itself reports the write — the field closes and the new body is
   * drawn in its place — so nothing else announces it.
   *
   * @returns the failure to show in the card, or null when it was written.
   */
  const saveSheet = useCallback(async (text: string): Promise<string | null> => {
    if (sheet === null) return null
    const note = sheet.note
    const answer = await saveNote({
      bookId: book.id,
      kind: note.kind,
      anchor: note.anchor,
      text,
      id: note.id,
    })
    if (answer.ok !== true) return answer.error
    setNotes((current) => replaceNote(withoutNotes(current, answer.dropped), answer.note))
    setSheet({ note: answer.note, rect: sheet.rect })
    return null
  }, [book.id, sheet])

  /**
   * Delete the note the sheet is showing.
   *
   * @returns the failure to show, or null when it was removed.
   */
  const removeSheet = useCallback(async (): Promise<string | null> => {
    if (sheet === null) return null
    const answer = await deleteNote(book.id, sheet.note.id)
    if (answer.ok !== true) return answer.error
    setNotes((current) => current.filter((candidate) => candidate.id !== sheet.note.id))
    setSheet(null)
    clearSelection()
    return null
  }, [book.id, sheet])

  /**
   * The note under one point of the page, or null.
   *
   * A highlight is a paint rather than an element, so the pointer has nothing to
   * land on: the character under it is worked out from its position and looked
   * up in the notes this chapter holds. That answer is what both the click and
   * the cursor use, which is why it is one function rather than two.
   *
   * @param x - the pointer's viewport x.
   * @param y - the pointer's viewport y.
   */
  const noteAtPoint = useCallback((x: number, y: number): NoteView | null => {
    const page = pageRef.current
    const map = mapRef.current
    if (page === null || map === null || chapter === null) return null
    const point = caretPoint(map, page, x, y)
    if (point === null) return null
    return noteAtOffset(map, notes, chapter.index, point)
  }, [chapter, notes])

  /**
   * Show that a lined passage is a control.
   *
   * A line that can be clicked and a line that cannot look identical, and the
   * reader has no other way to find out which is which — the only affordance a
   * highlight could offer is the cursor. Moving it onto the note's own text is
   * also what tells the reader the line belongs to a note rather than to the
   * book's own styling.
   */
  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>): void => {
    // A drag is a selection in progress; a pointer cursor over it would suggest
    // the press is about to click something.
    if (event.buttons !== 0) return
    const over = noteAtPoint(event.clientX, event.clientY)
    const target = pageRef.current
    if (target !== null) target.style.cursor = over === null ? '' : 'pointer'
  }, [noteAtPoint])

  // The cursor is set on the page element rather than through React state: it
  // changes on every pointer move, and a re-render per pixel would fight the
  // text selection that is usually happening at the same moment.
  const onPointerLeave = useCallback((): void => {
    const page = pageRef.current
    if (page !== null) page.style.cursor = ''
  }, [])

  /**
   * Open the note under the pointer, if the click landed on one.
   *
   * A link is left alone — the handler that owns links runs first and calls
   * `preventDefault` — and a press that the browser turned into a selection is
   * the start of a drag rather than a request to read a note.
   */
  const openNoteAt = useCallback((event: React.MouseEvent<HTMLDivElement>): void => {
    if (event.defaultPrevented) return
    const selection = window.getSelection()
    if (selection !== null && !selection.isCollapsed) return
    const map = mapRef.current
    if (map === null) return
    const hit = noteAtPoint(event.clientX, event.clientY)
    if (hit === null) return
    const rect = boxOfOffset(map, hit.anchor.start)
    if (rect === null) return
    setSheet({ note: hit, rect })
  }, [noteAtPoint])

  /**
   * Whether the mode bar is on screen.
   *
   * Only while a translation of this chapter is on the page: the bar chooses how
   * something is shown, and a bar over the book with no translation behind it
   * would offer three answers to a question nobody asked. `original` keeps it up
   * — that is the mode a reader switches back *to* — so the condition is "this
   * chapter has a translation", not "a translation is being drawn".
   */
  const translateBar =
    preferences.translateReading &&
    translated !== null &&
    chapter !== null &&
    translated.chapterIndex === chapter.index &&
    // The companion's popover covers this row, so the bar stands down while it
    // is open: a pill whose last third still shows past a menu's edge reads as
    // a layering fault, and the panel is the thing the reader just asked for.
    // The bar is back as soon as the popover dismisses.
    !companionOpen

  const style = {
    '--dsh-cr-font-size': `${preferences.fontSize}px`,
    '--dsh-cr-line-height': String(preferences.lineHeight),
  } as React.CSSProperties

  const fontIndex = FONT_SIZES.indexOf(preferences.fontSize)
  const fontSizeIndex = fontIndex < 0 ? 2 : fontIndex

  return (
    <div className="dsh-cr-reader" ref={readerRef}>
      <PanelShadow
        className="dsh-cr-reading"
        ref={scrollerRef}
        axis="y"
        direction="y"
        shadeSize={READING_SHADE_SIZE}
        // The bar is the shell's, but its arrival is the dock's business: this
        // pane has no chrome of its own for the pointer to settle on, so the bar
        // follows the pointer and a scroll gesture and then leaves.
        barOpacity={READING_BAR_OPACITY}
        onScroll={onScroll}
      >
        {loading ? (
          <div className={PAGE_CLASS} style={style}>
            <p style={{ textIndent: 0, opacity: 0.6 }}>{t('reader.loading')}</p>
          </div>
        ) : error !== null ? (
          <div className={PAGE_CLASS} style={style}>
            <p style={{ textIndent: 0 }}>{t('reader.error.chapter')}</p>
            <p style={{ textIndent: 0, opacity: 0.7, fontSize: '.86em' }}>{error}</p>
          </div>
        ) : chapter === null ? null : (
          <div className={PAGE_CLASS} style={style}>
            <BookHead t={t} book={book} />
            {chapter.title === '' ? null : <h1 className="dsh-cr-chapter-title">{chapter.title}</h1>}
            <div
              ref={pageRef}
              // A chapter keeps the publisher's own links, and a relative one
              // would navigate this window away from the app: the shell allows a
              // same-origin navigation, and nothing is served at that address.
              // The handler is on the container rather than on the links because
              // the markup is assigned, not rendered.
              onClick={(event) => {
                followBookLink(event, pageRef.current, scrollerRef.current, followChapterLink)
                // A link was just handled or swallowed; a note underneath it must
                // not open on the same click.
                openNoteAt(event)
              }}
              // A middle click never fires `click`, so it would open the
              // publisher's unserved address in a new tab instead.
              onAuxClick={(event) => blockBookAuxClick(event, pageRef.current)}
              // The only affordance a painted line can offer is the cursor: a
              // passage that opens a note and one that does not look identical.
              onPointerMove={onPointerMove}
              onPointerLeave={onPointerLeave}
              // The chapter was sanitized on the Host against this plugin's
              // allowlist: no script, style, event handler or foreign scheme
              // survives that pass, which is what makes this assignment safe.
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        )}
      </PanelShadow>

      {/* The bar and the sheet live beside the scroller rather than inside it:
          the scroll pane clips its own content, and a control anchored to a line
          of prose has to be able to overhang the pane's edge instead of being
          cut off at it. */}
      {selection === null ? null : (
        <SelectionBar
          t={t}
          rect={selection.rect}
          container={readerRef.current}
          onMark={(kind) => void markSelection(kind)}
          onDismiss={dismissSelection}
        />
      )}

      {sheet === null ? null : (
        <>
          {/* The scrim covers the prose and the dock while the card is up: the
              card is a modal, and both what sits behind it and what the wheel
              does while it is open have to say so. A press on it is the
              reader's way out — the same dismissal a tap outside a dialog
              means everywhere else — and it is drawn over the pane rather than
              inside it, so nothing scrolls the words the quotation is about. */}
          <div
            className="dsh-cr-scrim"
            aria-hidden="true"
            onPointerDown={() => {
              setSheet(null)
              clearSelection()
            }}
          />
          <NoteSheet
            // Remounting per note is what resets the draft: the same card is used
            // for the next passage, and a stale body would be written to it.
            key={sheet.note.id}
            t={t}
            note={sheet.note}
            container={readerRef.current}
            anchorRect={sheet.rect}
            onClose={() => {
              setSheet(null)
              clearSelection()
            }}
            onSave={saveSheet}
            onRemove={removeSheet}
          />
        </>
      )}

      <div className="dsh-cr-dock" ref={dockRef}>
        {/* The translation mode bar sits above the dock rather than inside it:
            it only exists while a translation is on the page, and giving it a
            row of the capsule would move every other control each time a
            chapter arrived translated. */}
        {translateBar ? (
          <div className="dsh-cr-trbar" role="group" aria-label={t('translate.view')}>
            {TRANSLATION_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                className="dsh-cr-trbar-btn"
                data-current={preferences.translationMode === mode ? '' : undefined}
                aria-pressed={preferences.translationMode === mode}
                onClick={() => onPreferences({ ...preferences, translationMode: mode })}
              >
                {t(MODE_LABEL[mode])}
              </button>
            ))}
          </div>
        ) : null}

        {tocOpen ? (
          <TocPanel
            t={t}
            outline={outline}
            current={chapter === null ? null : chapter.index}
            onSelect={selectChapter}
          />
        ) : null}

        <div className="dsh-cr-bar" role="toolbar" aria-label={t('reader.toolbar')} ref={barRef}>
          <DockButton label={t('reader.back')} icon={<IconUndo2 size={16} />} onClick={onBack} />
          <BarSeparator />
          <DockButton
            label={t('reader.contents')}
            buttonRef={contentsRef}
            icon={<IconList size={16} />}
            expanded={tocOpen}
            disabled={outline.filter((entry) => Number.isInteger(entry?.chapterIndex)).length <= 1}
            onClick={() => setTocOpen((open) => !open)}
          />
          <div className="dsh-cr-progress-group">
            <BarSeparator />
            <ChapterProgress
              t={t}
              value={progress}
              title={chapterTitle(t, chapter, progress)}
              onSeek={seekTo}
            />
            <BarSeparator />
          </div>
          <DockButton
            label={t('font.smaller')}
            glyph="A−"
            disabled={fontSizeIndex <= 0}
            onClick={() => stepFont(FONT_SIZES[Math.max(0, fontSizeIndex - 1)] ?? preferences.fontSize)}
          />
          <DockButton
            label={t('font.larger')}
            glyph="A+"
            disabled={fontSizeIndex >= FONT_SIZES.length - 1}
            onClick={() => stepFont(FONT_SIZES[Math.min(FONT_SIZES.length - 1, fontSizeIndex + 1)] ?? preferences.fontSize)}
          />
          <BarSeparator />
          <DockButton
            label={t('reader.previous')}
            icon={<IconArrowLeft size={16} />}
            disabled={chapter === null || chapter.index <= 0}
            onClick={() => {
              if (chapter !== null) goto(chapter.index - 1)
            }}
          />
          <DockButton
            label={t('reader.next')}
            icon={<IconArrowRight size={16} />}
            disabled={chapter === null || chapter.index + 1 >= chapter.count}
            onClick={() => {
              if (chapter !== null) goto(chapter.index + 1)
            }}
          />
          {/* The divider is named because the narrow layouts drop it: once the
              control beside it is only a switch, the line costs more than the
              grouping it explains. */}
          <BarSeparator className="dsh-cr-bar-sep-ai" />
          <CompanionControl
            t={t}
            focus={preferences.focusReading}
            translate={preferences.translateReading}
            phase={companionPhase}
            open={companionOpen}
            buttonRef={companionRef}
            onToggle={() => setCompanionOpen((wasOpen) => !wasOpen)}
          />
        </div>

        {/* The panel is a sibling of the bar, not a child: the bar's own
            `backdrop-filter` would make it the panel's backdrop root and its
            blur would sample the capsule instead of the page. It stays inside
            the dock because the dock is what it positions against. See
            `CompanionPanel`. */}
        <CompanionPanel
          t={t}
          focus={preferences.focusReading}
          translate={preferences.translateReading}
          language={translationLanguageName}
          open={companionOpen}
          triggerRef={companionRef}
          onFocus={(next) => onPreferences({ ...preferences, focusReading: next })}
          onTranslate={(next) => onPreferences({ ...preferences, translateReading: next })}
          onClose={() => setCompanionOpen(false)}
        />
      </div>

      {notice === null ? null : (
        <Toast
          key={notice.id}
          text={notice.text}
          onDone={() => {
            // A later notice may have replaced this one while it was showing, so
            // only the one still on screen is cleared.
            setNotice((current) => (current?.id === notice.id ? null : current))
          }}
        />
      )}
    </div>
  )
}

/**
 * Which book is open, set as the first line of the page.
 *
 * The panel remembers the open book across page switches (see `resume.ts`), so a
 * visit can land in the middle of the library's books rather than on the shelf,
 * and a chapter title alone does not say which one this is.
 *
 * It is a line of the page rather than a bar, so it scrolls away with the prose
 * and adds no chrome above the measure — and it is a paragraph rather than a
 * heading, so it adds no level to the outline a screen reader walks.
 */
function BookHead(props: { t: Translate; book: BookSummary }): JSX.Element {
  const { t, book } = props
  const author = book.author.trim() === ''
    ? t('reader.unknownAuthor')
    : t('reader.by').replace('{author}', book.author)
  return (
    <p className="dsh-cr-book-head">
      <span className="dsh-cr-book-head-title">{book.title}</span>
      <span className="dsh-cr-book-head-author">{author}</span>
    </p>
  )
}

/** The chapter a progress tooltip says the reader is in, and how far. */
function chapterTitle(t: Translate, chapter: LoadedChapter | null, progress: number): string {
  const percent = `${Math.round(progress * 100)}%`
  if (chapter === null) return percent
  const label = t('reader.chapterOf')
    .replace('{index}', String(chapter.index + 1))
    .replace('{count}', String(chapter.count))
  return `${label} · ${percent}`
}

/** The dictionary key each translation mode is drawn under. */
const MODE_LABEL: Readonly<Record<TranslationMode, MessageKey>> = {
  only: 'translate.mode.only',
  original: 'translate.mode.original',
  both: 'translate.mode.both',
}

/** A hairline between two groups of dock controls. */
function BarSeparator(props: { className?: string }): JSX.Element {
  return <span className={props.className === undefined ? 'dsh-cr-bar-sep' : `dsh-cr-bar-sep ${props.className}`} aria-hidden="true" />
}

/**
 * One action in the dock, with its name above it on hover or focus.
 *
 * Most actions draw a glyph from `@dsh-cool/icons`. The two font steps do not:
 * they set text, because "smaller" and "larger" in this control mean a *size*,
 * and the letters that already say so — A− and A+ — read at a glance where a
 * pair of plus and minus signs would have to be told apart from the page
 * navigation beside them.
 *
 * The bubble hangs off a wrapper span rather than the button: a disabled button
 * emits no pointer events of its own, so a bubble anchored to one would never
 * appear on the two controls that most need explaining — the end of the book and
 * the end of the font sizes.
 */
function DockButton(props: {
  label: string
  onClick: () => void
  /** The action's glyph, for the actions a glyph describes. */
  icon?: React.ReactNode
  /** Text set in the button instead of an icon, for the two font steps. */
  glyph?: string
  disabled?: boolean
  expanded?: boolean
  /**
   * The button itself, for the one caller that has to give it focus back.
   *
   * It cannot be a `ref` prop here: the element is inside the tooltip's wrapper,
   * so the ref travels through this component rather than being attached to it.
   */
  buttonRef?: React.Ref<HTMLButtonElement>
}): JSX.Element {
  const { label, onClick, icon, glyph, disabled = false, expanded, buttonRef } = props
  return (
    <Tooltip label={label} side="top" delayMs={TOOLTIP_DELAY_MS} portal maxWidth={TOOLTIP_MAX_WIDTH}>
      <span className="dsh-cr-dock-tip">
        <button
          type="button"
          ref={buttonRef}
          className="dsh-cr-dock-btn"
          aria-label={label}
          aria-expanded={expanded}
          disabled={disabled}
          onClick={onClick}
        >
          {glyph === undefined ? icon : <span className="dsh-cr-dock-glyph" aria-hidden="true">{glyph}</span>}
        </button>
      </span>
    </Tooltip>
  )
}

/**
 * The AI reading companion: its name, and the two switches behind it.
 *
 * A button that says what it is and opens a small popover holding both
 * features. The button's text is the name, so the reader never has to hover to
 * learn what the control is, and there is deliberately no tooltip: the popover
 * is one press away and says everything the bubble used to.
 *
 * ## The three states of the text
 *
 *   - **off**: both switches are off, and the name is painted in the bar's dim
 *     ink. Nothing is running, and nothing competes with the marks that are.
 *   - **working**: a model call is in flight, and the name runs the shell's own
 *     shimmer — the same sweep the transcript's reasoning rows use while a model
 *     thinks. That is the whole reason the effect is worth having: it is the
 *     product's existing word for "a model is working", not a second animation.
 *   - **on**: a switch is on and nothing is running, so the name is painted in
 *     the theme's accent. A cached chapter answers with no call, so it never
 *     leaves this state; a chapter the model still has to read puts the text
 *     back into `working` until the answer is on the page.
 *
 * The shimmer is `@dsh-cool/ui`'s `TextShimmer`, which is the shell's own
 * component: it keeps the text selectable and announces it once, drawing the
 * sweep over an inert duplicate. Reimplementing the sweep here would have been a
 * second speed and a second mask to keep in step with the transcript's.
 *
 * The switches themselves live in {@link CompanionPanel}, which has to be a
 * sibling of the bar rather than a child of it — see that component for why.
 */
function CompanionControl(props: {
  t: Translate
  focus: boolean
  translate: boolean
  phase: 'idle' | 'working'
  open: boolean
  buttonRef: React.Ref<HTMLButtonElement>
  onToggle: () => void
}): JSX.Element {
  const { t, focus, translate, phase, open, buttonRef, onToggle } = props
  // The name carries the accent whenever the companion is on at all — either
  // switch is enough, because either one means a model is part of this reader's
  // session. Off is the bar's own ink, which keeps "nothing is set up here" from
  // competing with the marks that are.
  const on = focus || translate
  const busy = phase === 'working'

  return (
    <button
      type="button"
      ref={buttonRef}
      className="dsh-cr-ai-btn"
      data-on={on || undefined}
      data-busy={busy || undefined}
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-busy={busy || undefined}
      onClick={onToggle}
    >
      {/* The shell's own "text is working" sweep, which is the same animation
          the transcript's reasoning rows run. It draws its own inert duplicate
          and disappears under `prefers-reduced-motion`, so the two states are
          one element rather than two layouts. */}
      <TextShimmer active={busy} className="dsh-cr-ai-text">
        {t('focus.label')}
      </TextShimmer>
    </button>
  )
}

/**
 * The companion's popover: two switches over the dock.
 *
 * ## Why it is not drawn inside the bar
 *
 * The bar carries a `backdrop-filter`, and a filtered element is a *backdrop
 * root*: a blur inside it samples the bar itself, which is nearly empty, and
 * never the page behind. A translucent panel drawn there therefore stops being
 * glass and becomes plain 70% white — the prose shows through it at full
 * contrast, and two rows of labels over a line of text are unreadable. That was
 * the bug this shape fixes.
 *
 * So the panel is a sibling of the bar inside the dock, which carries no filter
 * of its own. Its blur then samples the page the way every menu in DSH does, and
 * `MenuSurface`'s material looks like the material.
 *
 * ## Where it sits
 *
 * Attached to the trigger: the panel's trailing edge lines up with the button's
 * and its bottom edge sits a few pixels above the button's top. The panel is a
 * popover, so it covers whatever row happens to be above the capsule — the
 * translation mode bar, when a chapter is translated. Clearing that bar instead
 * pushed the panel a whole row further up the page, where it stopped reading as
 * "this button's menu" and started reading as a card floating in the prose.
 *
 * The bar therefore stands down while the panel is open (see `ReadingView`'s
 * `translateBar`): a menu sized for two sentences is narrower than the three
 * pills above it, so an uncovered bar showed past both of the panel's edges.
 *
 * Escape and an outside press both close it, and Escape puts the keyboard back
 * on the trigger: the panel unmounts, and focus left on a removed node falls to
 * the page body, where the next Tab restarts from the top of the document.
 */
function CompanionPanel(props: {
  t: Translate
  focus: boolean
  translate: boolean
  language: string
  open: boolean
  triggerRef: React.MutableRefObject<HTMLButtonElement | null>
  onFocus: (next: boolean) => void
  onTranslate: (next: boolean) => void
  onClose: () => void
}): JSX.Element | null {
  const { t, focus, translate, language, open, triggerRef, onFocus, onTranslate, onClose } = props
  const panelRef = useRef<HTMLDivElement | null>(null)
  const [box, setBox] = useState<{ right: number; bottom: number } | null>(null)

  // Closing on an outside press treats the trigger as inside, or pressing it a
  // second time would close the panel on `pointerdown` and reopen it on `click`.
  useDismissOnOutsidePointer(triggerRef, open, onClose, panelRef)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
      triggerRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose, triggerRef])

  // Measured from the trigger and re-measured on resize: the dock is centred in
  // the pane, so a window drag moves the button without any state in this
  // component changing.
  useLayoutEffect(() => {
    if (!open) {
      setBox(null)
      return
    }
    const place = (): void => {
      const trigger = triggerRef.current
      // The dock is the panel's positioning context, not the viewport: the
      // reader's own root is a size container, and a size container is a
      // containing block for positioned descendants, so viewport coordinates
      // would be applied in the wrong space as soon as this panel sits anywhere
      // but at the window's origin.
      const dock = trigger === null ? null : trigger.closest('.dsh-cr-dock')
      if (trigger === null || dock === null) return
      const triggerBox = trigger.getBoundingClientRect()
      const dockBox = dock.getBoundingClientRect()
      // The capsule, not the button, is what the panel has to clear: the button
      // is a child of it with padding around it, so a gap measured from the
      // button would put the panel's shadow across the capsule's top edge.
      const capsule = trigger.closest('.dsh-cr-bar')
      const ceilingBox = capsule === null ? trigger.getBoundingClientRect() : capsule.getBoundingClientRect()
      // The panel hangs off the button it came from: its trailing edge on the
      // button's, its bottom edge `COMPANION_PANEL_GAP` above the capsule's top.
      // Reading the rows above the capsule instead cleared the translation mode
      // bar by lifting the panel a whole row higher, which is the placement that
      // stopped reading as this button's popover.
      let bottom = dockBox.bottom - ceilingBox.top + COMPANION_PANEL_GAP
      // A short pane can leave no room above the button. The panel is pinned to
      // the top of the reader then, rather than growing out of the window: this
      // height is the panel's own and does not depend on `bottom`, so clamping
      // here cannot feed a new height back into the next measurement.
      const height = panelRef.current?.offsetHeight ?? 0
      const ceiling = (dock.parentElement?.getBoundingClientRect().top ?? 0) + COMPANION_PANEL_GAP
      if (height > 0 && dockBox.bottom - bottom - height < ceiling) {
        bottom = Math.max(0, dockBox.bottom - ceiling - height)
      }
      setBox({
        right: Math.round(dockBox.right - triggerBox.right),
        bottom: Math.round(bottom),
      })
    }
    place()
    window.addEventListener('resize', place)
    // The panel's own height changes when a language name wraps its hint, and
    // the dock's box changes when the mode bar arrives above the capsule; both
    // move what `place` computes without any prop here changing.
    const dock = triggerRef.current?.closest('.dsh-cr-dock')
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place)
    if (dock !== undefined && dock !== null) observer?.observe(dock)
    if (panelRef.current !== null) observer?.observe(panelRef.current)
    return () => {
      window.removeEventListener('resize', place)
      observer?.disconnect()
    }
  }, [open, triggerRef])

  if (!open || box === null) return null
  return (
    <MenuSurface
      ref={panelRef}
      className="dsh-cr-ai-pop"
      role="dialog"
      aria-label={t('focus.label')}
      style={{ right: box.right, bottom: box.bottom }}
    >
      <CompanionRow
        label={t('focus.focusLabel')}
        hint={t('focus.focusHint')}
        checked={focus}
        onChange={onFocus}
      />
      <CompanionRow
        label={t('focus.translateLabel')}
        hint={language === ''
          ? t('focus.translateHint')
          : t('focus.translateHintLanguage').replace('{language}', language)}
        checked={translate}
        onChange={onTranslate}
      />
    </MenuSurface>
  )
}

/**
 * One switch in the companion's popover.
 *
 * The row is the shell's field shape — a title, a hint under it, and the switch
 * on the trailing edge — restated here rather than taken from
 * `SettingsValueField`, which is a text field. The hint is the sentence that
 * says what the switch does, so it carries the shell's own secondary label
 * colour instead of a colour invented for this panel.
 */
function CompanionRow(props: {
  label: string
  hint: string
  checked: boolean
  onChange: (next: boolean) => void
}): JSX.Element {
  const { label, hint, checked, onChange } = props
  return (
    <div className="dsh-cr-ai-row">
      <div className="dsh-cr-ai-row-copy">
        <span className="dsh-cr-ai-row-label">{label}</span>
        <span className="dsh-cr-ai-row-hint">{hint}</span>
      </div>
      <Switch checked={checked} label={label} className="dsh-cr-ai-row-switch" onChange={onChange} />
    </div>
  )
}

/**
 * How far into the chapter the viewport is, and a way to move it.
 *
 * The track is a slider rather than a read-only bar so a reader can jump inside
 * a long chapter without scrolling to it: a pointer press seeks and drags, and
 * the arrow keys step the same way.
 *
 * No number is printed beside the track. The fill already answers "how far in"
 * at a glance, and a caption that changes on every scroll reads as a readout
 * competing with the prose rather than as a control. The percentage survives
 * where it is asked for rather than always on: in the track's tooltip, and as the
 * slider's `aria-valuetext` for a reader who cannot see the fill at all.
 */
function ChapterProgress(props: {
  t: Translate
  value: number
  title: string
  onSeek: (fraction: number) => void
}): JSX.Element {
  const { t, value, title, onSeek } = props
  const trackRef = useRef<HTMLDivElement | null>(null)
  const percent = Math.round(value * 100)

  const fractionAt = (clientX: number): number => {
    const track = trackRef.current
    if (track === null) return 0
    const rect = track.getBoundingClientRect()
    if (rect.width <= 0) return 0
    return (clientX - rect.left) / rect.width
  }

  return (
    <div className="dsh-cr-progress" title={title}>
      <div
        ref={trackRef}
        className="dsh-cr-progress-track"
        role="slider"
        tabIndex={0}
        aria-label={t('reader.progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}%`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          onSeek(fractionAt(event.clientX))
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          onSeek(fractionAt(event.clientX))
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
          }
        }}
        onKeyDown={(event) => {
          const next = event.key === 'ArrowLeft' || event.key === 'ArrowDown'
            ? value - 0.05
            : event.key === 'ArrowRight' || event.key === 'ArrowUp'
              ? value + 0.05
              : event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? 1
                  : null
          if (next === null) return
          event.preventDefault()
          onSeek(next)
        }}
      >
        <span className="dsh-cr-progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

/**
 * The book's contents, raised from the dock as a dark popover.
 *
 * A hundred-chapter book is the case this list is built for, and it is what the
 * first version got wrong in three ways: it opened at the first chapter rather
 * than at the one being read, its rows were cut off against the capsule's edge
 * with no sign that the list continued, and each title was forced onto one line,
 * which elided exactly the part of a Chinese chapter title that distinguishes it
 * from its neighbours. So the list opens centred on the current chapter, scrolls
 * through the shared edge fade, and lets a title run to a second line.
 *
 * A row carries the title and nothing else. An ordinal was printed beside each
 * one at first, and it read as a column of numbers competing with a book that
 * already numbers its own chapters; what a reader scans this list for is words.
 */
function TocPanel(props: {
  t: Translate
  outline: OutlineEntry[]
  current: number | null
  onSelect: (chapterIndex: number) => void
}): JSX.Element {
  const { t, outline, current, onSelect } = props
  const listRef = useRef<HTMLDivElement | null>(null)
  const entries = useMemo(
    () => outline.filter((entry) => Number.isInteger(entry?.chapterIndex)),
    [outline],
  )

  // Opening the contents is a request to see where you are, so the current row
  // is centred, and it takes focus: a hundred rows cannot be walked to with Tab,
  // and the arrow keys already move between buttons once one of them is focused.
  // It is a scroll write and not `scrollIntoView`, which would also scroll every
  // ancestor of the popover.
  //
  // When there is no current row to land on — a book whose outline has no entry
  // for the chapter being read — focus goes to the first row instead. The list
  // precedes the dock in the DOM, so a reader who opened it from the keyboard
  // and was left on the toggle would find that Tab walks straight past it.
  useLayoutEffect(() => {
    const list = listRef.current
    if (list === null) return
    const rows = list.querySelectorAll<HTMLElement>('.dsh-cr-toc-entry')
    const currentRow = current === null ? null : list.querySelector<HTMLElement>('[data-current]')
    const target = currentRow ?? rows[0]
    if (target === undefined || target === null) return
    if (currentRow !== null) {
      list.scrollTop = Math.max(0, currentRow.offsetTop - (list.clientHeight - currentRow.offsetHeight) / 2)
    }
    target.focus({ preventScroll: true })
  }, [current, entries.length])

  // Arrow keys walk the list, Home and End jump to its ends. A hundred rows are
  // unreachable one Tab at a time, and this is the walk a native list gives for
  // free — but these rows are buttons, not options in a listbox, so it has to be
  // written out. Anything the list does not handle is left for the page.
  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const rows = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('.dsh-cr-toc-entry') ?? [])]
    if (rows.length === 0) return
    const at = rows.indexOf(document.activeElement as HTMLButtonElement)
    const next = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? rows.length - 1
        : event.key === 'ArrowDown'
          ? Math.min(rows.length - 1, (at < 0 ? -1 : at) + 1)
          : Math.max(0, at < 0 ? 0 : at - 1)
    event.preventDefault()
    rows[next]?.focus()
  }

  return (
    <nav className="dsh-cr-toc" aria-label={t('reader.contents')}>
      <div className="dsh-cr-toc-head">{t('reader.contents')}</div>
      <PanelShadow
        className="dsh-cr-toc-list"
        ref={listRef}
        axis="y"
        direction="y"
        shadeSize={TOC_SHADE_SIZE}
        barOpacity={TOC_BAR_OPACITY}
        onKeyDown={onListKeyDown}
      >
        {entries.map((entry) => (
          <button
            key={`${entry.chapterIndex}-${entry.title}`}
            type="button"
            className="dsh-cr-toc-entry"
            data-depth={String(Math.min(2, entry.depth))}
            data-current={current === entry.chapterIndex ? '' : undefined}
            title={entry.title}
            aria-current={current === entry.chapterIndex ? 'true' : undefined}
            onClick={() => onSelect(entry.chapterIndex)}
          >
            {entry.title === '' ? `#${entry.chapterIndex + 1}` : entry.title}
          </button>
        ))}
      </PanelShadow>
    </nav>
  )
}

/**
 * The character offset under a screen point, if it lands on chapter text.
 *
 * `caretRangeFromPoint` answers for the viewport, so the point is used as given;
 * a click on the page's padding reports a range whose container is the page
 * element rather than a text node, which `offsetOfPoint` still places at the
 * first character the element holds — which is what makes a click just left of
 * the first word open the note on it rather than do nothing.
 *
 * @param map - the chapter's offset map.
 * @param page - the element holding the chapter's markup.
 * @param x - the click's viewport x.
 * @param y - the click's viewport y.
 */
function caretPoint(map: TextMap, page: HTMLElement, x: number, y: number): number | null {
  const range = document.caretRangeFromPoint(x, y)
  if (range === null) return null
  if (!page.contains(range.startContainer)) return null
  return offsetOfPoint(map, range.startContainer, range.startOffset)
}

/**
 * Take the notes a write folded into another one out of a list.
 *
 * The Host merges a mark written over a passage that already carries one, and
 * answers with the ids it absorbed. Those records are gone from the store, so a
 * page that kept them would draw a mark nothing can open and offer a delete that
 * cannot be performed.
 *
 * @param notes - the notes on screen.
 * @param dropped - the ids the write absorbed, if the answer named any.
 */
function withoutNotes(notes: NoteView[], dropped: readonly string[] | undefined): NoteView[] {
  if (dropped === undefined || dropped.length === 0) return notes
  return notes.filter((note) => !dropped.includes(note.id))
}

/**
 * Put one written note into a list, replacing the record it updates.
 *
 * @param notes - the notes on screen.
 * @param written - the note the Host just wrote.
 */
function replaceNote(notes: NoteView[], written: NoteView): NoteView[] {
  const at = notes.findIndex((note) => note.id === written.id)
  if (at < 0) return [...notes, written]
  const next = [...notes]
  next[at] = written
  return next
}
