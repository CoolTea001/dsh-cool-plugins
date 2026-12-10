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
export declare function localDay(at: Date): string;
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
export declare function trackReading(bookId: string, chapterOf: () => number): () => void;
//# sourceMappingURL=session.d.ts.map