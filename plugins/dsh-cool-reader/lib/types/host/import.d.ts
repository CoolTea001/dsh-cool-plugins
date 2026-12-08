/**
 * Import: one file in, one book out, or one reason why not.
 *
 * The pipeline is the same for every format. Bytes are hashed for identity, the
 * suffix picks a parser, the parser produces a normalized book, and the store
 * writes it. Nothing above this module knows which parser ran, which is what
 * keeps the library and the reading view format-agnostic.
 *
 * A failed file never fails the batch: importing three books where one is broken
 * should add two.
 */
import { type BookFormat, type ImportResult } from '../shared/contract.js';
/** The format a file name calls for, or null when this version does not take it. */
export declare function formatOfFileName(fileName: string): BookFormat | null;
/**
 * Import one file.
 *
 * @param fileName - the name the file arrived with, used for its suffix and as
 *   a fallback title.
 * @param bytes - the file's complete bytes.
 */
export declare function importBook(fileName: string, bytes: Uint8Array): Promise<ImportResult>;
//# sourceMappingURL=import.d.ts.map