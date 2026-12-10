/**
 * The reading timer: how long a reader actually spent in a book.
 *
 * The Host stores the reading position, and a position cannot answer "how long
 * did I read this week" — it is overwritten on every page turn and says nothing
 * about the time between two of them. So time is measured here, where the page
 * is, and appended to the book's history as a session.
 *
 * What counts as reading is the whole design question, and three rules answer
 * it:
 *
 * 1. **Visible.** A book left open in a background tab is not being read. The
 *    timer stops the moment the document is hidden and resumes on the way back,
 *    so switching tabs mid-chapter is not counted as time with the book.
 * 2. **Active.** A reader who walks away leaves a page that still reports
 *    `visible`, and a timer that trusted visibility alone would credit a whole
 *    afternoon of housework to a chapter. The timer only counts intervals that
 *    follow an interaction within {@link IDLE_MS}, and a gap longer than that is
 *    dropped rather than capped: the reader was not there.
 * 3. **Reported as its own session.** A stretch is flushed every
 *    {@link FLUSH_MS} and on every hide or page close, so a crash or a killed tab
 *    loses at most the last minute. The Host folds consecutive reports into one
 *    row, which is what keeps the store a record of reading rather than a log of
 *    the reporting interval.
 *
 * The day a session belongs to is computed from this machine's clock, never from
 * the Host's: "what did I read on Tuesday" is a question about the reader's own
 * calendar, and a reader east of the Host would otherwise lose their evenings to
 * the previous day.
 */

import { saveSession } from './api.js'

/**
 * How often a running session is written, in milliseconds.
 *
 * One minute: the most a crash or a killed tab can lose, and few enough reports
 * that a long reading session is a handful of writes rather than a stream.
 */
const FLUSH_MS = 60_000

/**
 * How long after the last interaction the reader is still assumed to be reading,
 * in milliseconds.
 *
 * Measured against a page of prose: a reader on a long paragraph may touch
 * nothing for a couple of minutes while their eyes move, so the window cannot be
 * seconds. Past this the likeliest explanation is that they left, and crediting
 * the interval would inflate every statistic the page draws.
 */
const IDLE_MS = 120_000

/**
 * How often the accumulated time is sampled, in milliseconds.
 *
 * The interval is not the precision of the measurement; it is how often the
 * active window is checked. A tick that lands inside an idle gap contributes
 * nothing, so the sampling only has to be frequent enough that a reader who
 * leaves mid-interval is noticed within a few seconds.
 */
const TICK_MS = 5_000

/**
 * The most time one tick may credit, in milliseconds.
 *
 * Twice {@link TICK_MS}: an ordinary tick covers one interval, and one that was
 * late by another interval is still the same reading. Anything longer is a clock
 * that stopped, and crediting that gap would invent reading that never happened.
 */
const MAX_TICK_CREDIT_MS = TICK_MS * 2

/** The events that mean the reader is present and interacting. */
const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const

/**
 * The reader's own calendar day, `YYYY-MM-DD`.
 *
 * Not `toISOString().slice(0, 10)`: that is the UTC date, and a reader in
 * Asia/Shanghai reading at 01:00 would have the session filed under the previous
 * day — the one error a calendar view cannot recover from, since the reading
 * itself was correctly recorded, only against the wrong square.
 *
 * @param at - the instant to name the day of.
 */
