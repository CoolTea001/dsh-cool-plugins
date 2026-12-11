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

import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { unzipSync, zipSync } from 'fflate'
import {
  BACKUP_BOOKS_DIR,
  BACKUP_FORMAT,
  BACKUP_MANIFEST,
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
  MAX_BACKUP_ENTRIES,
  MAX_BACKUP_ENTRY_BYTES,
  MAX_BACKUP_UNPACKED_BYTES,
  type RestoreFailure,
  type RestorePayload,
} from '../shared/contract.js'
import { bookDir, booksRoot } from './paths.js'
import { isBookId, readMeta } from './library.js'

/**
 * A backup or a restore refused for a reason worth showing the reader.
 *
 * The routes turn this into a 400 and its message into the answer's `error`;
 * anything else thrown is a fault in this module, not in the file.
 */
export class BackupError extends Error {}

/** One file to write, named relative to the books root and always with `/`. */
interface BackupEntry {
  name: string
  data: Uint8Array
}

/**
 * Whether an entry is worth deflating.
 *
 * A cover is a JPEG, PNG or WebP, all of which are compressed already: a second
 * deflate over one burns CPU to hand back the same bytes at a slightly larger
 * size. Everything else in the store is JSON or text, which is most of an
 * archive's weight and shrinks by an order of magnitude.
 *
 * @param name - the archive path of the entry.
 */
function compressible(name: string): boolean {
  return !/\.(?:png|jpe?g|gif|webp|bmp|avif)$/iu.test(name)
}

/**
 * Every file under one directory, as archive-relative names.
 *
 * Read eagerly rather than streamed: a book's files are individually small and
 * the total is bounded by the library itself.
 *
 * @param root - the absolute directory to walk.
 * @param prefix - the archive-relative path this directory maps to.
 * @returns the files, in directory order.
 */
async function walk(root: string, prefix: string): Promise<BackupEntry[]> {
  const entries: BackupEntry[] = []
  let names: string[]
  try {
    names = await readdir(root)
  } catch {
    return entries
  }
  for (const name of names) {
    // Interrupted imports leave staging directories named `<id>.importing`, and
    // an atomic write leaves a dot-prefixed temporary sibling. Neither is a book
    // or part of one, so neither travels in a backup.
    if (name.endsWith('.importing') || name.startsWith('.')) continue
    const path = join(root, name)
    const info = await stat(path).catch(() => null)
    if (info === null) continue
    if (info.isDirectory()) {
      entries.push(...await walk(path, `${prefix}/${name}`))
    } else if (info.isFile()) {
      entries.push({ name: `${prefix}/${name}`, data: await readFile(path) })
    }
  }
  return entries
}

/**
 * Pack the whole library into one archive.
 *
 * @returns the archive's bytes.
 */
export async function packBackup(): Promise<Buffer> {
  let directories: string[]
  try {
    directories = await readdir(booksRoot())
  } catch {
    directories = []
  }

  const entries: BackupEntry[] = [{
    name: BACKUP_MANIFEST,
    data: Buffer.from(`${JSON.stringify({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
    }, null, 2)}\n`, 'utf8'),
  }]

  for (const id of directories) {
    if (!isBookId(id)) continue
    if ((await readMeta(id)) === null) continue
    entries.push(...await walk(bookDir(id), `${BACKUP_BOOKS_DIR}/${id}`))
  }

  const archive: Record<string, [Uint8Array, { level: 0 | 6 }]> = {}
  for (const entry of entries) {
    archive[entry.name] = [entry.data, { level: compressible(entry.name) ? 6 : 0 }]
  }
  return Buffer.from(zipSync(archive))
}

/**
 * Read the archive's manifest, or refuse the file.
 *
 * @param entries - the unpacked archive, keyed by path.
 */
function checkManifest(entries: Record<string, Uint8Array>): void {
  const manifest = entries[BACKUP_MANIFEST]
  if (manifest === undefined) {
    throw new BackupError('this file is not a Reader backup: it carries no backup.json')
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(Buffer.from(manifest).toString('utf8').replace(/^\uFEFF/, ''))
  } catch {
    throw new BackupError('this file is not a Reader backup: backup.json is unreadable')
  }
  if (parsed === null || typeof parsed !== 'object' || (parsed as { format?: unknown }).format !== BACKUP_FORMAT) {
    throw new BackupError('this file was not written by the Reader')
  }
  const version = (parsed as { version?: unknown }).version
  if (typeof version === 'number' && version > BACKUP_VERSION) {
    throw new BackupError(`this backup was written by a newer Reader (format v${String(version)})`)
  }
}

/**
 * Expand an archive, refusing one that could exhaust memory.
 *
 * The per-entry size is checked before that entry is inflated, and the running
 * total is accumulated in the same pass, so a thousand files just under the
 * single-file cap are refused as well.
 *
 * @param bytes - the archive as uploaded.
 * @returns the unpacked files, keyed by path.
 */
