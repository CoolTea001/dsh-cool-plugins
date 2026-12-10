/**
 * The statistics page: how much this reader has actually read, and when.
 *
 * It is a view of the Reader panel rather than a panel of its own, for the same
 * reason the notes page is: it is reached from the shelf and returns to it, and
 * a second sidebar row would put two entries for one plugin beside each other.
 *
 * Everything here is derived from one answer — the per-day totals — rather than
 * from a second question per block. The Host has already summed the sessions per
 * day, so the four period cards and the calendar are the same array read twice,
 * and a card can never disagree with the calendar about what happened on a day.
 *
 * The arithmetic is done in the reader's own calendar. A day key is `YYYY-MM-DD`
 * as the page wrote it at the time of reading, so "today" is a string comparison
 * against the local date and week boundaries are local midnights; a period built
 * from UTC would put a reader's Monday evening into the previous week.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { IconArrowLeft } from '@dsh-cool/icons'
import { Button, PanelShadow } from '@dsh-cool/ui'

import { fetchStats, type ReadingDay } from './api.js'
import { localDay } from './session.js'
import type { Translate } from './locales.js'

/** Props the Reader page hands the statistics view. */
export interface StatsViewProps {
  t: Translate
  onBack: () => void
}

/** What the page is showing. */
interface StatsState {
  loading: boolean
  error: string | null
  days: ReadingDay[]
}

/**
 * The windows the calendar may show, widest first, ending with the current week.
 *
 * A year is the shape this chart is read in, and it is also what the card row
 * above asks about. A narrow pane cannot hold 52 columns at a readable size — at
 * 460px each cell came out 5px — so the window steps down to whole quarters
 * rather than squeezing the year into squares nobody can read or hover.
 */
const HEATMAP_WINDOWS = [52, 26, 13] as const

/**
 * The smallest a calendar cell may be, in CSS pixels.
 *
 * Below about 11px a cell stops being a day: it cannot be pointed at, and a
 * four-step shade scale is not distinguishable in it. Measured on the page: a
 * 26-week window in a 382px card gives 11.8px cells and still reads as a grid,
 * which is why the bound sits just under that rather than at a round 12 — at 12
 * the same pane dropped to 13 weeks and the calendar grew to 26px cells, a
 * month of blocks where a week of days belongs.
 */
const MIN_CELL_PX = 11

/**
 * The largest a calendar cell may be, in CSS pixels.
 *
 * A year in 52 columns on a very wide pane came out at 26px squares, which read
 * as a table rather than as a calendar. The box is capped at the width that
 * keeps a cell at this size instead, so the grid stays a calendar and the
 * section simply does not stretch to the far edge.
 */
const MAX_CELL_PX = 20

/** The gap between cells and between columns, which the width has to absorb. */
const CELL_GAP_PX = 3

/** How many steps the calendar's shade scale has above "nothing read". */
const SHADE_LEVELS = 4

/** How far the list dissolves at an edge it continues past, in CSS pixels. */
const STATS_SHADE_SIZE = 28

/** The four periods the cards report, in reading order. */
const PERIODS = [
  { key: 'today', label: 'stats.period.today' },
  { key: 'week', label: 'stats.period.week' },
  { key: 'month', label: 'stats.period.month' },
  { key: 'year', label: 'stats.period.year' },
] as const

/**
 * Render the statistics page.
 *
 * @param props - the translate seat and the way back.
 */
