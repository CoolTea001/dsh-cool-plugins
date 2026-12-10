/**
 * The two file primitives the book store and the note store share.
 *
 * Both stores write JSON documents that a reader may be mid-way through
 * reading when the next write lands: `meta.json` on every progress update, and
 * a book's `notes.json` on every underline. Neither can afford a truncated
 * file, and neither wants a half-written document to be read back as "no data"
 * — which is exactly what a plain `writeFile` plus a concurrent `readFile`
 * produces.
 *
 * Moving them out of `library.ts` is what keeps that guarantee in one place
 * once there are two stores: a note store that quietly reimplemented the
 * rename would be a second guarantee to keep in step.
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

/**
 * Write a file through a temporary sibling and a rename.
 *
 * A rename inside one directory is atomic on every platform this runs on, so a
 * reader that opens the book mid-write sees the previous complete file rather
 * than a truncated one.
 *
 * @param path - the destination document.
 * @param data - its complete new contents.
 */
export async function writeFileAtomic(path: string, data: string): Promise<void> {
  const directory = dirname(path)
  await mkdir(directory, { recursive: true })
  const temporary = join(directory, `.${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.tmp`)
  await writeFile(temporary, data, 'utf8')
  await rename(temporary, path)
}

/**
 * Read and parse one JSON document, or null when it is absent or unreadable.
 *
 * A malformed document is the same answer as a missing one: both are "this
 * store has nothing for you", and a caller that cannot tell them apart is a
 * caller that would have to invent a third state for a case it cannot fix.
 *
 * @param path - the document to read.
 */
export async function readJson<T>(path: string): Promise<T | null> {
  try {
    const text = await readFile(path, 'utf8')
    return JSON.parse(text) as T
  } catch {
    return null
  }
}
