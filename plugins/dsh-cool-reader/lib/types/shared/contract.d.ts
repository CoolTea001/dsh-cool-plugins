/**
 * The wire contract shared by both halves of dsh-cool-reader.
 *
 * The Host owns every durable value: the library index, the normalized chapters,
 * and the images a chapter references. The browser half only ever sees these
 * detached records, so this module is the one place a field may be added without
 * the two sides drifting.
 *
 * The one idea worth stating here, because both halves depend on it: a book is
 * identified by its `contentHash`, and a position inside it is a character
 * offset into `Chapter.text`. Every feature that has to remember "where" —
 * progress, bookmarks, and later annotations and AI citations — speaks those two
 * values and nothing else.
 */
/** The formats this version can import. */
export type BookFormat = 'epub' | 'markdown' | 'text';
/** One book as the library grid needs it: everything except its chapters. */
export interface BookSummary {
    /** Stable id derived from the content hash; the directory name on disk. */
    id: string;
    /** Display title. */
    title: string;
    /** Author, when the source names one. */
    author: string;
    /** Which parser produced this book. */
    format: BookFormat;
    /** Number of chapters, also the length of the outline. */
    chapterCount: number;
    /** Total characters of normalized text across every chapter. */
    chars: number;
    /** Whether a cover image was found and stored. */
    hasCover: boolean;
    /** ISO instant the book was imported. */
    importedAt: string;
    /** ISO instant the book was last opened, or null when never opened. */
    openedAt: string | null;
    /** Saved position; null for a book that has never been opened. */
    progress: ReadingProgress | null;
    /**
     * The hash of the source bytes. Re-importing identical bytes is refused as a
     * duplicate, and a changed hash is a different book rather than an update.
     */
    contentHash: string;
}
/** A position in a book, independent of font size, window width and mode. */
export interface ReadingProgress {
    /** Index into the book's outline. */
    chapterIndex: number;
    /** Character offset into that chapter's `text`. */
    offset: number;
}
/** One entry in the table of contents. */
export interface OutlineEntry {
    /** Index of the chapter this entry points at. */
    chapterIndex: number;
    /** Display text. */
    title: string;
    /** Nesting depth, 0 for a top-level entry. */
    depth: number;
}
/** One chapter, already normalized by the Host. */
export interface Chapter {
    /** Index into the book's outline. */
    index: number;
    /** Chapter title, from the TOC item or the first heading. */
    title: string;
    /** Sanitized HTML the reading view renders as-is. */
    html: string;
    /**
     * The text a reader would see, in reading order. Every offset a bookmark or
     * annotation stores is an index into this string.
     */
    text: string;
    /** Character count of `text`, repeated so a caller need not measure. */
    chars: number;
}
/** One chapter plus what the view needs to draw around it. */
export interface ChapterPayload {
    chapter: Chapter;
    /** Total chapters, so the view can say "3 of 12" without a second read. */
    chapterCount: number;
    /** Title of the previous and next chapter, or null at either end. */
    previous: string | null;
    next: string | null;
}
/** The failure shape every route shares. */
export interface Failure {
    ok: false;
    error: string;
}
/** The library answer. */
export interface LibraryPayload {
    ok: true;
    books: BookSummary[];
}
/** One book's metadata and outline. */
export interface OpenPayload {
    ok: true;
    book: BookSummary;
    outline: OutlineEntry[];
}
/** The chapter answer. */
export interface ReadChapterPayload {
    ok: true;
    chapter: Chapter;
    chapterCount: number;
    previous: string | null;
    next: string | null;
}
/** The result of importing one file. */
export interface ImportResult {
    /** Original file name, for the per-file row. */
    name: string;
    /** What happened to this file. */
    status: 'added' | 'duplicate' | 'failed';
    /** The stored book, when it was added. */
    book?: BookSummary;
    /** The existing book, when the bytes were already in the library. */
    existing?: BookSummary;
    /** Why it failed, when it did. */
    error?: string;
}
/** The import answer: one result per file, never a whole-batch failure. */
export interface ImportPayload {
    ok: true;
    results: ImportResult[];
}
/** The progress write answer. */
export interface ProgressPayload {
    ok: true;
    book: BookSummary;
}
/** The delete answer. */
export interface DeletePayload {
    ok: true;
}
/** Every route below this prefix is owned by this plugin. */
export declare const API_PREFIX = "/dsh-cool-reader/api";
/** Route paths, kept in one place so both halves address the same surface. */
export declare const API_PATHS: {
    readonly library: "/dsh-cool-reader/api/library";
    readonly import: "/dsh-cool-reader/api/import";
    readonly open: "/dsh-cool-reader/api/open";
    readonly chapter: "/dsh-cool-reader/api/chapter";
    readonly progress: "/dsh-cool-reader/api/progress";
    readonly remove: "/dsh-cool-reader/api/delete";
    readonly cover: "/dsh-cool-reader/api/cover";
    readonly asset: "/dsh-cool-reader/api/asset";
};
/** Suffixes this version accepts, mapped to the parser each one uses. */
export declare const FORMAT_OF_SUFFIX: Readonly<Record<string, BookFormat>>;
/**
 * Largest source file accepted, in bytes.
 *
 * A 30 MB EPUB is a large trade book with images; past this the import is
 * refused with its own message rather than filling the disk.
 */
export declare const MAX_SOURCE_BYTES: number;
//# sourceMappingURL=contract.d.ts.map