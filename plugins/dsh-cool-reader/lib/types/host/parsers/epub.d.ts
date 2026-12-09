/**
 * The EPUB parser.
 *
 * An EPUB is a zip holding a container document, a package document that orders
 * the book, and one XHTML file per section. This reads the spine for reading
 * order, the navigation document for the table of contents, and rewrites every
 * image reference to a stored asset name so a chapter never points outside the
 * book.
 *
 * The table of contents and the spine do not line up. A spine item may contain
 * several TOC entries that differ only by fragment, and a TOC may point at a
 * section that is not in the spine at all. The outline kept here is the spine as
 * the reader perceives it: one entry per chapter, carrying the shallowest TOC
 * label that starts there.
 *
 * Out of scope, and refused with a reason rather than degraded silently: DRM,
 * and fixed-layout books, which are page images rather than reflowable text.
 */
import { type ParsedBook } from './types.js';
/**
 * Parse an EPUB.
 *
 * @param bytes - the file's bytes.
 * @param fileName - the source name, used as a title when the package has none.
 */
export declare function parseEpub(bytes: Uint8Array, fileName: string): ParsedBook;
//# sourceMappingURL=epub.d.ts.map