function unpack(bytes: Uint8Array): Record<string, Uint8Array> {
  let total = 0
  let count = 0
  try {
    return unzipSync(bytes, {
      filter: (file) => {
        count += 1
        if (count > MAX_BACKUP_ENTRIES) {
          throw new BackupError(`the backup carries more than ${String(MAX_BACKUP_ENTRIES)} files`)
        }
        if (file.originalSize > MAX_BACKUP_ENTRY_BYTES) {
          throw new BackupError(
            `the backup carries a file larger than ${String(Math.round(MAX_BACKUP_ENTRY_BYTES / 1024 / 1024))} MB`,
          )
        }
        total += file.originalSize
        if (total > MAX_BACKUP_UNPACKED_BYTES) {
          throw new BackupError(
            `the backup unpacks to more than ${String(Math.round(MAX_BACKUP_UNPACKED_BYTES / 1024 / 1024))} MB`,
          )
        }
        return true
      },
    })
  } catch (error) {
    if (error instanceof BackupError) throw error
    throw new BackupError(`this file could not be read as an archive: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/** Whether a name inside a book's directory is one this store writes. */
function isBookFileName(name: string): boolean {
  if (name === 'meta.json') return true
  if (/^chapter-\d{4}\.json$/u.test(name)) return true
  if (name === 'notes.json' || name === 'reading.json') return true
  // Stored images live exactly one level down, under `assets/`.
  if (!name.startsWith('assets/')) return false
  const image = name.slice('assets/'.length)
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/u.test(image)
}

/**
 * The files of one book inside an unpacked archive, keyed by their name inside
 * the book's directory, or null when the archive carries nothing usable there.
 *
 * A path that leaves the book's directory — a nested directory, a separator, a
 * leading dot — is refused rather than normalised: the archive is a file from
 * somewhere else, and a name that tries to escape is the one case where it must
 * not be trusted at all.
 *
 * @param directory - the archive prefix the book occupies.
 * @param entries - the whole archive, keyed by path.
 */
function bookFilesOf(
  directory: string,
  entries: Record<string, Uint8Array>,
): Map<string, Uint8Array> | null {
  const prefix = `${directory}/`
  const files = new Map<string, Uint8Array>()
  for (const [name, data] of Object.entries(entries)) {
    if (!name.startsWith(prefix)) continue
    const inside = name.slice(prefix.length)
    if (!isBookFileName(inside)) return null
    files.set(inside, data)
  }
  return files.has('meta.json') ? files : null
}

/**
 * Write one book's files under a staging name, then rename it into place.
 *
 * The rename is what makes a half-written book impossible to see: the shelf
 * lists directories, so a book appears complete or not at all. A directory the
 * archive's metadata does not describe is removed before the answer is built,
 * so a record this version cannot read does not leave a card-shaped hole.
 *
 * @param id - the book id the archive named.
 * @param files - the files to write, by name inside the book's directory.
 * @returns why the book could not be stored, or null when it was.
 */
async function writeBook(id: string, files: Map<string, Uint8Array>): Promise<string | null> {
  await mkdir(booksRoot(), { recursive: true })
  const final = bookDir(id)
  const staging = `${final}.importing`
  await rm(staging, { recursive: true, force: true })
  await mkdir(staging, { recursive: true })
  try {
    for (const name of files.keys()) {
      const path = join(staging, name)
      await mkdir(join(path, '..'), { recursive: true })
      await writeFile(path, files.get(name)!)
    }
    await rm(final, { recursive: true, force: true })
    await rename(staging, final)
  } catch (error) {
    await rm(staging, { recursive: true, force: true }).catch(() => {})
    return error instanceof Error ? error.message : String(error)
  }

  // The store's own shape check decides whether this is a book: an archive may
  // name a directory that parses as JSON but is not a record this version
  // serves, and a directory that fails it would be a card the shelf skips while
  // it sits on disk forever.
  if ((await readMeta(id)) !== null) return null
  await rm(final, { recursive: true, force: true }).catch(() => {})
  return 'the archive carries a book record this version does not understand'
}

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
export async function restoreBackup(bytes: Uint8Array): Promise<RestorePayload> {
  if (bytes.length === 0) throw new BackupError('the file is empty')
  if (bytes.length > MAX_BACKUP_BYTES) {
    throw new BackupError(`the backup is larger than ${String(Math.round(MAX_BACKUP_BYTES / 1024 / 1024))} MB`)
  }

  const entries = unpack(bytes)
  checkManifest(entries)

  const directories = new Set<string>()
  const prefix = `${BACKUP_BOOKS_DIR}/`
  for (const name of Object.keys(entries)) {
    if (!name.startsWith(prefix)) continue
    const id = name.slice(prefix.length).split('/')[0]
    if (id !== undefined && isBookId(id)) directories.add(id)
  }

  // A valid manifest with no books is an empty shelf that was backed up, which
  // is an answer rather than a refusal: the dialog says there was nothing to
  // bring back. A file that is not an archive at all never reaches here.
  const payload: RestorePayload = { ok: true, restored: 0, skipped: 0, failed: [] }
  for (const id of directories) {
    const files = bookFilesOf(`${BACKUP_BOOKS_DIR}/${id}`, entries)
    if (files === null) {
      const failure: RestoreFailure = { id, error: 'the archive does not carry a usable book in this directory' }
      payload.failed.push(failure)
      continue
    }

    // A book already in the library keeps the copy the reader has been using
    // rather than the one the archive froze; see this module's opening note.
    if (await stat(bookDir(id)).then((info) => info.isDirectory()).catch(() => false)) {
      payload.skipped += 1
      continue
    }
    const refusal = await writeBook(id, files)
    if (refusal === null) {
      payload.restored += 1
    } else {
      payload.failed.push({ id, error: refusal })
    }
  }
  return payload
}

/**
 * A backup's download name: the plugin's own, dated by the Host's day.
 *
 * The name is a label rather than a fact anything reads back, so the Host's
 * clock is good enough even when the reader's is a few hours away.
 *
 * @returns a file name ending in `.zip`.
 */
export function backupFileName(): string {
  const now = new Date()
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `cool-reader-${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.zip`
}
