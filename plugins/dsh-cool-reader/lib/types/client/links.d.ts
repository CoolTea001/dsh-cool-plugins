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
    target: EventTarget | null;
    defaultPrevented: boolean;
    preventDefault: () => void;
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
export declare function scrollToFragment(page: HTMLElement, scroller: HTMLElement, fragment: string): void;
/** What the view does with a link that names another chapter of this book. */
export type ChapterLinkHandler = (chapterIndex: number, fragment: string) => void;
/** Whether an event's target is a link inside the rendered chapter. */
export declare function isBookLink(event: LinkEvent, page: HTMLElement | null): boolean;
/**
 * Swallow a middle click on a link inside the rendered chapter.
 *
 * A middle click never fires `click`, so {@link followBookLink} cannot see it,
 * and the browser's own answer is a new tab on an address this app does not
 * serve. There is nothing useful to do with one, so it does nothing.
 */
export declare function blockBookAuxClick(event: LinkEvent, page: HTMLElement | null): void;
/**
 * Handle a pointer activation of a link inside the rendered chapter.
 *
 * @param event - the click, from React or from the DOM.
 * @param page - the element holding the chapter's markup.
 * @param scroller - the pane that scrolls it.
 * @param onChapter - loads another chapter, optionally at a fragment.
 */
export declare function followBookLink(event: LinkEvent, page: HTMLElement | null, scroller: HTMLElement | null, onChapter: ChapterLinkHandler): void;
//# sourceMappingURL=links.d.ts.map