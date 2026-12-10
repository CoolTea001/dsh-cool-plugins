/**
 * The reading-time store: one `reading.json` inside each book's directory.
 *
 * A session is a stretch of time the reader actually had a book in front of
 * them, and it is the one thing `meta.json` cannot answer. The position in it is
 * rewritten on every page turn, so the record says where the reader is and never
 * how long they took to get there; time has to be accumulated as it passes.
 *
 * Sessions are appended and never rewritten except to be folded into the one
 * before them, which is what keeps a day of reading from becoming a hundred rows
 * of one minute each. The store lives beside `notes.json` for the reason that
 * file gives: removing a book removes the time spent in it, and a book directory
 * copied to another machine carries its history with it.
 *
 * Two things this module deliberately does not do:
 *
 * 1. It does not parse instants into local days. The day a session belongs to
 *    arrives with the report, computed by the page from the reader's own clock:
 *    the Host may be in another time zone, and filing an evening's reading under
 *    the previous day is the one error a calendar view cannot recover from.
 * 2. It does not keep a cross-book index. The statistics are aggregated by
 *    walking the book directories, exactly as the shelf and the notes page do,
 *    so nothing on disk can disagree with what the page draws.
 */
import { type ReadingSession, type SessionDraft, type StatsPayload } from '../shared/contract.js';
/**
 * Read one book's sessions, oldest first.
 *
 * A document that is missing, unreadable or written in a shape this version does
 * not know reads as "no sessions": the alternative is a statistics page that
 * fails to draw because one book in the library carries a bad record.
 *
 * @param bookId - the book to read.
 */
export declare function readSessions(bookId: string): Promise<ReadingSession[]>;
/**
 * Append one session, folding it into the previous row when they are one stretch.
 *
 * The fold is what keeps the document small: a reader who sits with a book for
 * an hour reports ten times, and ten rows that each say "one minute" are a log
 * of the reporting interval rather than a record of the reading. A gap longer
 * than {@link MERGE_GAP_MS}, a different day, or a total that would pass
 * {@link MAX_SESSION_MS} all begin a new row instead.
 *
 * @param draft - the session as the page measured it.
 * @returns whether it was stored.
 */
export declare function recordSession(draft: SessionDraft): Promise<boolean>;
/**
 * Aggregate every book's sessions into the statistics page's answer.
 *
 * The walk is the shelf's own: one read per book directory. A library is a
 * handful of books and a few hundred sessions, so this is cheaper than keeping
 * an index that could fall out of step with the disk.
 *
 * Only sessions are read. The answer used to carry a note count as well, which
 * meant parsing every book's `notes.json` on each visit to draw one figure; that
 * figure is gone, and with it the walk over the notes.
 *
 * @returns per-day totals, oldest first.
 */
export declare function readStats(): Promise<StatsPayload>;
//# sourceMappingURL=stats.d.ts.map