/**
 * The shape every parser produces.
 *
 * Three formats, one result: the import pipeline stores what a parser returns
 * without knowing which parser produced it. That is what keeps the library,
 * the reading view and every later feature format-agnostic.
 */
import type { BookFormat, Chapter, OutlineEntry } from '../../shared/contract.js';
/** One parsed book, ready to be stored. */
export interface ParsedBook {
    /** The format that produced it, recorded on the book. */
    format: BookFormat;
    /** Display title resolved from the source's own metadata. */
    title: string;
    /** Author, empty when the source names none. */
    author: string;
    /** Chapters in reading order, already sanitized and text-projected. */
    chapters: Chapter[];
    /** The table of contents; at minimum one entry per chapter. */
    outline: OutlineEntry[];
    /**
     * Images the chapters reference, keyed by the file name they are stored under.
     * An EPUB chapter's `src` has already been rewritten to that name.
     */
    assets: Map<string, Uint8Array>;
    /** The cover image, and the extension its bytes call for. */
    cover: {
        data: Uint8Array;
        extension: string;
    } | null;
}
/** A parser refusing a file, with a message a reader can act on. */
export declare class ImportError extends Error {
    constructor(message: string);
}
/** Bytes of an image and the extension to store it under, judged by its magic. */
export declare function sniffImage(data: Uint8Array): {
    extension: string;
} | null;
/** The media type an extension is served as. */
export declare function mediaTypeOf(extension: string): string;
//# sourceMappingURL=types.d.ts.map