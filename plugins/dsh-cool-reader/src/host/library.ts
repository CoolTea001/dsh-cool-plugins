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
import { normalizeAuthor, normalizeTitle } from '../shared/contract.js'
import type {
  BookFormat,
  BookSummary,
  Chapter,
  CoverKind,
  EditedFields,
  OutlineEntry,
  ReadingProgress,
} from '../shared/contract.js'
import {
  assetsDir,
  bookDir,
  booksRoot,
  chapterPath,
  legacyCoverPath,
  metaPath,
  sourceCoverPath,
  uploadedCoverPath,
} from './paths.js'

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
  /**
   * The cover the source file declared, or null when it declared none.
   *
   * Both slots are kept even while one of them is out of effect: an upload hides
   * the jacket rather than destroying it, so removing the upload gives the book
   * its jacket back.
   */
  sourceCoverExtension: string | null
  /** The cover the reader uploaded, or null when they have not replaced it. */
  uploadedCoverExtension: string | null
  /** ISO instant each slot was written, keyed the same way. */
  sourceCoverUpdatedAt: string | null
  uploadedCoverUpdatedAt: string | null
  /** Which display fields the reader wrote, and when. */
  editedAt: EditedFields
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
  const kind = coverKindOf(meta)
  return {
    id: meta.id,
    title: meta.title,
    author: meta.author,
    format: meta.format,
    chapterCount: meta.chapterCount,
    chars: meta.chars,
    coverKind: kind,
    coverUpdatedAt: kind === 'uploaded'
      ? meta.uploadedCoverUpdatedAt
      : kind === 'source' ? meta.sourceCoverUpdatedAt : null,
    sourceCoverUpdatedAt: meta.sourceCoverUpdatedAt,
    importedAt: meta.importedAt,
    openedAt: meta.openedAt,
    progress: meta.progress,
    contentHash: meta.contentHash,
    editedAt: meta.editedAt,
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
 *
 * The fields editing added are checked only when they are present, so a record
 * written before they existed is still read; {@link normalizeMeta} then fills
 * them in. Requiring them here instead would make every book imported by an
 * earlier version disappear from the shelf on upgrade.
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
    && coverField(meta.sourceCoverExtension)
    && coverField(meta.uploadedCoverExtension)
    && coverField(meta.sourceCoverUpdatedAt, false)
    && coverField(meta.uploadedCoverUpdatedAt, false)
    // The single-cover names this plugin wrote before covers had two slots. They
    // are accepted so an existing library survives the upgrade, and moved to a
    // slot by `normalizeMeta`.
    && coverField(meta.coverExtension)
    && coverField(meta.coverUpdatedAt, false)
    && (meta.editedAt === undefined || (meta.editedAt !== null && typeof meta.editedAt === 'object'))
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

/** Whether a field is absent, null, or a string, which is what every cover field is. */
function coverField(value: unknown, allowExtension = true): boolean {
  if (value === undefined || value === null) return true
  return typeof value === 'string' && (!allowExtension || /^\.[a-z0-9]{1,8}$/u.test(value))
}

/**
 * Fill in the fields a record written by an earlier version does not carry.
 *
 * Two upgrades happen here, both in memory: the cover slot fields are defaulted
 * to null on a record that predates them, and a record that carries the old
 * single-cover pair is read as one slot or the other. Which slot depends on
 * `editedAt.cover` — a record the reader had already edited was their upload;
 * one they had not was the jacket its file declared. That distinction is the
 * whole reason the field exists, and getting it backwards would turn every
 * uploaded cover in an existing library into a source cover, which the reader
 * could then no longer remove.
 *
 * The upgrade is written by whichever mutation next touches the book, rather
 * than as a sweep over the library, which would have to run before the first
 * paint and could fail on one unreadable book.
 */
function normalizeMeta(stored: BookMeta): BookMeta {
  // Fields a newer record may not carry are read off the raw record rather than
  // the typed one: the type says they are always present, which is exactly the
  // assumption an upgrade cannot make.
  const meta = stored as BookMeta & {
    coverExtension?: string | null
    coverUpdatedAt?: string | null
    sourceCoverExtension?: string | null
    uploadedCoverExtension?: string | null
    sourceCoverUpdatedAt?: string | null
    uploadedCoverUpdatedAt?: string | null
  }
  const editedAt = meta.editedAt !== null && typeof meta.editedAt === 'object' ? meta.editedAt : {}

  const legacyExtension = meta.coverExtension ?? null
  const legacyUpdatedAt = meta.coverUpdatedAt ?? (legacyExtension === null ? null : meta.importedAt)
  // A record the reader had already edited was their upload; one they had not
  // was the jacket its file declared.
  const wasUploaded = editedAt.cover !== undefined

  const { coverExtension: _extension, coverUpdatedAt: _updatedAt, ...rest } =
    meta as unknown as Record<string, unknown>
  return {
    ...(rest as unknown as BookMeta),
    editedAt,
    sourceCoverExtension: meta.sourceCoverExtension ?? (wasUploaded ? null : legacyExtension),
    uploadedCoverExtension: meta.uploadedCoverExtension ?? (wasUploaded ? legacyExtension : null),
    sourceCoverUpdatedAt: meta.sourceCoverUpdatedAt ?? (wasUploaded ? null : legacyUpdatedAt),
    uploadedCoverUpdatedAt: meta.uploadedCoverUpdatedAt ?? (wasUploaded ? legacyUpdatedAt : null),
  }
}

/**
 * Which cover a book draws, given both slots.
 *
 * The one place the precedence is written: an uploaded image wins over the
 * jacket the file declared, and a book with neither draws the cloth board. The
 * page reads the answer rather than re-deriving it, so the shelf, the reading
 * view and the editor's preview cannot disagree.
 */
export function coverKindOf(meta: Pick<BookMeta, 'uploadedCoverExtension' | 'sourceCoverExtension'>): CoverKind {
  if (meta.uploadedCoverExtension !== null) return 'uploaded'
  if (meta.sourceCoverExtension !== null) return 'source'
  return 'none'
}

/** Read one book's metadata, or null when its directory is gone or unreadable. */
export async function readMeta(id: string): Promise<BookMeta | null> {
  if (!isBookId(id)) return null
  const meta = await readJson<unknown>(metaPath(id))
  if (!isBookMeta(meta, id)) return null
  return normalizeMeta(meta)
}

/**
 * The tail of each book's mutation queue, keyed by book id.
 *
 * A promise chain rather than a lock object: each caller appends its own work
 * to the tail, and the entry is dropped once that work is the last one. The
 * chains are per book, so two different books never wait on each other, and the
 * map does not grow with every book ever opened.
 */
const metaQueues = new Map<string, Promise<unknown>>()

/**
 * Run one read-modify-write of a book's metadata with no other one interleaved.
 *
 * This is the only way `meta.json` is written for anything but a first import.
 * Every mutation is read, changed and written back, so without this queue a
 * progress update and an edit can each read the record before the other wrote
 * it and the later write silently undoes the earlier one — the reader edits a
 * title mid-chapter, turns a page, and the title reverts.
 *
 * The scope is this process. The library is a directory this plugin owns alone,
 * so that is the whole of the concurrency there is.
 *
 * @param id - the book to lock.
 * @param run - mutates the current metadata in place. It is written when `run`
 *   settles, and its return value is passed through.
 * @returns what `run` returned, or null when the book is gone.
 */
async function withMeta<T>(id: string, run: (meta: BookMeta) => T | Promise<T>): Promise<T | null> {
  if (!isBookId(id)) return null
  const previous = metaQueues.get(id) ?? Promise.resolve()
  const work = previous.then(async () => {
    const meta = await readMeta(id)
    if (meta === null) return null
    const result = await run(meta)
    await writeFileAtomic(metaPath(id), JSON.stringify(meta))
    return result
  })
  // The queue holds a settled-or-not promise that never rejects, so one failed
  // mutation does not poison the next one's chain.
  const guard = work.catch(() => null)
  metaQueues.set(id, guard)
  try {
    return await work
  } finally {
    if (metaQueues.get(id) === guard) metaQueues.delete(id)
  }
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
    await writeFile(join(directory, `cover-source${cover.extension}`), cover.data)
    meta.sourceCoverExtension = cover.extension
    meta.sourceCoverUpdatedAt = new Date().toISOString()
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

/**
 * Read the cover in effect, or null when the book has none.
 *
 * `kind` says which slot answered, because the editor needs to know whether the
 * image it is looking at is one the reader may remove. It is not a second
 * question to the metadata: one read of the record decides both.
 */
export async function readCover(
  id: string,
  slot?: CoverKind,
): Promise<{ data: Uint8Array; extension: string; kind: CoverKind } | null> {
  const meta = await readMeta(id)
  if (meta === null) return null
  // A caller may ask for one slot by name: the editor previews the jacket a
  // removal would fall back to, which is not the image in effect yet.
  const kind = slot ?? coverKindOf(meta)
  if (kind === 'none') return null
  const extension = kind === 'uploaded' ? meta.uploadedCoverExtension : meta.sourceCoverExtension
  if (extension === null) return null
  const path = kind === 'uploaded' ? uploadedCoverPath(id, extension) : sourceCoverPath(id, extension)
  try {
    return { data: await readFile(path), extension, kind }
  } catch {
    // A library written before covers had two slots keeps its single file under
    // the old name. It is moved into the slot the record implies on the first
    // read that needs the bytes, rather than by a sweep at startup: a cover is
    // only read when the page draws it, so the move costs nothing on a shelf the
    // reader never scrolls to.
    try {
      const legacy = legacyCoverPath(id, extension)
      const data = await readFile(legacy)
      await rename(legacy, path).catch(() => {})
      return { data, extension, kind }
    } catch {
      return null
    }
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
export async function editMeta(
  id: string,
  change: { title?: string; author?: string },
): Promise<BookSummary | null> {
  const title = change.title === undefined ? undefined : normalizeTitle(change.title)
  const author = change.author === undefined ? undefined : normalizeAuthor(change.author)
  if (title !== undefined && title === '') return null
  return withMeta(id, (meta) => {
    const now = new Date().toISOString()
    if (title !== undefined) {
      meta.title = title
      meta.editedAt = { ...meta.editedAt, title: now }
    }
    if (author !== undefined) {
      meta.author = author
      meta.editedAt = { ...meta.editedAt, author: now }
    }
    return toSummary(meta)
  })
}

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
export async function replaceCover(
  id: string,
  image: { data: Uint8Array; extension: string },
): Promise<BookSummary | null> {
  if (!isBookId(id)) return null
  if (!(await bookExists(id))) return null

  const directory = assetsDir(id)
  await mkdir(directory, { recursive: true })
  const target = uploadedCoverPath(id, image.extension)
  const temporary = join(directory, `.cover-${Date.now().toString(36)}.tmp`)
  await writeFile(temporary, image.data)
  await rename(temporary, target)

  const previousExtension = (await readMeta(id))?.uploadedCoverExtension ?? null
  const summary = await withMeta(id, (meta) => {
    meta.uploadedCoverExtension = image.extension
    meta.uploadedCoverUpdatedAt = new Date().toISOString()
    meta.editedAt = { ...meta.editedAt, cover: meta.uploadedCoverUpdatedAt }
    return toSummary(meta)
  })

  if (summary !== null && previousExtension !== null && previousExtension !== image.extension) {
    await rm(uploadedCoverPath(id, previousExtension), { force: true })
  }
  return summary
}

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
export async function removeCover(id: string): Promise<BookSummary | null> {
  if (!isBookId(id)) return null
  const previousExtension = (await readMeta(id))?.uploadedCoverExtension ?? null
  const summary = await withMeta(id, (meta) => {
    meta.uploadedCoverExtension = null
    meta.uploadedCoverUpdatedAt = null
    const { cover: _dropped, ...rest } = meta.editedAt
    meta.editedAt = rest
    return toSummary(meta)
  })
  if (summary !== null && previousExtension !== null) {
    await rm(uploadedCoverPath(id, previousExtension), { force: true })
  }
  return summary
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
  return withMeta(id, (meta) => {
    meta.openedAt = new Date().toISOString()
    return toSummary(meta)
  })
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
  return withMeta(id, (meta) => {
    // A position past the end of the book is a stale write from a chapter that
    // has since been replaced; drop it rather than storing a position that no
    // longer exists.
    if (progress.chapterIndex < 0 || progress.chapterIndex >= meta.chapterCount) return null
    meta.progress = { chapterIndex: progress.chapterIndex, offset: Math.max(0, Math.trunc(progress.offset)) }
    meta.openedAt = new Date().toISOString()
    return toSummary(meta)
  })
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
