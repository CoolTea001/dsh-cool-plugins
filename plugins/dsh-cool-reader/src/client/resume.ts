/**
 * Which book the Reader was last showing.
 *
 * The panel is unmounted whenever the reader switches to another page, so this
 * is the one piece of the page's own state that has to be written down: where
 * they were *inside* a book is the Host's record (see `ReadingProgress`), but
 * *which* book was open is a property of this reader on this machine.
 *
 * It lives in `localStorage` for the same reason the preferences do, and under
 * the same rule: a write that fails costs the restore, never a book.
 */

/** Where the open book's id is remembered. */
const OPEN_BOOK_KEY = 'dsh.cool-reader.open-book.v1'

/** The book the Reader was last showing, or null when it was showing the shelf. */
export function readOpenBookId(): string | null {
  try {
    const raw = localStorage.getItem(OPEN_BOOK_KEY)
    return raw === null || raw === '' ? null : raw
  } catch {
    return null
  }
}

/** Remember the book that is open, or null once the shelf is what is showing. */
export function writeOpenBookId(id: string | null): void {
  try {
    if (id === null) localStorage.removeItem(OPEN_BOOK_KEY)
    else localStorage.setItem(OPEN_BOOK_KEY, id)
  } catch {
    // See the doc comment: nothing here may stop a reader from reading.
  }
}
