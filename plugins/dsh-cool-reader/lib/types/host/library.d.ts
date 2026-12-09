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
import type { BookFormat, BookSummary, Chapter, CoverKind, EditedFields, OutlineEntry, ReadingProgress } from '../shared/contract.js';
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
    /**
     * The cover the source file declared, or null when it declared none.
     *
     * Both slots are kept even while one of them is out of effect: an upload hides
     * the jacket rather than destroying it, so removing the upload gives the book
     * its jacket back.
     */
    sourceCoverExtension: string | null;
    /** The cover the reader uploaded, or null when they have not replaced it. */
    uploadedCoverExtension: string | null;
    /** ISO instant each slot was written, keyed the same way. */
    sourceCoverUpdatedAt: string | null;
    uploadedCoverUpdatedAt: string | null;
    /** Which display fields the reader wrote, and when. */
    editedAt: EditedFields;
    outline: OutlineEntry[];
}
/** Whether a value is a book id this plugin would have written. */
export declare function isBookId(value: unknown): value is string;
/** Build the value the library grid consumes from stored metadata. */
export declare function toSummary(meta: BookMeta): BookSummary;
/**
 * Which cover a book draws, given both slots.
 *
 * The one place the precedence is written: an uploaded image wins over the
 * jacket the file declared, and a book with neither draws the cloth board. The
 * page reads the answer rather than re-deriving it, so the shelf, the reading
 * view and the editor's preview cannot disagree.
 */
export declare function coverKindOf(meta: Pick<BookMeta, 'uploadedCoverExtension' | 'sourceCoverExtension'>): CoverKind;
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
/**
 * Read the cover in effect, or null when the book has none.
 *
 * `kind` says which slot answered, because the editor needs to know whether the
 * image it is looking at is one the reader may remove. It is not a second
 * question to the metadata: one read of the record decides both.
 */
export declare function readCover(id: string, slot?: CoverKind): Promise<{
    data: Uint8Array;
    extension: string;
    kind: CoverKind;
} | null>;
/** Remove one book and everything stored with it. */
export declare function removeBook(id: string): Promise<boolean>;
/**
 * Replace what one book is called, who it is by, or both.
 *
 * This is a display change and nothing more: the id, the content hash, the
 * chapters and the reading position are untouched, so a book renamed on the
 * shelf is still the same book, still at the page it was left on, and still
 * the copy a re-import of its bytes finds. `editedAt` records that the reader
 * wrote the value, which is what makes the change distinguishable from the
 * metadata the parser produced.
 *
 * A title may not become empty — a nameless card is not a book — but an author
 * may, because Markdown and plain text never had one.
 *
 * @param id - the book to edit.
 * @param change - the fields to set. An absent field is left alone.
 * @returns the book as it now reads, or null when it is gone.
 */
export declare function editMeta(id: string, change: {
    title?: string;
    author?: string;
}): Promise<BookSummary | null>;
/**
 * Store a cover the reader picked, which from then on is the book's face.
 *
 * The three steps are ordered for what a crash between them leaves behind:
 *
 * 1. the new bytes land under a temporary name inside `assets/` and are renamed
 *    into place — a cover the metadata has not named yet, so an interruption
 *    here leaves the previous answer intact;
 * 2. the metadata is repointed under the book's lock, which is the instant the
 *    change becomes visible;
 * 3. only then is the older *upload* removed, and only when the extension
 *    changed. Removing first would leave a window where the metadata named a
 *    file that was gone, which the grid draws as a broken cover.
 *
 * The jacket the source file declared is never touched: an upload overrides it
 * rather than replacing it, so removing the upload later gives the book its
 * artwork back.
 *
 * @param id - the book whose cover is being replaced.
 * @param image - the bytes, and the extension the Host sniffed them to.
 * @returns the book as it now reads, or null when it is gone.
 */
export declare function replaceCover(id: string, image: {
    data: Uint8Array;
    extension: string;
}): Promise<BookSummary | null>;
/**
 * Drop the cover the reader uploaded, falling back to the one the book came
 * with — or to the cloth board when it came with none.
 *
 * This is the precedence in action: the metadata is repointed first and the
 * file removed after, for the reason {@link replaceCover} gives. The source
 * jacket is left alone, which is what makes the fallback visible immediately
 * rather than only after a re-import.
 *
 * @param id - the book to strip.
 * @returns the book as it now reads, or null when it is gone.
 */
export declare function removeCover(id: string): Promise<BookSummary | null>;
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