export function localDay(at: Date): string {
  const year = at.getFullYear()
  const month = String(at.getMonth() + 1).padStart(2, '0')
  const day = String(at.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Time one visit to a book.
 *
 * The returned function stops the timer and reports what it has not yet
 * reported. It is idempotent: the reading view calls it from a cleanup and the
 * page calls it again on `pagehide`, and the second call must not send a session
 * made of nothing.
 *
 * @param bookId - the book being read.
 * @param chapterOf - the chapter on screen at the moment of a report.
 * @returns the stop function.
 */
export function trackReading(bookId: string, chapterOf: () => number): () => void {
  /** Milliseconds counted since the session currently being reported began. */
  let activeMs = 0
  /** When the session currently being reported began. */
  let startedAt = new Date()
  /** The last moment the reader did something, in epoch milliseconds. */
  let lastActivity = Date.now()
  /** The last tick, or the last time the timer was resumed. */
  let lastTick = Date.now()
  let running = true

  const markActive = (): void => {
    lastActivity = Date.now()
  }

  /** Whether the interval that just ended is one the reader was there for. */
  const counting = (): boolean => document.visibilityState === 'visible' && Date.now() - lastActivity <= IDLE_MS

  /**
   * Account for the time since the last tick.
   *
   * `lastTick` advances whether or not the interval counted, which is what makes
   * an idle gap cost nothing: a reader coming back is credited from the tick that
   * saw them, never from the moment they left.
   *
   * @returns whether the tick arrived at the cadence it was scheduled at.
   */
  const tick = (): boolean => {
    const now = Date.now()
    const elapsed = now - lastTick
    // A tick this late means the clock stopped under the page — a machine asleep
    // with the book open, or a tab the browser froze. The span is not reading,
    // and it must not be folded into the session that was running either: a night
    // of sleep would be filed as one sitting ending the next morning.
    if (elapsed > IDLE_MS) {
      lastTick = now
      return false
    }
    if (counting()) activeMs += Math.min(elapsed, MAX_TICK_CREDIT_MS)
    lastTick = now
    return true
  }

  /**
   * Report the time counted so far, and begin a new session.
   *
   * A session with no counted time is not sent at all: the page reports what it
   * measured, and an empty report is a request whose only possible answer is a
   * no-op.
   *
   * @param beacon - whether to send it in a form that survives the page going
   *   away, which `fetch` only does when asked to keep the request alive.
   * @param until - when the session ended, for a flush that is closing a stretch
   *   the clock can no longer measure. Defaults to now.
   */
  const flush = (beacon: boolean, until?: Date): void => {
    const endedAt = until ?? new Date()
    if (activeMs <= 0) {
      startedAt = endedAt
      return
    }
    const draft = {
      bookId,
      day: localDay(startedAt),
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      activeMs: Math.round(activeMs),
      chapterIndex: chapterOf(),
    }
    activeMs = 0
    startedAt = endedAt
    void saveSession(draft, beacon)
  }

  const interval = setInterval(() => {
    // The instant the clock was last trusted, captured before the tick moves it:
    // a late tick closes the running session there rather than at the new value.
    const trustedUntil = new Date(lastTick)
    if (!tick()) {
      flush(false, trustedUntil)
      startedAt = new Date()
      lastActivity = Date.now()
      return
    }
    if (Date.now() - startedAt.getTime() >= FLUSH_MS) flush(false)
  }, TICK_MS)

  for (const name of ACTIVITY_EVENTS) {
    // Passive: these are read for their timing only, and a page of prose has no
    // interest in a listener that could block a scroll frame.
    window.addEventListener(name, markActive, { passive: true })
  }

  /**
   * A hidden page stops being read, but its time so far is real and is reported
   * before the clock stops. Restarting on the way back begins a new session
   * rather than a continuation: the gap while away is not reading.
   */
  const onVisibility = (): void => {
    if (document.visibilityState === 'hidden') {
      tick()
      flush(true)
      running = false
      return
    }
    lastTick = Date.now()
    lastActivity = Date.now()
    running = true
  }

  /** The page is going away; report the tail in a request the browser keeps. */
  const onPageHide = (): void => {
    flush(true)
  }

  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pagehide', onPageHide)

  return () => {
    if (!running) {
      // Already flushed by the hide; only the listeners are left to remove.
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      clearInterval(interval)
      for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, markActive)
      return
    }
    flush(false)
    running = false
    clearInterval(interval)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', onPageHide)
    for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, markActive)
  }
}
