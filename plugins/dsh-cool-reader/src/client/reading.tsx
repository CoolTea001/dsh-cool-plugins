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
import { PanelShadow, Tooltip, useDismissOnOutsidePointer } from '@dsh-cool/ui'
import { readChapter, saveProgress, type BookSummary, type OutlineEntry } from './api.js'
import { blockBookAuxClick, followBookLink, scrollToFragment } from './links.js'
import { FONT_SIZES, type Preferences } from './preferences.js'
import type { Translate } from './locales.js'
import { PAGE_CLASS, READING_SHADE_SIZE } from './styles.js'

/** Props the reading view takes from the page that owns it. */
export interface ReadingViewProps {
  t: Translate
  book: BookSummary
  outline: OutlineEntry[]
  preferences: Preferences
  onPreferences: (next: Preferences) => void
  onBack: () => void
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
  const { t, book, outline, preferences, onPreferences, onBack } = props

  const [chapter, setChapter] = useState<LoadedChapter | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  // How far into the chapter the viewport is, as a share of its scrollable
  // height. It is read off the rendered page rather than stored, because it is a
  // property of this window at this font size.
  const [progress, setProgress] = useState(0)
  const [tocOpen, setTocOpen] = useState(false)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const dockRef = useRef<HTMLDivElement | null>(null)
  /** The chapter a restored offset still has to be applied to. */
  const pendingRestore = useRef<{ index: number; offset: number } | null>(
    book.progress === null ? null : { index: book.progress.chapterIndex, offset: book.progress.offset },
  )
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
    void load(firstChapter, restore !== null && restore.index === firstChapter ? restore.offset : undefined)
    // The first load is tied to the book, not to every later change of position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id, firstChapter])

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
      if (target === null) return
      const rect = bandAtOffset(page, target.offset)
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
   * The offset is turned into a scroll position by walking the rendered text
   * nodes with a `TreeWalker`, the same way an annotation will later be placed:
   * offsets in, DOM ranges out.
   */
  useLayoutEffect(() => {
    if (chapter === null) return
    const scroller = scrollerRef.current
    const page = pageRef.current
    const fragment = pendingFragment.current
    if (fragment !== null && fragment.index === chapter.index) {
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
        if (scroller !== null && page !== null && pending.offset > 0) {
          const rect = bandAtOffset(page, pending.offset)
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
    const page = pageRef.current
    if (scroller === null || page === null) return
    const offset = offsetAtViewportTop(scroller, page)
    void saveProgress(book.id, chapter.index, offset)
  }, [book.id, chapter])

  const onScroll = useCallback((): void => {
    if (chapter === null) return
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

  // A new font size or line height rewrites the page's height, so a scroll
  // position in pixels is not the same place any more. The offset is captured
  // before the reflow and put back under the top edge afterwards.
  useLayoutEffect(() => {
    const offset = anchorAfterReflow.current
    anchorAfterReflow.current = null
    if (offset === null) return
    const scroller = scrollerRef.current
    const page = pageRef.current
    if (scroller === null || page === null) return
    const rect = bandAtOffset(page, offset)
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
    const page = pageRef.current
    if (scroller !== null && page !== null) {
      anchorAfterReflow.current = offsetAtViewportTop(scroller, page)
    }
    onPreferences({ ...preferences, fontSize: nextSize })
  }, [onPreferences, preferences])

  const style = {
    '--dsh-cr-font-size': `${preferences.fontSize}px`,
    '--dsh-cr-line-height': String(preferences.lineHeight),
  } as React.CSSProperties

  const fontIndex = FONT_SIZES.indexOf(preferences.fontSize)
  const fontSizeIndex = fontIndex < 0 ? 2 : fontIndex

  return (
    <div className="dsh-cr-reader">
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
              onClick={(event) => followBookLink(event, pageRef.current, scrollerRef.current, followChapterLink)}
              // A middle click never fires `click`, so it would open the
              // publisher's unserved address in a new tab instead.
              onAuxClick={(event) => blockBookAuxClick(event, pageRef.current)}
              // The chapter was sanitized on the Host against this plugin's
              // allowlist: no script, style, event handler or foreign scheme
              // survives that pass, which is what makes this assignment safe.
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        )}
      </PanelShadow>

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
 * The element containing the character at `offset` in a chapter's text, and how
 * far into that element's own text the offset falls.
 *
 * The chapter's text was projected from its markup on the Host by the same rule
 * this walk applies, so counting text nodes here lands on the same character.
 *
 * The offset is carried to the character, not to the element: a whole chapter in
 * one paragraph is ordinary, and an element-granular position would call every
 * scroll inside it "the top".
 */
function pointAtOffset(root: HTMLElement, offset: number): { node: Text; at: number } | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let seen = 0
  let node = walker.nextNode()
  while (node !== null) {
    const length = node.textContent?.length ?? 0
    if (seen + length >= offset) {
      return { node: node as Text, at: Math.min(length, Math.max(0, offset - seen)) }
    }
    seen += length
    node = walker.nextNode()
  }
  return null
}

/**
 * The box of the single character at `offset`.
 *
 * A range rather than an element's box, because the question is where one
 * character sits — an element's box says where the paragraph starts.
 *
 * @param root - the rendered page.
 * @param offset - a character offset into the chapter's text.
 */
function bandAtOffset(root: HTMLElement, offset: number): DOMRect | null {
  const point = pointAtOffset(root, offset)
  if (point === null) return null
  const range = document.createRange()
  range.setStart(point.node, point.at)
  // A range covering no characters has no box of its own, so the end is taken
  // one character past the start — except at the very end of a text node, where
  // there is no such character and the start alone is the box.
  range.setEnd(point.node, Math.min(point.node.length, point.at + 1))
  const rect = range.getBoundingClientRect()
  if (rect.height === 0 && rect.width === 0) {
    const element = point.node.parentElement
    return element === null ? null : element.getBoundingClientRect()
  }
  return rect
}

/**
 * The character offset of the first character visible at the scroll port's top.
 *
 * This is the inverse of {@link pointAtOffset}, and it is exact rather than
 * per-element: the text node crossing the top edge is found first, then the
 * character inside it by bisection over ranges, because a paragraph can be the
 * whole screen and its start is usually scrolled well out of sight.
 *
 * The predicate measures the line a character sits on, so the range it tests
 * ends *after* that character: a range ending at `mid` covers the lines up to
 * character `mid - 1` and answers for the previous line, which lands the reported
 * position one line too far down — measured as a restore that jumped a line
 * ahead on every return.
 *
 * A node whose own text has no box is skipped. An EPUB's markup arrives with the
 * whitespace between its tags, so a chapter opens with a run of `\n` nodes that
 * lay out at the origin with a zero-height rect: their `bottom` (0) satisfies
 * `>= base.top` (0), and taking the first of them reported offset 0 no matter
 * how far down the reader had scrolled — which is why a real book always resumed
 * at the top of its chapter while a whitespace-free fixture resumed correctly.
 */
function offsetAtViewportTop(scroller: HTMLElement, page: HTMLElement): number {
  const base = scroller.getBoundingClientRect()
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT)
  let seen = 0
  let node = walker.nextNode()
  while (node !== null) {
    const length = node.textContent?.length ?? 0
    // A whole-node range is enough to know whether this node is above the fold:
    // its bottom edge is the bottom of its last line. A zero-height box means
    // the node drew nothing, so it can neither hold nor hide a character.
    const whole = document.createRange()
    whole.selectNodeContents(node)
    const box = whole.getBoundingClientRect()
    if (box.height > 0 && box.bottom >= base.top) {
      // "The line containing character `i` has reached the top edge" is monotone
      // in `i`, so the first such `i` is a lower bound over `[0, length - 1]`.
      let low = 0
      let high = length - 1
      while (low < high) {
        const mid = (low + high) >> 1
        const range = document.createRange()
        range.setStart(node, 0)
        range.setEnd(node, mid + 1)
        if (range.getBoundingClientRect().bottom >= base.top) high = mid
        else low = mid + 1
      }
      return seen + low
    }
    seen += length
    node = walker.nextNode()
  }
  return seen
}
