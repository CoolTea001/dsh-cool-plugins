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

import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { BookFormat, BookSummary, Chapter, OutlineEntry, ReadingProgress } from '../shared/contract.js'
import { assetsDir, bookDir, booksRoot, chapterPath, coverPath, metaPath } from './paths.js'

/** Book ids are content hashes: hex, fixed length, and safe as a path segment. */
const ID_PATTERN = /^[a-f0-9]{16,64}$/

/** What `meta.json` stores. The summary is derived from this plus the disk. */
export interface BookMeta {
  id: string
  title: string
  author: string
  format: BookFormat
  chapterCount: number
  chars: number
  contentHash: string
  importedAt: string
  openedAt: string | null
  progress: ReadingProgress | null
  /** The cover's file extension, or null when the book has none. */
  coverExtension: string | null
  outline: OutlineEntry[]
}

/** Whether a value is a book id this plugin would have written. */
export function isBookId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value)
}

/**
 * Write a file through a temporary sibling and a rename.
 *
 * A rename inside one directory is atomic on every platform this runs on, so a
 * reader that opens the book mid-write sees the previous complete file rather
 * than a truncated one.
 */
async function writeFileAtomic(path: string, data: string): Promise<void> {
  const directory = dirname(path)
  await mkdir(directory, { recursive: true })
  const temporary = join(directory, `.${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.tmp`)
  await writeFile(temporary, data, 'utf8')
  await rename(temporary, path)
}

