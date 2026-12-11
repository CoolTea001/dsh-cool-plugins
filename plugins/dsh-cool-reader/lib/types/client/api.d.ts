/**
 * Client half of the package-private bridge to the Host routes.
 *
 * Every JSON route answers JSON and never rejects: a transport failure becomes
 * an `{ ok: false }` result the page draws in its own error state, so the page
 * has exactly one failure shape no matter how the answer went wrong.
 *
 * The import is the one call that does not speak JSON on the way out: a book is
 * sent as its own body, so a 30 MB EPUB is not base64-inflated on the page
 * thread before it reaches the Host.
 */
import { type BookSummary, type Chapter, type CoverPayload, type EditPayload, type FocusEffortsPayload, type FocusModel, type FocusPayload, type ModelSettingsPayload, type ModelSettingsSaved, type ImportResult, type LibraryPayload, type NoteDeletePayload, type NoteDraft, type NotePayload, type NotesPayload, type OpenPayload, type ProgressPayload, type RestorePayload, type SessionDraft, type SessionPayload, type StatsPayload, type TranslationPayload } from '../shared/contract.js';
/** Any answer: the success payload, or the one failure shape. */
export type Answer<T> = T | {
    ok: false;
    error: string;
};
/** Read the whole library. */
export declare function fetchLibrary(): Promise<Answer<LibraryPayload>>;
/**
 * Import one file.
 *
 * @param file - the file the reader picked or dropped.
 */
export declare function importFile(file: File): Promise<ImportResult>;
/** Open one book, recording that it was opened. */
export declare function openBook(bookId: string): Promise<Answer<OpenPayload>>;
/** Read one chapter. */
export declare function readChapter(bookId: string, chapterIndex: number): Promise<Answer<{
    ok: true;
    chapter: Chapter;
    chapterCount: number;
    previous: string | null;
    next: string | null;
}>>;
/**
 * Ask for one chapter's AI focus marks.
 *
 * The Host serves its stored answer unless `refresh` is set, so a chapter the
 * reader returns to costs no model call. A mark set that was produced by an
 * older prompt is replaced only when the reader asks for it again.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter to mark.
 * @param refresh - ask the model again instead of taking the stored answer.
 */
export declare function fetchFocus(bookId: string, chapterIndex: number, refresh?: boolean): Promise<Answer<FocusPayload>>;
/**
 * Ask for one chapter's translation.
 *
 * `refresh` skips the Host's cache, which is what the page sets when the reader
 * asked for a chapter that has already been translated to be translated again —
 * after naming a different language, or after a model change they want applied.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter on screen.
 * @param language - the language to translate into, as the reader named it.
 * @param refresh - whether to bypass the stored record.
 */
export declare function fetchTranslation(bookId: string, chapterIndex: number, language: string, refresh?: boolean): Promise<Answer<TranslationPayload>>;
/**
 * Read the model settings: the pinned route, DSH's default, and the catalog.
 *
 * Read on every open of the dialog rather than cached: models appear, disappear,
 * and become available as providers are configured, and a list read before a
 * sign-in would offer routes the Host cannot call.
 */
export declare function fetchModelSettings(): Promise<Answer<ModelSettingsPayload>>;
/**
 * Store the route the AI companion calls.
 *
 * @param model - the route to pin.
 */
export declare function saveModelSettings(model: FocusModel): Promise<Answer<ModelSettingsSaved>>;
/**
 * Ask the Host which reasoning levels one route offers.
 *
 * Read per model rather than shipped with the catalog: effort metadata is
 * adapter-owned, and a row's level control is the only thing that needs it.
 */
export declare function fetchModelEfforts(provider: string, model: string): Promise<Answer<FocusEffortsPayload>>;
/** Record a reading position. */
export declare function saveProgress(bookId: string, chapterIndex: number, offset: number): Promise<Answer<ProgressPayload>>;
/**
 * Change a book's title, author, or both.
 *
 * @param bookId - the book to edit.
 * @param change - the fields to write; an absent one is left as it is.
 */
