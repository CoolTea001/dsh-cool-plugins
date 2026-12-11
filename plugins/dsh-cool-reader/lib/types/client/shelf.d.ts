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
import { type BookStatus, type BookSummary } from '../shared/contract.js';
import type { MessageKey } from './locales.js';
/** The shelf's tabs: every book, then the three states. */
export type ShelfTab = 'all' | BookStatus;
/**
 * The tabs in drawing order.
 *
 * `all` first, then the three states in the order they are read: what is being
 * read, what has not been started, what is done. The row itself then explains
 * how the shelf is sorted, without a second line saying so.
 */
export declare const SHELF_TABS: readonly ShelfTab[];
/** The label each tab draws. */
export declare const SHELF_TAB_LABEL: Readonly<Record<ShelfTab, MessageKey>>;
/**
 * What an empty tab says.
 *
 * `all` is never drawn empty: the page answers an empty library with the import
 * invitation before this is reached. It is listed anyway so the table is total,
 * and it repeats that invitation's first line.
 */
export declare const TAB_EMPTY: Readonly<Record<ShelfTab, MessageKey>>;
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
export declare function countByTab(books: readonly BookSummary[]): Record<ShelfTab, number>;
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
export declare function orderShelf(books: readonly BookSummary[]): BookSummary[];
//# sourceMappingURL=shelf.d.ts.map