/** Read and parse one JSON document, or null when it is absent or unreadable. */
async function readJson<T>(path: string): Promise<T | null> {
  try {
    const text = await readFile(path, 'utf8')
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

/** Build the value the library grid consumes from stored metadata. */
export function toSummary(meta: BookMeta): BookSummary {
  return {
    id: meta.id,
    title: meta.title,
    author: meta.author,
    format: meta.format,
    chapterCount: meta.chapterCount,
    chars: meta.chars,
    hasCover: meta.coverExtension !== null,
    importedAt: meta.importedAt,
    openedAt: meta.openedAt,
    progress: meta.progress,
    contentHash: meta.contentHash,
  }
}

/**
 * Whether a stored record is one this version can serve.
 *
 * The check is on shape, not on existence, because the directory may hold a
 * record written by an older or different implementation: this plugin's data
 * root is a plain path under `DSH_HOME`, so an earlier prototype of the same
 * idea can leave a `meta.json` there with other field names. Such a record is
 * treated as not a book rather than passed to the page, where a missing
 * `chapterCount` would render as a crash instead of as an absent book.
 */
function isBookMeta(value: unknown, id: string): value is BookMeta {
  if (value === null || typeof value !== 'object') return false
  const meta = value as Record<string, unknown>
  return meta.id === id
    && typeof meta.title === 'string'
    && typeof meta.author === 'string'
    && (meta.format === 'epub' || meta.format === 'markdown' || meta.format === 'text')
    && Number.isInteger(meta.chapterCount)
    && typeof meta.chars === 'number'
    && typeof meta.contentHash === 'string'
    && typeof meta.importedAt === 'string'
    && Array.isArray(meta.outline)
    && meta.outline.every((entry: unknown) => entry !== null && typeof entry === 'object'
      && Number.isInteger((entry as Record<string, unknown>).chapterIndex)
      && typeof (entry as Record<string, unknown>).title === 'string'
      && typeof (entry as Record<string, unknown>).depth === 'number')
    && (meta.progress === null || (typeof meta.progress === 'object'
      && meta.progress !== null
      && Number.isInteger((meta.progress as Record<string, unknown>).chapterIndex)
      && typeof (meta.progress as Record<string, unknown>).offset === 'number'))
}

/** Read one book's metadata, or null when its directory is gone or unreadable. */
export async function readMeta(id: string): Promise<BookMeta | null> {
  if (!isBookId(id)) return null
  const meta = await readJson<unknown>(metaPath(id))
  if (!isBookMeta(meta, id)) return null
  return meta
}

/**
 * Persist one book and its chapters.
 *
 * The directory is built in a temporary location and renamed into place, so an
 * import interrupted halfway leaves no half-book that the grid would list.
 */
export async function saveBook(
  meta: BookMeta,
  chapters: readonly Chapter[],
  assets: ReadonlyMap<string, Uint8Array>,
  cover: { data: Uint8Array; extension: string } | null,
): Promise<BookSummary> {
  await mkdir(booksRoot(), { recursive: true })
  const final = bookDir(meta.id)
  const staging = `${final}.importing`
  await rm(staging, { recursive: true, force: true })
  await mkdir(staging, { recursive: true })

  for (const chapter of chapters) {
    await writeFile(join(staging, `chapter-${String(chapter.index).padStart(4, '0')}.json`), JSON.stringify(chapter), 'utf8')
  }

  if (assets.size > 0) {
    const directory = join(staging, 'assets')
    await mkdir(directory, { recursive: true })
    for (const [name, data] of assets) {
      await writeFile(join(directory, name), data)
    }
  }

  if (cover !== null) {
    const directory = join(staging, 'assets')
    await mkdir(directory, { recursive: true })
    await writeFile(join(directory, `cover${cover.extension}`), cover.data)
    meta.coverExtension = cover.extension
  }

  await writeFile(join(staging, 'meta.json'), JSON.stringify(meta), 'utf8')

  await rm(final, { recursive: true, force: true })
  await rename(staging, final)
  return toSummary(meta)
}

/**
 * List every readable book.
 *
 * A directory whose `meta.json` is missing or invalid is skipped rather than
 * reported: it is the leftover of an interrupted import, not a book the reader
 * can open.
 */
export async function listBooks(): Promise<BookSummary[]> {
  let entries: string[]
  try {
    entries = await readdir(booksRoot())
  } catch {
    return []
  }
  const books: BookSummary[] = []
  for (const entry of entries) {
    if (!isBookId(entry)) continue
    const meta = await readMeta(entry)
    if (meta === null) continue
    books.push(toSummary(meta))
  }
  // Most recently opened first, then newest import, then title. A book never
  // opened still has a place in the grid; it just sorts after the ones in use.
  books.sort((left, right) => {
    const leftOpened = left.openedAt ?? ''
    const rightOpened = right.openedAt ?? ''
    if (leftOpened !== rightOpened) return rightOpened.localeCompare(leftOpened)
    if (left.importedAt !== right.importedAt) return right.importedAt.localeCompare(left.importedAt)
    return left.title.localeCompare(right.title)
  })
  return books
}

/** Read one book's outline. */
export async function readOutline(id: string): Promise<OutlineEntry[]> {
  const meta = await readMeta(id)
  return meta?.outline ?? []
}

/** Read one chapter, or null when the book or the chapter is absent. */
export async function readChapter(id: string, index: number): Promise<Chapter | null> {
  if (!isBookId(id) || !Number.isInteger(index) || index < 0) return null
  const chapter = await readJson<Chapter>(chapterPath(id, index))
  if (chapter === null || chapter.index !== index) return null
  return chapter
}

/** Whether a book's directory exists. */
export async function bookExists(id: string): Promise<boolean> {
  if (!isBookId(id)) return false
  try {
    const info = await stat(bookDir(id))
    return info.isDirectory()
  } catch {
    return false
  }
}

/** Read a stored image by its file name inside a book's assets directory. */
export async function readAsset(id: string, name: string): Promise<Uint8Array | null> {
  // The name is a path segment taken from a request, so anything with a
  // separator or a leading dot could escape the book's directory.
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) return null
  if (!isBookId(id)) return null
  try {
    return await readFile(join(assetsDir(id), name))
  } catch {
    return null
  }
}

/** Read one book's cover image, or null when it has none. */
export async function readCover(id: string): Promise<{ data: Uint8Array; extension: string } | null> {
  const meta = await readMeta(id)
  if (meta === null || meta.coverExtension === null) return null
  try {
    return { data: await readFile(coverPath(id, meta.coverExtension)), extension: meta.coverExtension }
  } catch {
    return null
  }
}

/** Remove one book and everything stored with it. */
export async function removeBook(id: string): Promise<boolean> {
  if (!isBookId(id)) return false
  try {
    await rm(bookDir(id), { recursive: true, force: true })
    return true
  } catch {
    return false
  }
}

/** A progress write that has not landed yet, kept so disposal can flush it. */
const progressTimers = new Map<string, { timer: ReturnType<typeof setTimeout>; progress: ReadingProgress }>()

/** How long a progress write waits for the reader to settle. */
const PROGRESS_DEBOUNCE_MS = 1500

/**
 * Record that a book was opened.
 *
 * Opening is written through immediately rather than debounced: it is one write
 * per open, and the grid's ordering depends on it.
 */
export async function markOpened(id: string): Promise<BookSummary | null> {
  const meta = await readMeta(id)
  if (meta === null) return null
  meta.openedAt = new Date().toISOString()
  await writeFileAtomic(metaPath(id), JSON.stringify(meta))
  return toSummary(meta)
}

/**
 * Record a reading position, debounced per book.
 *
 * The caller gets the summary immediately; the write lands once the reader has
 * stopped moving. A reader that closes the tab inside the debounce window loses
 * at most one position update, which is the trade for not writing on every
 * scroll event.
 */
export function scheduleProgress(id: string, progress: ReadingProgress): void {
  const pending = progressTimers.get(id)
  if (pending !== undefined) clearTimeout(pending.timer)
  progressTimers.set(id, {
    progress,
    timer: setTimeout(() => {
      progressTimers.delete(id)
      void writeProgress(id, progress)
    }, PROGRESS_DEBOUNCE_MS),
  })
}

/** Write one position now. */
export async function writeProgress(id: string, progress: ReadingProgress): Promise<BookSummary | null> {
  const meta = await readMeta(id)
  if (meta === null) return null
  // A position past the end of the book is a stale write from a chapter that
  // has since been replaced; drop it rather than storing a position that no
  // longer exists.
  if (progress.chapterIndex < 0 || progress.chapterIndex >= meta.chapterCount) return null
  meta.progress = { chapterIndex: progress.chapterIndex, offset: Math.max(0, Math.trunc(progress.offset)) }
  meta.openedAt = new Date().toISOString()
  await writeFileAtomic(metaPath(id), JSON.stringify(meta))
  return toSummary(meta)
}

/**
 * Write one book's pending position now, if it has one.
 *
 * Opening a book reads the position from disk, so a reopen that arrives inside
 * the debounce window would otherwise restore the place *before* the update the
 * reader had just left. Flushing first makes "continue where I was" true even
 * when the reader leaves and returns within a second.
 */
export async function flushProgressFor(id: string): Promise<void> {
  const pending = progressTimers.get(id)
  if (pending === undefined) return
  progressTimers.delete(id)
  clearTimeout(pending.timer)
  await writeProgress(id, pending.progress)
}

/**
 * Flush every pending progress write, for plugin disposal.
 *
 * The last position a reader reached inside the debounce window is exactly the
 * one worth keeping, so disposal writes it rather than dropping it.
 */
export async function flushProgress(): Promise<void> {
  const pending = [...progressTimers.entries()]
  progressTimers.clear()
  await Promise.all(
    pending.map(async ([id, entry]) => {
      clearTimeout(entry.timer)
      await writeProgress(id, entry.progress)
    }),
  )
}
