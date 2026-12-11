/**
 * Backup and restore: the library written as one archive, and read back.
 *
 * The archive is the books root itself — one directory per book, holding the
 * same `meta.json`, chapters, covers, notes and reading time — so a restore
 * never invents a second format and needs no migration. The manifest at the
 * root exists so a restore can tell *this* plugin's archive from any other ZIP
 * before it writes a single book: a caller picking the wrong file is refused
 * with a reason instead of being told its books are damaged.
 *
 * The Host owns both halves because the page can neither read the library's
 * files nor expand an archive on its behalf.
 *
 * Restoring never destroys anything. A book id is its content hash, so a book
 * this library already holds *is* the same book: its position and its notes are
 * the newer copy, and writing the archive's older version over them would
 * discard exactly what a backup is taken to protect. Such a book is skipped and
 * counted, not overwritten.
 */
import { type RestorePayload } from '../shared/contract.js';
/**
 * A backup or a restore refused for a reason worth showing the reader.
 *
 * The routes turn this into a 400 and its message into the answer's `error`;
 * anything else thrown is a fault in this module, not in the file.
 */
export declare class BackupError extends Error {
}
/**
 * Pack the whole library into one archive.
 *
 * @returns the archive's bytes.
 */
export declare function packBackup(): Promise<Buffer>;
/**
 * Read an archive back into the library.
 *
 * Books are restored one at a time and independently: an archive with one
 * damaged book restores the others and reports the one it could not, which is
 * the answer a reader recovering a library actually needs.
 *
 * @param bytes - the archive as uploaded.
 * @returns what was written, what was skipped and what was refused.
 */
export declare function restoreBackup(bytes: Uint8Array): Promise<RestorePayload>;
/**
 * A backup's download name: the plugin's own, dated by the Host's day.
 *
 * The name is a label rather than a fact anything reads back, so the Host's
 * clock is good enough even when the reader's is a few hours away.
 *
 * @returns a file name ending in `.zip`.
 */
export declare function backupFileName(): string;
//# sourceMappingURL=backup.d.ts.map