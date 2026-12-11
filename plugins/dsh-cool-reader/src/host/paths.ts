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

/**
 * This plugin's own settings, beside the books rather than inside one.
 *
 * One file for the whole library because the choices here are about the plugin
 * and not about a book: which model the AI companion calls, and nothing that
 * would change what a shelf holds.
 */
export function settingsPath(): string {
  return join(dataRoot(), 'settings.json')
}

/**
 * One book's notes.
 *
 * Inside the book's own directory rather than in a store of its own, so that
 * removing a book removes what was written in it: a note whose passage no
 * longer exists is a row that can only report its own uselessness.
 */
export function notesPath(id: string): string {
  return join(bookDir(id), 'notes.json')
}

/**
 * One book's reading sessions.
 *
 * Beside `notes.json` in the book's own directory for the same reason: removing
 * a book removes the time spent in it, and a book directory copied to another
 * machine carries its history with it.
 */
export function readingPath(id: string): string {
  return join(bookDir(id), 'reading.json')
}

/** The directory holding a book's stored images. */
export function assetsDir(id: string): string {
  return join(bookDir(id), 'assets')
}

/**
 * The AI reading companion's marks for a book.
 *
 * Beside `notes.json` and for the same reason: it is a record about one book,
 * and removing the book must remove the model calls spent on it.
 */
export function focusPath(id: string): string {
  return join(bookDir(id), 'focus.json')
}

/**
 * The AI reading companion's translations for a book.
 *
 * Beside `focus.json` and for the same reason: it is a record about one book,
 * and removing the book must remove the model calls spent on it. One file for
 * the whole book, holding one record per chapter: the chapter and the language
 * are both in the record, so asking for another language replaces this chapter's
 * entry rather than accumulating a copy of the book per language.
 */
export function translationPath(id: string): string {
  return join(bookDir(id), 'translation.json')
}

/**
 * The cover the source file declared.
 *
 * It is kept under its own name even after the reader uploads one, because the
 * reader's own image is an override rather than a replacement: removing the
 * upload must give the book its jacket back, and a book that lost its jacket to
 * a discarded experiment would have no way to recover it (re-importing the file
 * is refused as a duplicate).
 */
export function sourceCoverPath(id: string, extension: string): string {
  return join(assetsDir(id), `cover-source${extension}`)
}

/** The cover the reader uploaded, which wins over the source's while it exists. */
export function uploadedCoverPath(id: string, extension: string): string {
  return join(assetsDir(id), `cover-uploaded${extension}`)
}

/**
 * The single-cover name written before covers had two slots.
 *
 * Read only by the migration in `library.ts`, which moves such a file to the
 * slot its record implies; nothing writes it any more.
 */
export function legacyCoverPath(id: string, extension: string): string {
  return join(assetsDir(id), `cover${extension}`)
}
