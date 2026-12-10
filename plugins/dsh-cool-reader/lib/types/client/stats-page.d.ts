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
import { type ReactElement } from 'react';
import type { Translate } from './locales.js';
/** Props the Reader page hands the statistics view. */
export interface StatsViewProps {
    t: Translate;
    onBack: () => void;
}
/**
 * Render the statistics page.
 *
 * @param props - the translate seat and the way back.
 */
export declare function StatsView({ t, onBack }: StatsViewProps): ReactElement;
//# sourceMappingURL=stats-page.d.ts.map