export function StatsView({ t, onBack }: StatsViewProps): ReactElement {
  const [state, setState] = useState<StatsState>({ loading: true, error: null, days: [] })

  const refresh = useCallback(async (): Promise<void> => {
    const answer = await fetchStats()
    if (answer.ok === true) setState({ loading: false, error: null, days: answer.days })
    else setState({ loading: false, error: answer.error, days: [] })
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  /**
   * The day keys to the time read in them.
   *
   * A day with no time in it is left out rather than stored as zero. The Host
   * already omits those — a day only exists once a session has been written
   * against it — but a zero that did reach here would paint a cell at the
   * lightest shade, which says "some reading" about a day that had none.
   */
  const byDay = useMemo(() => {
    const map = new Map<string, number>()
    for (const entry of state.days) map.set(entry.day, (map.get(entry.day) ?? 0) + entry.ms)
    for (const [day, ms] of map) if (ms <= 0) map.delete(day)
    return map
  }, [state.days])

  /**
   * The time read since each period began.
   *
   * A period is a calendar boundary rather than a count of days back: "this
   * month" means the first of the month, and a reader on the 2nd who compares it
   * with a rolling 30 days would be reading two different questions.
   */
  const totals = useMemo(() => {
    const now = new Date()
    const today = startOfDay(now)
    const bounds = {
      today: localDay(today),
      week: localDay(startOfWeek(now)),
      month: localDay(new Date(now.getFullYear(), now.getMonth(), 1)),
      year: localDay(new Date(now.getFullYear(), 0, 1)),
    }
    const sums: Record<(typeof PERIODS)[number]['key'], number> = { today: 0, week: 0, month: 0, year: 0 }
    for (const [day, ms] of byDay) {
      // The keys sort as dates because they are zero-padded `YYYY-MM-DD`, which
      // is the whole reason the format was chosen for a bucket key.
      for (const period of PERIODS) {
        if (day >= bounds[period.key]) sums[period.key] += ms
      }
    }
    return sums
  }, [byDay])


  // The calendar's window follows the width it is drawn at. Measured rather than
  // read off a media query: the pane this page fills is set by the shell's
  // layout, and the same window size can give it very different widths.
  const [calendarWidth, setCalendarWidth] = useState(0)
  const calendarRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const element = calendarRef.current
    if (element === null) return
    const read = (): void => setCalendarWidth(element.clientWidth)
    read()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(read)
    observer.observe(element)
    return () => observer.disconnect()
  }, [state.loading])

  const weeks = useMemo(() => heatmapWeeks(weeksThatFit(calendarWidth)), [calendarWidth])

  /**
   * The tallest day inside the window, which is what the shade scale is relative
   * to. Read from the window rather than from the whole history: a year whose
   * busiest day has scrolled out of it would otherwise leave the calendar almost
   * white for the months still being drawn.
   *
   * A day after today is `null` in the grid — it has to keep its shape — and is
   * skipped here because it has no reading to scale against.
   */
  const peak = useMemo(() => {
    let tallest = 0
    for (const week of weeks) {
      for (const day of week.days) {
        if (day !== null) tallest = Math.max(tallest, byDay.get(day) ?? 0)
      }
    }
    return Math.max(1, tallest)
  }, [weeks, byDay])

  return (
    <>
      <header className="dsh-cr-header dsh-cr-header-notes">
        <div className="dsh-cr-column">
          <div className="dsh-cr-notes-head">
            <Button variant="outline" icon={<IconArrowLeft size={14} />} onClick={onBack}>
              {t('stats.back')}
            </Button>
          </div>
          <h1 className="dsh-cr-page-title">{t('stats.title')}</h1>
          <p className="dsh-cr-page-sub">{t('stats.description')}</p>
        </div>
      </header>

      {state.loading ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{t('stats.loading')}</div>
        </div>
      ) : state.error !== null ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-body">{state.error}</div>
        </div>
      ) : byDay.size === 0 ? (
        <div className="dsh-cr-empty">
          <div className="dsh-cr-empty-title">{t('stats.empty.title')}</div>
          <div className="dsh-cr-empty-body">{t('stats.empty.body')}</div>
        </div>
      ) : (
        <PanelShadow
          className="dsh-cr-stats-scroll"
          axis="y"
          direction="y"
          shadeSize={STATS_SHADE_SIZE}
        >
          <div className="dsh-cr-column">
            <section className="dsh-cr-stats-periods" aria-label={t('stats.title')}>
              {PERIODS.map((period) => (
                <div key={period.key} className="dsh-cr-stats-period" data-period={period.key}>
                  <span className="dsh-cr-stats-period-label">{t(period.label)}</span>
                  <span className="dsh-cr-stats-period-value">{formatDuration(t, totals[period.key])}</span>
                </div>
              ))}
            </section>

            {/* One card holding the calendar. It answers "how has this year
                gone"; the cards above answer "how much, lately". The ref is on
                the body rather than on the calendar, because the calendar is
                width-capped from what this measurement says — measuring the
                capped box would feed its own answer back in and settle on an
                ever-narrower window. */}
            <section className="dsh-cr-stats-chart">
              <div className="dsh-cr-stats-chart-head">
                <h2 className="dsh-cr-stats-heading">{t('stats.heatmap.title')}</h2>
              </div>
              <div className="dsh-cr-stats-chart-body" ref={calendarRef}>
                <div
                  className="dsh-cr-stats-calendar"
                  style={{ maxWidth: `${calendarMaxWidth(weeks.length)}px` }}
                >
                  <div
                    className="dsh-cr-stats-heatmap"
                    role="img"
                    aria-label={t('stats.heatmap.title')}
                  >
                    {weeks.map((week, column) => (
                      <div className="dsh-cr-stats-week" key={week.start}>
                        {week.days.map((cell, row) => (
                          <span
                            key={`${column}-${row}`}
                            className="dsh-cr-stats-cell"
                            data-level={cell === null ? 'blank' : shadeOf(byDay.get(cell) ?? 0, peak)}
                            title={cell === null ? undefined : dayTitle(t, cell, byDay.get(cell) ?? 0)}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="dsh-cr-stats-legend">
                    <span>{t('stats.heatmap.less')}</span>
                    <span className="dsh-cr-stats-cell" data-level="0" />
                    {Array.from({ length: SHADE_LEVELS }, (_, index) => (
                      <span key={index} className="dsh-cr-stats-cell" data-level={String(index + 1)} />
                    ))}
                    <span>{t('stats.heatmap.more')}</span>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </PanelShadow>
      )}
    </>
  )
}

/**
 * The locale the page is reading in, as a BCP 47 tag.
 *
 * Read off `<html lang>` rather than held here: the shell's locale service writes
 * the active language onto the document element (`zh` becomes `zh-CN`), and that
 * is the one signal already maintained for a page that has no other access to it.
 * A `t` seat only answers translated strings, so it cannot say which language it
 * answered in.
 */
function documentLocale(): string {
  const tag = typeof document === 'undefined' ? '' : document.documentElement.lang
  return tag === '' ? 'en' : tag
}

/**
 * One duration formatter per locale, built once.
 *
 * `Intl.DurationFormat` is CLDR's own answer to "how does this language write a
 * duration", which is why it is used instead of a table of unit words: Chinese
 * writes `1小时30分钟`, German `1 Std., 30 Min.`, Russian `1 ч 30 мин`, and each
 * is the form a reader of that language expects. A single `1 h 30 min` for every
 * language is only right for the several locales that happen to abbreviate to
 * exactly that, and reads as English to the ones that do not.
 */
const formatters = new Map<string, Intl.DurationFormat | null>()

/**
 * The formatter for one locale, or null when this engine has none.
 *
 * `Intl.DurationFormat` reached the standard recently (Chromium 147, Safari 16.4)
 * and older engines have no `Intl.DurationFormat` at all, so the absence is
 * recorded rather than retried: this page draws a duration per day cell and per
 * bar, and a capability probe on every one of them would be pure overhead.
 *
 * @param locale - the BCP 47 tag to format for.
 */
function formatterFor(locale: string): Intl.DurationFormat | null {
  const cached = formatters.get(locale)
  if (cached !== undefined) return cached
  let built: Intl.DurationFormat | null = null
  if (typeof Intl.DurationFormat === 'function') {
    try {
      // `narrow` rather than `short`: this is a figure in a card, not a sentence,
      // and the narrow style is what drops the connective words a wide form
      // carries (`1 h y 30 min` → `1h 30min` in Spanish). It is also the only
      // style whose German form fits the card: measured at a 460px pane, `short`
      // needs 172.4px against the 170px a card gives, while `narrow` fits.
      built = new Intl.DurationFormat(locale, { style: 'narrow' })
    } catch {
      // An engine with the constructor but without this locale's data falls back
      // to the dictionaries below rather than to a throw on the page.
      built = null
    }
  }
  formatters.set(locale, built)
  return built
}

/**
 * A duration as the reader's own language writes it.
 *
 * Minutes are the unit because that is the resolution a session has: the timer
 * flushes once a minute, so a figure in seconds would be an average of sampling
 * noise rather than a measurement of reading.
 *
 * A duration under a minute has no number in it worth printing, and CLDR would
 * write `0 min`; that case is the one sentence the dictionaries still own.
 *
 * @param t - the translate seat, for the sub-minute wording and the fallback.
 * @param ms - the duration.
 */
function formatDuration(t: Translate, ms: number): string {
  const minutes = Math.round(ms / 60_000)
  if (minutes <= 0) return t('stats.duration.none')
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  const formatter = formatterFor(documentLocale())
  if (formatter !== null) {
    // A zero part is omitted rather than written: `2 h 0 min` is a duration
    // reporting its own rounding, and CLDR has no option to drop it.
    const parts = rest === 0 ? { hours } : hours === 0 ? { minutes } : { hours, minutes: rest }
    try {
      return formatter.format(parts)
    } catch {
      // Fall through to the dictionaries: a page that cannot format a duration
      // must still show one.
    }
  }

  if (minutes < 60) return t('stats.duration.minutes').replace('{count}', String(minutes))
  if (rest === 0) return t('stats.duration.hoursExact').replace('{hours}', String(hours))
  return t('stats.duration.hours')
    .replace('{hours}', String(hours))
    .replace('{minutes}', String(rest))
}

/**
 * One cell's title: the day and what was read on it.
 *
 * @param t - the translate seat.
 * @param day - the calendar day.
 * @param ms - the time read.
 */
function dayTitle(t: Translate, day: string, ms: number): string {
  return t('stats.day')
    .replace('{day}', day)
    .replace('{duration}', formatDuration(t, ms))
}

/**
 * Which shade a day's reading draws.
 *
 * The scale is the square root of the day against the window's peak rather than
 * the plain share. Reading time is heavily skewed — one long Sunday beside a week
 * of ten-minute evenings — so a linear scale paints every ordinary day at level
 * one and the calendar reads as "one good day and the rest empty".
 *
 * @param ms - the time read that day.
 * @param peak - the largest day in the window.
 */
function shadeOf(ms: number, peak: number): string {
  if (ms <= 0) return '0'
  const share = Math.sqrt(Math.min(1, ms / peak))
  return String(Math.min(SHADE_LEVELS, Math.max(1, Math.ceil(share * SHADE_LEVELS))))
}

/** A local midnight. */
function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** The Monday of the week a date falls in. */
function startOfWeek(date: Date): Date {
  const day = startOfDay(date)
  // `getDay` is Sunday-first; the calendar here is Monday-first, which is both
  // the Chinese convention and the one every other locale in this package reads.
  return shiftDays(day, -((day.getDay() + 6) % 7))
}

/** A date moved by whole days, across month and year boundaries. */
function shiftDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/**
 * The widest window that still gives a readable cell at a measured width.
 *
 * @param width - the calendar's own width in CSS pixels, or 0 before it is
 *   measured, in which case the narrowest window is used so the first paint is
 *   never wider than the box.
 */
function weeksThatFit(width: number): number {
  for (const weeks of HEATMAP_WINDOWS) {
    const cells = width - CELL_GAP_PX * (weeks - 1)
    if (cells / weeks >= MIN_CELL_PX) return weeks
  }
  return HEATMAP_WINDOWS[HEATMAP_WINDOWS.length - 1]!
}

/**
 * The widest the calendar may be drawn, in CSS pixels.
 *
 * Its cells are `1fr` columns, so an uncapped box keeps stretching them on a
 * wide pane. This is the width at which they reach {@link MAX_CELL_PX}.
 *
 * @param weeks - the window currently drawn.
 */
function calendarMaxWidth(weeks: number): number {
  return weeks * (MAX_CELL_PX + CELL_GAP_PX) - CELL_GAP_PX
}

/**
 * The calendar's columns: one per week, seven day keys each.
 *
 * The window ends with the current week, so the last column is the one being
 * read. Days after today are null rather than absent: the grid has to keep its
 * shape, and a cell that draws nothing is what tells the reader the column is
 * this week rather than a week that was never read.
 *
 * @param weeks - how many columns to draw, chosen by {@link weeksThatFit}.
 */
function heatmapWeeks(weeks: number): { start: string; days: (string | null)[] }[] {
  const today = startOfDay(new Date())
  const first = shiftDays(startOfWeek(today), -(weeks - 1) * 7)
  const columns: { start: string; days: (string | null)[] }[] = []
  for (let column = 0; column < weeks; column += 1) {
    const start = shiftDays(first, column * 7)
    const days = Array.from({ length: 7 }, (_, row) => {
      const day = shiftDays(start, row)
      return day.getTime() > today.getTime() ? null : localDay(day)
    })
    columns.push({ start: localDay(start), days })
  }
  return columns
}


