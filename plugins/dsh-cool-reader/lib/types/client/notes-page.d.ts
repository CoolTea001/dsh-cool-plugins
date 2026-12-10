/**
 * The notes page: every passage the reader has marked or written down, across
 * every book on the shelf.
 *
 * It is a view of the Reader panel rather than a panel of its own, because it is
 * reached from the shelf and returns to it. A second sidebar row would put two
 * entries for one plugin beside each other, and the page it opened would have to
 * rebuild the same library read.
 *
 * Filtering happens here rather than on the Host. A personal library's notes are
 * a few hundred rows at most, the page already holds them all after one request,
 * and a filter that never waits on a round trip is what makes switching between
 * "thoughts" and "all books" feel like a view rather than a query.
 */
import { type ReactElement } from 'react';
import { type NoteView } from './api.js';
import type { Translate } from './locales.js';
/** Props the Reader page hands the notes view. */
export interface NotesViewProps {
    t: Translate;
    onBack: () => void;
    /** Open the note's passage in its book. */
    onLocate: (note: NoteView) => void;
}
/**
 * Render the notes page.
 *
 * @param props - the translate seat and the two commands.
 */
export declare function NotesView({ t, onBack, onLocate }: NotesViewProps): ReactElement;
//# sourceMappingURL=notes-page.d.ts.map