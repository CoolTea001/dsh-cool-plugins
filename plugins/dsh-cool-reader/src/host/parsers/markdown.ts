/**
 * The Markdown parser.
 *
 * A Markdown book is rendered to HTML by `marked` and then goes through exactly
 * the same sanitizer and the same chapter model as an EPUB, so it behaves like
 * one everywhere downstream. Headings at level one or two are chapter
 * boundaries; a document with no such heading is a single chapter.
 */

import { marked } from 'marked'
import type { Chapter, OutlineEntry } from '../../shared/contract.js'
import { ImportError, type ParsedBook } from './types.js'
import { decodeText, titleFromFileName } from './text.js'
import { extractText, pickTitle, sanitizeChapter } from '../normalize.js'

/** A Markdown document split at its top-level headings. */
interface Section {
  /** The heading's text, or null for the leading section before any heading. */
  title: string | null
  /** The Markdown that belongs to this section, heading excluded. */
  body: string
}

/**
 * Split a Markdown document at level-1 and level-2 headings.
 *
 * Only the two top levels split a book. A level-3 heading is a sub-section
 * inside a chapter, and splitting on it would turn a normal book into hundreds
 * of one-paragraph chapters.
 */
function splitSections(source: string): Section[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const sections: Section[] = []
  let current: Section = { title: null, body: '' }
  // A fenced block may contain a line that looks like a heading, so the scan
  // tracks the fence and never splits inside one.
  let fence: string | null = null

  for (const line of lines) {
    const fenceMatch = /^\s{0,3}(```+|~~~+)/u.exec(line)
    if (fenceMatch !== null) {
      const marker = fenceMatch[1] ?? '```'
      if (fence === null) fence = marker
      else if (marker.startsWith(fence[0] ?? '`')) fence = null
      current.body += `${line}\n`
      continue
    }
    const heading = fence === null ? /^(#{1,2})\s+(.+?)\s*#*\s*$/u.exec(line) : null
    if (heading !== null) {
      if (current.body.trim() !== '' || current.title !== null) sections.push(current)
      current = { title: (heading[2] ?? '').trim(), body: '' }
      continue
    }
    current.body += `${line}\n`
  }
  if (current.body.trim() !== '' || current.title !== null) sections.push(current)
  return sections
}

/**
 * Parse a Markdown book.
 *
 * @param bytes - the file's bytes.
 * @param fileName - the source name, used as a title when the document has none.
 */
export function parseMarkdown(bytes: Uint8Array, fileName: string): ParsedBook {
  const { text } = decodeText(bytes)
  if (text.trim() === '') throw new ImportError('The file is empty.')

  const sections = splitSections(text)
  const chapters: Chapter[] = []
  const outline: OutlineEntry[] = []

  // The document's first level-1 heading is the book's title, the way a
  // Markdown book is normally written; it is still a chapter if it has a body.
  const declaredTitle = /^\s*#\s+(.+)$/mu.exec(text)?.[1]?.trim()

  for (const section of sections) {
    const rendered = marked.parse(section.body, { async: false })
    const html = sanitizeChapter(typeof rendered === 'string' ? rendered : '')
    const projected = extractText(html)
    if (projected.trim() === '' && section.title === null) continue
    const index = chapters.length
    // The heading that split this chapter is not in `body`, so it is the only
    // place its title can come from — the reading view has nothing else to draw.
    const title = pickTitle([section.title ?? undefined, projected.slice(0, 40)], index)
    chapters.push({ index, title, html, text: projected, chars: projected.length })
    outline.push({ chapterIndex: index, title, depth: 0 })
  }

  if (chapters.length === 0) throw new ImportError('The document has no readable content.')

  return {
    format: 'markdown',
    title: declaredTitle !== undefined && declaredTitle !== '' ? declaredTitle : titleFromFileName(fileName),
    author: '',
    chapters,
    outline,
    assets: new Map(),
    cover: null,
  }
}
