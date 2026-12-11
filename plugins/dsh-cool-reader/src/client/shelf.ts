/**
 * The shelf's order and its three states, as pure functions.
 *
 * The rule is one sentence — the book opened last comes first, and everything
 * after it is grouped reading, then unread, then finished — but it is written
 * here rather than inside the grid so that the tabs, the counts and the order
 * cannot each grow their own version of it.
 *
 * The state a book is in comes from `statusOf` in the shared contract: the Host
 * derives it from the record, the page only draws it.
 */

import { statusOf, type BookStatus, type BookSummary } from '../shared/contract.js'
import type { MessageKey } from './locales.js'

/** The shelf's tabs: every book, then the three states. */
export type ShelfTab = 'all' | BookStatus

/**
 * The tabs in drawing order.
 *
 * `all` first, then the three states in the order they are read: what is being
 * read, what has not been started, what is done. The row itself then explains
 * how the shelf is sorted, without a second line saying so.
 */
export const SHELF_TABS: readonly ShelfTab[] = ['all', 'reading', 'unread', 'finished']

/** The label each tab draws. */
export const SHELF_TAB_LABEL: Readonly<Record<ShelfTab, MessageKey>> = {
  all: 'library.status.all',
  reading: 'library.status.reading',
  unread: 'library.status.unread',
  finished: 'library.status.finished',
}

/**
 * What an empty tab says.
 *
 * `all` is never drawn empty: the page answers an empty library with the import
 * invitation before this is reached. It is listed anyway so the table is total,
 * and it repeats that invitation's first line.
 */
export const TAB_EMPTY: Readonly<Record<ShelfTab, MessageKey>> = {
  all: 'library.empty.title',
  reading: 'library.empty.reading',
  unread: 'library.empty.unread',
  finished: 'library.empty.finished',
}

/**
 * Where a group sits in the order. Lower comes first.
 *
 * `all` has no rank of its own: it admits every book, so there is nothing to
 * group it by, and it is never looked up here.
 */
const GROUP_RANK: Readonly<Record<BookStatus, number>> = {
  reading: 0,
  unread: 1,
  finished: 2,
}

/**
 * How many books each tab would show.
 *
 * Counted over the books the search admits, not the whole library: a tab that
 * reads 3 while the search excludes them is a tab whose result is an empty page.
 * That is the same rule the notes page's filter pills follow.
 *
 * @param books - the books the search is showing.
 * @returns one count per tab, with `all` being the total.
 */
export function countByTab(books: readonly BookSummary[]): Record<ShelfTab, number> {
  const counts: Record<ShelfTab, number> = { all: books.length, reading: 0, unread: 0, finished: 0 }
  for (const book of books) counts[statusOf(book)] += 1
  return counts
}

/**
 * Order the shelf the way its tabs promise.
 *
 * The book opened last is pinned first whatever state it is in — a reader who
 * just put a finished book down still expects it under their thumb — and the
 * rest follow their group: reading, then unread, then finished. Inside a group
 * the order the Host sent is kept, which is already most-recently-opened first,
 * so this sorts by group rank only and relies on `Array#sort` being stable (it
 * is, by spec).
 *
 * @param books - the books to order, in the Host's order.
 * @returns a new array; the input is not reordered.
 */
export function orderShelf(books: readonly BookSummary[]): BookSummary[] {
  if (books.length <= 1) return [...books]

  let pinned: BookSummary | null = null
  for (const book of books) {
    // A missing `openedAt` is a book never opened, which cannot be "the one I
    // was last reading" — it is not pinned, and its own group is where it sits.
    if (typeof book.openedAt !== 'string' || book.openedAt === '') continue
    if (pinned === null || book.openedAt > (pinned.openedAt ?? '')) pinned = book
  }

  const rest = pinned === null ? [...books] : books.filter((book) => book !== pinned)
  rest.sort((left, right) => GROUP_RANK[statusOf(left)] - GROUP_RANK[statusOf(right)])
  return pinned === null ? rest : [pinned, ...rest]
}
