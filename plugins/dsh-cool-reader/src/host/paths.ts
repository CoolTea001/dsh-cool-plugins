/**
 * Where dsh-cool-reader keeps its data.
 *
 * `$DSH_HOME/cool-reader/books`, the same convention the other cool plugins use,
 * with `DSH_HOME` winning and `~/.dsh` as the fallback. One directory per book,
 * named by its content hash, so two imports of the same bytes cannot disagree
 * about where the book lives.
 */

import { homedir } from 'node:os'
import { join } from 'node:path'

/** The harness home, resolved the way the rest of DSH resolves it. */
export function harnessHome(): string {
  const configured = process.env.DSH_HOME?.trim()
  return configured ? configured : join(homedir(), '.dsh')
}

/** Root of this plugin's data. */
export function dataRoot(): string {
  return join(harnessHome(), 'cool-reader')
}

/** The directory holding one subdirectory per book. */
export function booksRoot(): string {
  return join(dataRoot(), 'books')
}

/** One book's directory. */
export function bookDir(id: string): string {
  return join(booksRoot(), id)
}

/** One book's metadata document. */
export function metaPath(id: string): string {
  return join(bookDir(id), 'meta.json')
}

/** One chapter's document, named by its zero-padded index. */
export function chapterPath(id: string, index: number): string {
  return join(bookDir(id), `chapter-${String(index).padStart(4, '0')}.json`)
}

/** The directory holding a book's stored images. */
export function assetsDir(id: string): string {
  return join(bookDir(id), 'assets')
}

/** The cover image's path, when the book has one. */
export function coverPath(id: string, extension: string): string {
  return join(assetsDir(id), `cover${extension}`)
}
