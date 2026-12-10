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

import {
  MAX_SESSION_MS,
  isDayKey,
  type ReadingDay,
  type ReadingSession,
  type SessionDraft,
  type StatsPayload,
} from '../shared/contract.js'
import { readJson, writeFileAtomic } from './files.js'
import { bookExists, isBookId, listBooks } from './library.js'
import { readNotes } from './notes.js'
import { readingPath } from './paths.js'

/** What `reading.json` stores. */
interface ReadingFile {
  /** The shape this document was written in, so a later version can migrate it. */
  version: number
  sessions: ReadingSession[]
}

/** The version this module writes. */
const READING_FILE_VERSION = 1

/**
 * How close two reports have to be to count as one session, in milliseconds.
 *
 * The page flushes every minute while a reader keeps reading, so the ordinary
 * case is a report that begins where the last one ended. A gap longer than this
 * is a reader who put the book down, and beginning a new row there is what makes
 * the history readable rather than one span per day.
 */
const MERGE_GAP_MS = 5 * 60 * 1000

/**
 * How far back the store keeps sessions, in days.
 *
 * A year of statistics needs a year of rows; the margin past it covers a reader
 * whose clock is a few days behind the Host's. Older sessions are dropped on
 * write rather than by a sweep, so a library that is never read costs nothing.
 */
const RETENTION_DAYS = 400

/** The tail of each book's session queue, keyed by book id. */
const sessionQueues = new Map<string, Promise<unknown>>()

/**
 * Read one book's sessions, oldest first.
 *
 * A document that is missing, unreadable or written in a shape this version does
 * not know reads as "no sessions": the alternative is a statistics page that
 * fails to draw because one book in the library carries a bad record.
 *
 * @param bookId - the book to read.
 */
export async function readSessions(bookId: string): Promise<ReadingSession[]> {
  if (!isBookId(bookId)) return []
  const file = await readJson<ReadingFile>(readingPath(bookId))
  if (file === null || file.version !== READING_FILE_VERSION || !Array.isArray(file.sessions)) return []
  const sessions: ReadingSession[] = []
  for (const value of file.sessions) {
    const session = sessionOf(value)
    if (session !== null) sessions.push(session)
  }
  return sessions.sort((left, right) => left.startedAt.localeCompare(right.startedAt))
}

/**
 * Read one stored session, or null when it is not one this version wrote.
 *
 * @param value - one entry from the document.
 */
function sessionOf(value: unknown): ReadingSession | null {
  if (value === null || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (!isDayKey(record.day)) return null
  if (typeof record.startedAt !== 'string' || typeof record.endedAt !== 'string') return null
  if (typeof record.activeMs !== 'number' || !Number.isFinite(record.activeMs) || record.activeMs <= 0) return null
  if (!Number.isInteger(record.chapterIndex)) return null
  return {
    day: record.day,
    startedAt: record.startedAt,
    endedAt: record.endedAt,
    activeMs: Math.min(record.activeMs, MAX_SESSION_MS),
    chapterIndex: record.chapterIndex as number,
  }
}

/**
 * Run one read-modify-write of a book's sessions with no other one interleaved.
 *
 * The same shape `withMeta` and `withNotes` use, per book, for the same reason:
 * two reports arriving together would each read the document before the other
 * wrote it, and the later write would silently drop the earlier session.
 *
 * @param bookId - the book to lock.
 * @param run - receives the current sessions and changes them in place.
 */
async function withSessions<T>(bookId: string, run: (sessions: ReadingSession[]) => T): Promise<T | null> {
  if (!isBookId(bookId)) return null
  const previous = sessionQueues.get(bookId) ?? Promise.resolve()
  const work = previous.then(async () => {
    const sessions = await readSessions(bookId)
    const result = run(sessions)
    const file: ReadingFile = { version: READING_FILE_VERSION, sessions }
    await writeFileAtomic(readingPath(bookId), JSON.stringify(file))
    return result
  })
  const guard = work.catch(() => null)
  sessionQueues.set(bookId, guard)
  try {
    return await work
  } finally {
    if (sessionQueues.get(bookId) === guard) sessionQueues.delete(bookId)
  }
}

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
export async function recordSession(draft: SessionDraft): Promise<boolean> {
  if (!isBookId(draft.bookId)) return false
  // The book has to still be in the library. Writing the file anyway would
  // create a book directory with no `meta.json`: the shelf would skip it, so the
  // session would be invisible to the statistics while sitting on disk forever.
  // This is what a page reports against a book removed in another window.
  if (!(await bookExists(draft.bookId))) return false
  if (!isDayKey(draft.day)) return false
  const activeMs = draft.activeMs
  if (!Number.isFinite(activeMs) || activeMs <= 0) return false
  const startedAt = Date.parse(draft.startedAt)
  const endedAt = Date.parse(draft.endedAt)
  if (Number.isNaN(startedAt) || Number.isNaN(endedAt)) return false

  const session: ReadingSession = {
    day: draft.day,
    startedAt: new Date(startedAt).toISOString(),
    endedAt: new Date(Math.max(startedAt, endedAt)).toISOString(),
    activeMs: Math.min(activeMs, MAX_SESSION_MS),
    chapterIndex: Number.isInteger(draft.chapterIndex) ? Math.max(0, draft.chapterIndex) : 0,
  }

  const written = await withSessions(draft.bookId, (sessions) => {
    const last = sessions[sessions.length - 1]
    if (last !== undefined && mergeable(last, session)) {
      last.endedAt = session.endedAt
      last.activeMs = Math.min(last.activeMs + session.activeMs, MAX_SESSION_MS)
      last.chapterIndex = session.chapterIndex
    } else {
      sessions.push(session)
    }
    prune(sessions, session.day)
  })
  return written !== null
}

/**
 * Whether a report continues the session before it.
 *
 * @param last - the newest stored session.
 * @param next - the one being appended.
 */
function mergeable(last: ReadingSession, next: ReadingSession): boolean {
  if (last.day !== next.day) return false
  const gap = Date.parse(next.startedAt) - Date.parse(last.endedAt)
  if (gap > MERGE_GAP_MS) return false
  return last.activeMs + next.activeMs <= MAX_SESSION_MS
}

/**
 * Drop the sessions older than the retention window.
 *
 * Anchored to the day just written rather than to the Host's clock: the report
 * carries the reader's own date, and pruning against a clock a day ahead would
 * cut the very day being appended.
 *
 * @param sessions - the book's sessions, oldest first.
 * @param today - the day of the session just added.
 */
function prune(sessions: ReadingSession[], today: string): void {
  const cutoff = new Date(`${today}T00:00:00Z`)
  cutoff.setUTCDate(cutoff.getUTCDate() - RETENTION_DAYS)
  const oldest = cutoff.toISOString().slice(0, 10)
  let first = 0
  while (first < sessions.length && sessions[first]!.day < oldest) first += 1
  if (first > 0) sessions.splice(0, first)
}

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
export async function readStats(): Promise<StatsPayload> {
  const books = await listBooks()
  const perDay = new Map<string, number>()

  for (const book of books) {
    const sessions = await readSessions(book.id)
    for (const session of sessions) {
      perDay.set(session.day, (perDay.get(session.day) ?? 0) + session.activeMs)
    }
  }

  const days: ReadingDay[] = [...perDay.entries()]
    .map(([day, ms]) => ({ day, ms }))
    .sort((left, right) => left.day.localeCompare(right.day))
  return { ok: true, days }
}
