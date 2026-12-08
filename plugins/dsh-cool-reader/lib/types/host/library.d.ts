/**
 * The book store: one directory per book, and an index rebuilt from the disk.
 *
 * Every book is a directory named by its content hash, holding `meta.json`, one
 * `chapter-NNNN.json` per chapter, and the images its chapters reference. There
 * is no separate index file: listing the library reads the directories, so a
 * book directory removed by hand disappears from the grid instead of leaving a
 * row that points at nothing, and no index can disagree with what is on disk.
 *
 * Chapters are separate files rather than one document because reading touches
 * one or two chapters at a time, and a 30 MB single-file JSON would be rewritten
 * on every progress update.
 *
 * Writes are atomic (temp file, then rename) and progress updates are debounced
 * per book, so a reading session does not produce one write per page turn.
 */
import type { BookFormat, BookSummary, Chapter, OutlineEntry, ReadingProgress } from '../shared/contract.js';
/** What `meta.json` stores. The summary is derived from this plus the disk. */
export interface BookMeta {
    id: string;
    title: string;
    author: string;
    format: BookFormat;
    chapterCount: number;
    chars: number;
    contentHash: string;
    importedAt: string;
    openedAt: string | null;
    progress: ReadingProgress | null;
    /** The cover's file extension, or null when the book has none. */
    coverExtension: string | null;
    outline: OutlineEntry[];
}
/** Whether a value is a book id this plugin would have written. */
export declare function isBookId(value: unknown): value is string;
/** Build the value the library grid consumes from stored metadata. */
export declare function toSummary(meta: BookMeta): BookSummary;
/** Read one book's metadata, or null when its directory is gone or unreadable. */
export declare function readMeta(id: string): Promise<BookMeta | null>;
/**
 * Persist one book and its chapters.
 *
 * The directory is built in a temporary location and renamed into place, so an
 * import interrupted halfway leaves no half-book that the grid would list.
 */
export declare function saveBook(meta: BookMeta, chapters: readonly Chapter[], assets: ReadonlyMap<string, Uint8Array>, cover: {
    data: Uint8Array;
    extension: string;
} | null): Promise<BookSummary>;
/**
 * List every readable book.
 *
 * A directory whose `meta.json` is missing or invalid is skipped rather than
 * reported: it is the leftover of an interrupted import, not a book the reader
 * can open.
 */
export declare function listBooks(): Promise<BookSummary[]>;
/** Read one book's outline. */
export declare function readOutline(id: string): Promise<OutlineEntry[]>;
/** Read one chapter, or null when the book or the chapter is absent. */
export declare function readChapter(id: string, index: number): Promise<Chapter | null>;
/** Whether a book's directory exists. */
export declare function bookExists(id: string): Promise<boolean>;
/** Read a stored image by its file name inside a book's assets directory. */
export declare function readAsset(id: string, name: string): Promise<Uint8Array | null>;
/** Read one book's cover image, or null when it has none. */
export declare function readCover(id: string): Promise<{
    data: Uint8Array;
    extension: string;
} | null>;
/** Remove one book and everything stored with it. */
export declare function removeBook(id: string): Promise<boolean>;
/**
 * Record that a book was opened.
 *
 * Opening is written through immediately rather than debounced: it is one write
 * per open, and the grid's ordering depends on it.
 */
export declare function markOpened(id: string): Promise<BookSummary | null>;
/**
 * Record a reading position, debounced per book.
 *
 * The caller gets the summary immediately; the write lands once the reader has
 * stopped moving. A reader that closes the tab inside the debounce window loses
 * at most one position update, which is the trade for not writing on every
 * scroll event.
 */
export declare function scheduleProgress(id: string, progress: ReadingProgress): void;
/** Write one position now. */
export declare function writeProgress(id: string, progress: ReadingProgress): Promise<BookSummary | null>;
/**
 * Write one book's pending position now, if it has one.
 *
 * Opening a book reads the position from disk, so a reopen that arrives inside
 * the debounce window would otherwise restore the place *before* the update the
 * reader had just left. Flushing first makes "continue where I was" true even
 * when the reader leaves and returns within a second.
 */
export declare function flushProgressFor(id: string): Promise<void>;
/**
 * Flush every pending progress write, for plugin disposal.
 *
 * The last position a reader reached inside the debounce window is exactly the
 * one worth keeping, so disposal writes it rather than dropping it.
 */
export declare function flushProgress(): Promise<void>;
//# sourceMappingURL=library.d.ts.map