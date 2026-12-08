/**
 * The TXT parser: encoding, chapter splitting, paragraphs.
 *
 * Plain text is the format with no metadata at all, so everything the library
 * needs has to be inferred: the encoding, where a chapter starts, and which line
 * breaks are paragraph breaks rather than hard wraps. Each inference is a guess,
 * and each guess is made conservatively — when a signal is weak the text stays
 * as one chapter instead of being split on a wrong pattern.
 */

import type { Chapter, OutlineEntry } from '../../shared/contract.js'
import { ImportError, type ParsedBook } from './types.js'
import { extractText, pickTitle, sanitizeChapter } from '../normalize.js'

/**
 * Decode bytes as text.
 *
 * Order matters: a BOM is authoritative, then strict UTF-8, then GB18030, which
 * is what a Chinese-language text file usually is when it is not UTF-8. A file
 * that fails all three is refused rather than stored as mojibake.
 */
export function decodeText(bytes: Uint8Array): { text: string; encoding: string } {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { text: new TextDecoder('utf-8').decode(bytes.subarray(3)), encoding: 'utf-8' }
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(bytes.subarray(2)), encoding: 'utf-16le' }
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(bytes.subarray(2)), encoding: 'utf-16be' }
  }

  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), encoding: 'utf-8' }
  } catch {
    // Not valid UTF-8. GB18030 is a superset of GBK and GB2312, so it decodes
    // every Chinese legacy text file without a separate detector.
    try {
      return { text: new TextDecoder('gb18030').decode(bytes), encoding: 'gb18030' }
    } catch {
      throw new ImportError('The file is not UTF-8, UTF-16 or GB18030 text.')
    }
  }
}

/**
 * Patterns that begin a chapter heading on their own line.
 *
 * Each is anchored and deliberately narrow. A line matching one of these still
 * has to be short and preceded by a blank line (see {@link splitChapters}), so a
 * sentence that happens to contain "第一章" mid-paragraph is not a boundary.
 */
const CHAPTER_PATTERNS: readonly RegExp[] = [
  /^第\s*[0-9零一二三四五六七八九十百千万两]+\s*[章回节卷部篇]/u,
  /^(?:序言|序章|序|楔子|引子|前言|后记|尾声|终章|附录|番外)(?:\s|$|[:：])/u,
  /^(?:chapter|part|book)\s+[0-9ivxlcdm]+/iu,
  /^[0-9]{1,4}[.、]\s*\S/u,
]

/** A line that looks like a heading, or null. */
function headingOf(line: string): string | null {
  const value = line.trim()
  if (value === '' || value.length > 60) return null
  for (const pattern of CHAPTER_PATTERNS) {
    if (pattern.test(value)) return value
  }
  return null
}

/**
 * Split a text book into chapters.
 *
 * A candidate boundary only counts when the line before it is blank, which is
 * how a heading is set apart in every plain-text book worth reading. A file with
 * no such boundary is one chapter.
 */
function splitChapters(text: string): { title: string | null; body: string[] }[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const chapters: { title: string | null; body: string[] }[] = []
  let current: { title: string | null; body: string[] } = { title: null, body: [] }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? ''
    const heading = headingOf(line)
    const previousBlank = index === 0 || (lines[index - 1] ?? '').trim() === ''
    if (heading !== null && previousBlank) {
      if (current.body.some((entry) => entry.trim() !== '')) chapters.push(current)
      current = { title: heading, body: [] }
      continue
    }
    current.body.push(line)
  }
  if (current.body.some((entry) => entry.trim() !== '')) chapters.push(current)

  if (chapters.length === 0) return [{ title: null, body: lines }]
  return chapters
}

/**
 * Turn one chapter's lines into paragraphs.
 *
 * Two signals: a blank line ends a paragraph, and a line that opens with the
 * two full-width spaces Chinese typography uses for indentation starts a new
 * one. A line that ends mid-sentence is a hard wrap and is joined to the next,
 * which is what makes a wrapped novel read as paragraphs instead of as verse.
 */
function toParagraphs(lines: readonly string[]): string[] {
  const paragraphs: string[] = []
  let current = ''

  const flush = (): void => {
    const value = current.trim()
    if (value !== '') paragraphs.push(value)
    current = ''
  }

  for (const raw of lines) {
    const line = raw.replace(/\s+$/u, '')
    if (line.trim() === '') {
      flush()
      continue
    }
    const indented = /^(?:\u3000\u3000| {2,}|\t)/u.test(line)
    if (indented && current.trim() !== '') flush()
    const piece = line.replace(/^[\u3000\s]+/u, '')
    if (current === '') {
      current = piece
      continue
    }
    // A line that ends a sentence is complete; one that does not was wrapped by
    // the source's own width and belongs to the same paragraph.
    if (/[。！？…”』」）.!?;；:：]$/u.test(current)) {
      flush()
      current = piece
    } else {
      current = `${current}${/\b[a-z]$/u.test(current) ? ' ' : ''}${piece}`
    }
  }
  flush()
  return paragraphs
}

/** Escape text for inclusion in markup, since a paragraph is written as HTML. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/gu, '&amp;')
    .replace(/</gu, '&lt;')
    .replace(/>/gu, '&gt;')
}

/**
 * Parse a plain-text book.
 *
 * @param bytes - the file's bytes.
 * @param fileName - the source name, used as a title when the text has none.
 */
export function parseText(bytes: Uint8Array, fileName: string): ParsedBook {
  const { text } = decodeText(bytes)
  if (text.trim() === '') throw new ImportError('The file is empty.')

  const pieces = splitChapters(text)
  const chapters: Chapter[] = []
  const outline: OutlineEntry[] = []

  for (const piece of pieces) {
    const paragraphs = toParagraphs(piece.body)
    if (paragraphs.length === 0) continue
    const markup = paragraphs.map((entry) => `<p>${escapeHtml(entry)}</p>`).join('')
    const html = sanitizeChapter(markup)
    const projected = extractText(html)
    const index = chapters.length
    const title = pickTitle([piece.title ?? undefined, paragraphs[0]?.slice(0, 40)], index)
    chapters.push({ index, title, html, text: projected, chars: projected.length })
    outline.push({ chapterIndex: index, title, depth: 0 })
  }

  if (chapters.length === 0) throw new ImportError('The file has no readable paragraphs.')

  return {
    format: 'text',
    title: titleFromFileName(fileName),
    author: '',
    chapters,
    outline,
    assets: new Map(),
    cover: null,
  }
}

/** The file name without its suffix, as a fallback book title. */
export function titleFromFileName(fileName: string): string {
  const base = fileName.split(/[\\/]/u).pop() ?? fileName
  const withoutSuffix = base.replace(/\.[^.]+$/u, '')
  return withoutSuffix.trim() === '' ? base : withoutSuffix.trim()
}
