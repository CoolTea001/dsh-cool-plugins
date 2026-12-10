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
import { PanelShadow, Toast, Tooltip, useDismissOnOutsidePointer } from '@dsh-cool/ui'
import {
  fetchNotes,
  readChapter,
  removeNote as deleteNote,
  saveNote,
  saveProgress,
  type BookSummary,
  type NoteAnchor,
  type NoteKind,
  type NoteView,
  type OutlineEntry,
} from './api.js'
import { blockBookAuxClick, followBookLink, scrollToFragment } from './links.js'
import { FONT_SIZES, type Preferences } from './preferences.js'
import type { Translate } from './locales.js'
import { PAGE_CLASS, READING_SHADE_SIZE } from './styles.js'
import { boxOfOffset, buildRawTextMap, buildTextMap, offsetAtViewportTop, offsetOfPoint, type TextMap } from './text-map.js'
import { clearNotes, noteAtOffset, paintNotes } from './highlights.js'
import { clearSelection, readSelection, type SelectionRead } from './selection.js'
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
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const dockRef = useRef<HTMLDivElement | null>(null)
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
        {tocOpen ? (
          <TocPanel
            t={t}
            outline={outline}
            current={chapter === null ? null : chapter.index}
            onSelect={selectChapter}
          />
        ) : null}

        <div className="dsh-cr-bar" role="toolbar" aria-label={t('reader.toolbar')}>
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
        </div>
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

/** A hairline between two groups of dock controls. */
function BarSeparator(): JSX.Element {
  return <span className="dsh-cr-bar-sep" aria-hidden="true" />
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
