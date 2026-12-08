/**
 * The shape every parser produces.
 *
 * Three formats, one result: the import pipeline stores what a parser returns
 * without knowing which parser produced it. That is what keeps the library,
 * the reading view and every later feature format-agnostic.
 */

import type { BookFormat, Chapter, OutlineEntry } from '../../shared/contract.js'

/** One parsed book, ready to be stored. */
export interface ParsedBook {
  /** The format that produced it, recorded on the book. */
  format: BookFormat
  /** Display title resolved from the source's own metadata. */
  title: string
  /** Author, empty when the source names none. */
  author: string
  /** Chapters in reading order, already sanitized and text-projected. */
  chapters: Chapter[]
  /** The table of contents; at minimum one entry per chapter. */
  outline: OutlineEntry[]
  /**
   * Images the chapters reference, keyed by the file name they are stored under.
   * An EPUB chapter's `src` has already been rewritten to that name.
   */
  assets: Map<string, Uint8Array>
  /** The cover image, and the extension its bytes call for. */
  cover: { data: Uint8Array; extension: string } | null
}

/** A parser refusing a file, with a message a reader can act on. */
export class ImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImportError'
  }
}

/** Bytes of an image and the extension to store it under, judged by its magic. */
export function sniffImage(data: Uint8Array): { extension: string } | null {
  if (data.length < 12) return null
  if (data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) return { extension: '.png' }
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return { extension: '.jpg' }
  if (data[0] === 0x47 && data[1] === 0x49 && data[2] === 0x46) return { extension: '.gif' }
  if (data[0] === 0x52 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x46 &&
      data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50) return { extension: '.webp' }
  if (data[0] === 0x42 && data[1] === 0x4d) return { extension: '.bmp' }
  return null
}

/** The media type an extension is served as. */
export function mediaTypeOf(extension: string): string {
  switch (extension.toLowerCase()) {
    case '.png': return 'image/png'
    case '.jpg':
    case '.jpeg': return 'image/jpeg'
    case '.gif': return 'image/gif'
    case '.webp': return 'image/webp'
    case '.bmp': return 'image/bmp'
    case '.svg': return 'image/svg+xml'
    default: return 'application/octet-stream'
  }
}
