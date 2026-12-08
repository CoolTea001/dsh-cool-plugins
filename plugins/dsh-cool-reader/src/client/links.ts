/**
 * What a link inside a book is allowed to do.
 *
 * A chapter keeps the publisher's `href`s, and most of them point at another
 * file inside the archive (`index_split_057.html#filepos12`): inside an EPUB
 * they were navigation between the book's own sections. Rendered in this app
 * they resolved against the app's document instead, and the shell only refuses a
 * navigation that leaves its origin — a same-origin one is allowed to load. So a
 * click on one of them navigated the whole window to an address nothing serves,
 * and the reader was left on a blank page with no way back.
 *
 * Nothing in a book may navigate this window. The importer already turned the
 * links it could resolve into `data-dsh-chapter` markers; what is left arrives
 * here and gets one of three outcomes:
 *
 * - a marker means another chapter of this book, which the view loads (and a
 *   fragment scrolls to the element it names);
 * - a bare fragment scrolls within the chapter on screen;
 * - an address that leaves the app is handed to the system browser.
 *
 * Anything else — a link into a part of the archive this reader does not store
 * as a chapter — is inert rather than guessed at.
 */

/** The part of a pointer event this needs, shared by React's and the DOM's. */
export interface LinkEvent {
  target: EventTarget | null
  defaultPrevented: boolean
  preventDefault: () => void
}

/** Schemes that leave the app rather than addressing its own document. */
const EXTERNAL_SCHEMES = new Set(['http:', 'https:', 'mailto:'])

/** Gap left above a fragment's element, in CSS pixels, matching the restore. */
const FRAGMENT_MARGIN = 8

/** The scheme of an absolute address, with its colon, or null for a relative one. */
function schemeOf(href: string): string | null {
  const match = /^([a-z][a-z0-9+.-]*):/iu.exec(href)
  return match === null ? null : `${(match[1] ?? '').toLowerCase()}:`
}

/**
 * Scroll the reading pane so the element named by a fragment sits at its top.
 *
 * The ids this looks for are the publisher's own (`filepos573029`), which the
 * sanitizer keeps on every allowed tag. A fragment nothing in the chapter
 * carries is ignored.
 *
 * @param page - the element holding the chapter's markup.
 * @param scroller - the pane that scrolls it.
 * @param fragment - the id, with any `#` removed and still percent-encoded.
 */
export function scrollToFragment(page: HTMLElement, scroller: HTMLElement, fragment: string): void {
  let id = fragment
  try {
    id = decodeURIComponent(fragment)
  } catch {
    // A malformed escape names nothing; the raw text is the better guess.
  }
  // A link to a chapter with no fragment means that chapter's beginning.
  if (id === '') {
    scroller.scrollTop = 0
    return
  }
  // Matched by walking rather than with an `[id="..."]` selector: an id is
  // arbitrary text, and quoting it into a selector is a syntax error waiting for
  // the first quote in a publisher's markup.
  const element = [...page.querySelectorAll<HTMLElement>('[id]')].find((node) => node.id === id)
  if (element === undefined) return
  const base = scroller.getBoundingClientRect()
  scroller.scrollTop += element.getBoundingClientRect().top - base.top - FRAGMENT_MARGIN
}

/** What the view does with a link that names another chapter of this book. */
export type ChapterLinkHandler = (chapterIndex: number, fragment: string) => void

/** Whether an event's target is a link inside the rendered chapter. */
export function isBookLink(event: LinkEvent, page: HTMLElement | null): boolean {
  if (page === null) return false
  const target = event.target
  if (!(target instanceof Element)) return false
  const anchor = target.closest('a')
  // A link belonging to the shell rather than to the book is none of this
  // module's business, and the dock and the title sit outside `page`.
  return anchor !== null && page.contains(anchor)
}

/**
 * Swallow a middle click on a link inside the rendered chapter.
 *
 * A middle click never fires `click`, so {@link followBookLink} cannot see it,
 * and the browser's own answer is a new tab on an address this app does not
 * serve. There is nothing useful to do with one, so it does nothing.
 */
export function blockBookAuxClick(event: LinkEvent, page: HTMLElement | null): void {
  if (event.defaultPrevented || !isBookLink(event, page)) return
  event.preventDefault()
}

/**
 * Handle a pointer activation of a link inside the rendered chapter.
 *
 * @param event - the click, from React or from the DOM.
 * @param page - the element holding the chapter's markup.
 * @param scroller - the pane that scrolls it.
 * @param onChapter - loads another chapter, optionally at a fragment.
 */
export function followBookLink(
  event: LinkEvent,
  page: HTMLElement | null,
  scroller: HTMLElement | null,
  onChapter: ChapterLinkHandler,
): void {
  if (page === null || event.defaultPrevented || !isBookLink(event, page)) return
  const anchor = (event.target as Element).closest('a') as HTMLAnchorElement

  // Every branch below ends in this, so it is taken first: whatever the href
  // turns out to be, the browser's own navigation must not run.
  event.preventDefault()

  const chapter = Number.parseInt(anchor.getAttribute('data-dsh-chapter') ?? '', 10)
  const href = (anchor.getAttribute('href') ?? '').trim()
  const hash = href.indexOf('#')
  const fragment = href.startsWith('#') ? href.slice(1) : hash >= 0 ? href.slice(hash + 1) : ''

  if (Number.isInteger(chapter)) {
    onChapter(chapter, fragment)
    return
  }

  if (href === '' || href === '#') {
    if (scroller !== null) scroller.scrollTop = 0
    return
  }

  const scheme = schemeOf(href)
  if (scheme === null) {
    // A relative href addresses a file the importer could not map to a chapter,
    // so only its fragment can mean anything here.
    if (hash >= 0 && scroller !== null) scrollToFragment(page, scroller, fragment)
    return
  }

  if (!EXTERNAL_SCHEMES.has(scheme)) return
  // `noopener` keeps the opened page from touching this window; the desktop
  // shell denies the window itself and opens the address in the system browser.
  window.open(href, '_blank', 'noopener,noreferrer')
}
