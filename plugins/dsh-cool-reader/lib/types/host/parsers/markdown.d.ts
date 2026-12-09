/**
 * The Markdown parser.
 *
 * A Markdown book is rendered to HTML by `marked` and then goes through exactly
 * the same sanitizer and the same chapter model as an EPUB, so it behaves like
 * one everywhere downstream. Headings at level one or two are chapter
 * boundaries; a document with no such heading is a single chapter.
 */
import { type ParsedBook } from './types.js';
/**
 * Parse a Markdown book.
 *
 * @param bytes - the file's bytes.
 * @param fileName - the source name, used as a title when the document has none.
 */
export declare function parseMarkdown(bytes: Uint8Array, fileName: string): ParsedBook;
//# sourceMappingURL=markdown.d.ts.map