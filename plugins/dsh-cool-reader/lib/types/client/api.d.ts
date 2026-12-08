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
import { type BookSummary, type Chapter, type ImportResult, type LibraryPayload, type OpenPayload, type OutlineEntry, type ProgressPayload } from '../shared/contract.js';
/** Any answer: the success payload, or the one failure shape. */
type Answer<T> = T | {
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
/** Record a reading position. */
export declare function saveProgress(bookId: string, chapterIndex: number, offset: number): Promise<Answer<ProgressPayload>>;
/** Remove one book from the library. */
export declare function deleteBook(bookId: string): Promise<Answer<{
    ok: true;
}>>;
/** The address of a book's cover image. */
export declare function coverUrl(bookId: string): string;
/** The address of one stored image inside a book. */
export declare function assetUrl(bookId: string, name: string): string;
/** Re-export the types the views read, so a view imports from one module. */
export type { BookSummary, Chapter, ImportResult, OutlineEntry };
//# sourceMappingURL=api.d.ts.map