export declare function editBook(bookId: string, change: {
    title?: string;
    author?: string;
}): Promise<Answer<EditPayload>>;
/** Remove a book's cover image. */
export declare function removeBookCover(bookId: string): Promise<Answer<EditPayload>>;
/**
 * Replace a book's cover.
 *
 * The image is sent as the body rather than base64 inside JSON, the same way an
 * import is: the bytes are already in the page, and encoding them would grow
 * the request by a third and block the page while it did.
 *
 * An oversized pick is refused here rather than sent and refused by the Host:
 * a request whose body can only be rejected wastes the upload it took.
 *
 * @param bookId - the book whose cover is being replaced.
 * @param file - the image the reader picked.
 */
export declare function uploadCover(bookId: string, file: File): Promise<Answer<CoverPayload>>;
/** Remove one book from the library. */
export declare function deleteBook(bookId: string): Promise<Answer<{
    ok: true;
}>>;
/**
 * Read the notes of one book, or of the whole library.
 *
 * @param bookId - the book to limit the answer to; omitted reads every note.
 */
export declare function fetchNotes(bookId?: string): Promise<Answer<NotesPayload>>;
/**
 * Create or update one note.
 *
 * @param draft - the note to write; an absent `id` creates.
 */
export declare function saveNote(draft: NoteDraft): Promise<Answer<NotePayload>>;
/** Remove one note from one book. */
export declare function removeNote(bookId: string, noteId: string): Promise<Answer<NoteDeletePayload>>;
/**
 * Record one reading session.
 *
 * @param draft - the session as the reading view measured it.
 * @param keepalive - whether the page is going away and the request must outlive
 *   it; see {@link postJson}.
 */
export declare function saveSession(draft: SessionDraft, keepalive?: boolean): Promise<Answer<SessionPayload>>;
/** Read the reading statistics. */
export declare function fetchStats(): Promise<Answer<StatsPayload>>;
/**
 * Download the whole library as one archive.
 *
 * The answer is the archive itself rather than JSON, so this is the one call
 * here that reads bytes; a failure still has to reach the page as text, which is
 * why the status is checked before the body is.
 *
 * @returns the archive, with the filename the Host chose when it sent one.
 */
export declare function fetchBackup(): Promise<{
    ok: true;
    blob: Blob;
    fileName: string;
} | {
    ok: false;
    error: string;
}>;
/**
 * Send one archive back to the Host to be restored.
 *
 * The file is the body rather than base64 inside JSON, the same way an import
 * is: an archive is already compressed, and encoding it would grow the request
 * by a third.
 *
 * @param file - the archive the reader picked.
 */
export declare function restoreBackup(file: File): Promise<Answer<RestorePayload>>;
/**
 * The address of a book's cover image.
 *
 * Both the slot and its version are required, not defaulted: a summary from a
 * Host that predates this shape carries neither, and an `undefined` version
 * would otherwise render as `v=undefined` — an address that answers nothing and
 * draws as a broken image rather than as the book's cloth board.
 *
 * A summary with no `coverKind` at all comes from such a Host, and is answered
 * the old way instead of being treated as "no cover": the bytes are still there
 * under the old name, and the address without a version is the one that Host
 * serves. It renders unversioned, which is the cache behaviour that Host had
 * anyway. Once it is restarted the modern path takes over.
 *
 * @param book - the book, whose `coverKind` says whether there is one and whose
 *   `coverUpdatedAt` versions the address.
 * @param prefer - the slot to address. The default is the one in effect; the
 *   editor asks for the source jacket while previewing a removal.
 * @returns the URL, or null when that slot holds no image.
 */
export declare function coverUrl(book: BookSummary, prefer?: 'source'): string | null;
/** The address of one stored image inside a book. */
export declare function assetUrl(bookId: string, name: string): string;
/** Re-export the types the views read, so a view imports from one module. */
export type { BookSummary, Chapter, FocusPayload, FocusSpan, ImportResult, Note, NoteAnchor, NoteDraft, NoteKind, NoteView, OutlineEntry, ReadingDay, TranslationPayload, } from '../shared/contract.js';
//# sourceMappingURL=api.d.ts.map