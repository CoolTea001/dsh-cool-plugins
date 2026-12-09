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

import { createHash } from 'node:crypto'
import { FORMAT_OF_SUFFIX, MAX_SOURCE_BYTES, type BookFormat, type ImportResult } from '../shared/contract.js'
import { readMeta, saveBook, toSummary } from './library.js'
import { ImportError, type ParsedBook } from './parsers/types.js'
import { parseEpub } from './parsers/epub.js'
import { parseMarkdown } from './parsers/markdown.js'
import { parseText, titleFromFileName } from './parsers/text.js'

/** The parser each format uses. */
function parse(format: BookFormat, bytes: Uint8Array, fileName: string): ParsedBook {
  switch (format) {
    case 'epub': return parseEpub(bytes, fileName)
    case 'markdown': return parseMarkdown(bytes, fileName)
    case 'text': return parseText(bytes, fileName)
  }
}

/** The format a file name calls for, or null when this version does not take it. */
export function formatOfFileName(fileName: string): BookFormat | null {
  const match = /(\.[a-z0-9]+)$/iu.exec(fileName.trim())
  if (match === null) return null
  return FORMAT_OF_SUFFIX[(match[1] ?? '').toLowerCase()] ?? null
}

/**
 * Import one file.
 *
 * @param fileName - the name the file arrived with, used for its suffix and as
 *   a fallback title.
 * @param bytes - the file's complete bytes.
 */
export async function importBook(fileName: string, bytes: Uint8Array): Promise<ImportResult> {
  const name = fileName.trim() === '' ? 'untitled' : fileName

  if (bytes.length === 0) return { name, status: 'failed', error: 'The file is empty.' }
  if (bytes.length > MAX_SOURCE_BYTES) {
    return { name, status: 'failed', error: `The file is larger than ${Math.round(MAX_SOURCE_BYTES / 1024 / 1024)} MB.` }
  }

  const format = formatOfFileName(name)
  if (format === null) {
    return { name, status: 'failed', error: 'Only .epub, .md and .txt files can be imported.' }
  }

  let parsed: ParsedBook
  try {
    parsed = parse(format, bytes, name)
  } catch (error) {
    // An `ImportError` carries a message written for the reader; anything else
    // is a parser defect and is reported by its own message rather than guessed.
    const message = error instanceof ImportError
      ? error.message
      : `The file could not be read: ${error instanceof Error ? error.message : String(error)}`
    return { name, status: 'failed', error: message }
  }

  // Identity is the bytes, not the name: importing the same book twice under two
  // file names stores it once, and a genuinely different edition is a different
  // book rather than an overwrite.
  const contentHash = createHash('sha256').update(bytes).digest('hex')
  const id = contentHash.slice(0, 32)

  // `saveBook` replaces what is at the id, so an existing directory means these
  // exact bytes are already in the library. Report it instead of silently
  // re-importing, and let the page offer to open the copy that exists.
  const existing = await readMeta(id)
  if (existing !== null) {
    return { name, status: 'duplicate', existing: toSummary(existing) }
  }

  const chapters = parsed.chapters
  const totalChars = chapters.reduce((sum, chapter) => sum + chapter.chars, 0)

  try {
    const book = await saveBook(
      {
        id,
        title: parsed.title.trim() === '' ? titleFromFileName(name) : parsed.title.trim(),
        author: parsed.author.trim(),
        format: parsed.format,
        chapterCount: chapters.length,
        chars: totalChars,
        contentHash,
        importedAt: new Date().toISOString(),
        openedAt: null,
        progress: null,
        // Both slots start empty: `saveBook` fills the source one when the file
        // declared a cover, and the uploaded one stays empty until a reader
        // replaces what the book came with.
        sourceCoverExtension: null,
        uploadedCoverExtension: null,
        sourceCoverUpdatedAt: null,
        uploadedCoverUpdatedAt: null,
        editedAt: {},
        outline: parsed.outline,
      },
      chapters,
      parsed.assets,
      parsed.cover,
    )
    return { name, status: 'added', book }
  } catch (error) {
    return { name, status: 'failed', error: error instanceof Error ? error.message : String(error) }
  }
}
