/**
 * The note store: one `notes.json` inside each book's directory.
 *
 * A note is a passage plus the mark drawn on it and whatever the reader wrote
 * about it, and it belongs to the book it was made in — which is why it lives
 * beside `meta.json` rather than in a store of its own. Removing a book removes
 * the notes written in it, and a book directory copied to another machine
 * carries its notes with it.
 *
 * Two things this module deliberately does not do:
 *
 * 1. It does not locate a note in a chapter. Offsets are recorded, not verified
 *    against the chapter's current text: a book is immutable once imported
 *    (re-importing the same bytes is refused as a duplicate), so a stored offset
 *    that was right when it was written is still right. The `quote` beside it is
 *    what lets a future format change re-place a note, and it is kept folded so
 *    that comparison is a string comparison.
 * 2. It does not keep a cross-book index. Listing every note walks the book
 *    directories, exactly as the shelf does, so nothing on disk can disagree
 *    with what a list shows.
 *
 * Writes are serialized per book. Two notes added in quick succession — two
 * marks on neighbouring phrases — each read, change and rewrite the same
 * document, and without the queue the second write would silently drop the first.
 */
import { type Note, type NoteDraft, type NoteView } from '../shared/contract.js';
/** Whether a value is a note id this plugin would have written. */
export declare function isNoteId(value: unknown): value is string;
/**
 * Read one book's notes, oldest first.
 *
 * A document that is missing or unreadable reads as "no notes": the alternative
 * is a page that refuses to open a book because one record in it is malformed.
 * A version 1 document is migrated as it is read — writing a note rewrites it as
 * the current version — because its kinds named how a passage was marked, which
 * is exactly the value the mark now stores.
 *
 * @param bookId - the book to read.
 */
export declare function readNotes(bookId: string): Promise<Note[]>;
/**
 * Read one book's notes with the names a list needs.
 *
 * @param bookId - the book to read.
 * @returns the notes, oldest first.
 */
export declare function viewNotesOfBook(bookId: string): Promise<NoteView[]>;
/**
 * Read every note in the library, newest first.
 *
 * The order is the one a notes page wants: the most recent thing written is the
 * thing being looked for. The shelf's own order (most recently opened) would put
 * a book the reader has not annotated above the note they just made.
 *
 * @param bookId - one book to limit the answer to, or undefined for all of them.
 */
export declare function listNotes(bookId?: string): Promise<NoteView[]>;
/** The result of one note write. */
export type NoteWrite = {
    ok: true;
    note: NoteView;
    dropped: string[];
} | {
    ok: false;
    error: string;
};
/**
 * Create or update one note.
 *
 * An absent `id` creates. A present one must name a note of this book, because
 * an id that no longer exists is a page editing a row that was deleted in
 * another window, and silently creating a second note from that edit is worse
 * than the refusal.
 *
 * The mark and the body are independent: writing a thought about a passage keeps
 * whichever mark it already had, and changing the mark of a passage keeps what
 * was written about it.
 *
 * A write that lands on a passage which already carries a note restates that
 * note rather than adding a second one; see {@link collapseOverlaps}.
 *
 * @param draft - the note to write.
 */
export declare function saveNote(draft: NoteDraft): Promise<NoteWrite>;
/**
 * Remove one note.
 *
 * @param bookId - the book it belongs to.
 * @param noteId - the note to drop.
 * @returns whether a note was there to drop.
 */
export declare function removeNote(bookId: string, noteId: string): Promise<boolean>;
//# sourceMappingURL=notes.d.ts.map