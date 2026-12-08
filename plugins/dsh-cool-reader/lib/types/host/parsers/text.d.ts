/**
 * The TXT parser: encoding, chapter splitting, paragraphs.
 *
 * Plain text is the format with no metadata at all, so everything the library
 * needs has to be inferred: the encoding, where a chapter starts, and which line
 * breaks are paragraph breaks rather than hard wraps. Each inference is a guess,
 * and each guess is made conservatively — when a signal is weak the text stays
 * as one chapter instead of being split on a wrong pattern.
 */
import { type ParsedBook } from './types.js';
/**
 * Decode bytes as text.
 *
 * Order matters: a BOM is authoritative, then strict UTF-8, then GB18030, which
 * is what a Chinese-language text file usually is when it is not UTF-8. A file
 * that fails all three is refused rather than stored as mojibake.
 */
export declare function decodeText(bytes: Uint8Array): {
    text: string;
    encoding: string;
};
/**
 * Parse a plain-text book.
 *
 * @param bytes - the file's bytes.
 * @param fileName - the source name, used as a title when the text has none.
 */
export declare function parseText(bytes: Uint8Array, fileName: string): ParsedBook;
/** The file name without its suffix, as a fallback book title. */
export declare function titleFromFileName(fileName: string): string;
//# sourceMappingURL=text.d.ts.map