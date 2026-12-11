/**
 * The focus store: one `focus.json` inside each book's directory.
 *
 * The AI reading companion marks passages a reader should slow down on, and the
 * page draws them as a dashed line. Two decisions shape this module:
 *
 * 1. **The model quotes, this module locates.** The prompt asks for the passages
 *    themselves, not for character offsets. A language model cannot count
 *    characters in a chapter it was handed, so an offset from one lands near
 *    enough to the passage to look right and far enough to be wrong — and a line
 *    drawn under the wrong sentence is worse than no line. The quote is found in
 *    `Chapter.text` here.
 * 2. **The record is cached, keyed by a hash of the chapter's text.** Analysing a
 *    chapter costs a model call and several seconds; a reader who turns the
 *    switch off and on again, or comes back tomorrow, should not pay that twice.
 *    A re-import that changed the text changes the hash, so a stale record is
 *    refused rather than drawn against offsets that no longer mean anything.
 *
 * The caps in `contract.ts` are enforced here rather than trusted from the
 * model: an answer that covers a third of the chapter has marked nothing, and
 * the page would happily draw every span it was given.
 */

import { createHash } from 'node:crypto'
import {
  MAX_FOCUS_SHARE,
  MAX_FOCUS_SPANS,
  MIN_FOCUS_SPAN_CHARS,
  MIN_SHARE_CHAPTER_CHARS,
  collapseWhitespace,
  type Chapter,
  type FocusRecord,
  type FocusSpan,
} from '../shared/contract.js'
import { readJson, writeFileAtomic } from './files.js'
import { focusPath } from './paths.js'

/** What `focus.json` stores. */
interface FocusFile {
  /** The shape this document was written in, so a later version can read it. */
  version: number
  chapters: FocusRecord[]
}

/** The version this module writes. */
const FOCUS_FILE_VERSION = 1

/** Hash of the chapter text a record was located in. */
export function textHashOf(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16)
}

/** Whether a value is a span this version can draw. */
function isSpan(value: unknown): value is FocusSpan {
  if (value === null || typeof value !== 'object') return false
  const span = value as Record<string, unknown>
  return Number.isInteger(span.start)
    && Number.isInteger(span.end)
    && (span.start as number) >= 0
    && (span.end as number) > (span.start as number)
}

/** Whether a value is a record this version understands. */
function isRecord(value: unknown): value is FocusRecord {
  if (value === null || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return Number.isInteger(record.chapterIndex)
    && typeof record.textHash === 'string'
    && typeof record.model === 'string'
    && typeof record.generatedAt === 'string'
    && Array.isArray(record.spans)
    && record.spans.every(isSpan)
}

/**
 * Read every focus record this book has.
 *
 * A document that is missing or malformed reads as "nothing analysed yet", which
 * costs one model call and never costs the reader the book.
 *
 * @param bookId - the book to read.
 */
async function readFileOf(bookId: string): Promise<FocusRecord[]> {
  const file = await readJson<FocusFile>(focusPath(bookId))
  if (file === null || file.version !== FOCUS_FILE_VERSION || !Array.isArray(file.chapters)) return []
  return file.chapters.filter(isRecord)
}

/**
 * One chapter's stored marks, when they were located in the text on screen.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter being read.
 * @param text - that chapter's current text, hashed to check the record.
 * @returns the record, or null when this chapter has none for this text.
 */
export async function readFocus(bookId: string, chapterIndex: number, text: string): Promise<FocusRecord | null> {
  const records = await readFileOf(bookId)
  const record = records.find((entry) => entry.chapterIndex === chapterIndex) ?? null
  if (record === null) return null
  return record.textHash === textHashOf(text) ? record : null
}

/**
 * Write one chapter's marks, replacing whatever this chapter had.
 *
 * @param bookId - the book being read.
 * @param record - the marks to keep.
 */
export async function writeFocus(bookId: string, record: FocusRecord): Promise<void> {
  const records = (await readFileOf(bookId)).filter((entry) => entry.chapterIndex !== record.chapterIndex)
  records.push(record)
  records.sort((left, right) => left.chapterIndex - right.chapterIndex)
  const file: FocusFile = { version: FOCUS_FILE_VERSION, chapters: records }
  await writeFileAtomic(focusPath(bookId), JSON.stringify(file))
}

/**
 * Locate the model's quotes in the chapter and enforce the caps.
 *
 * The quotes arrive as the model wrote them, so each one is folded to one line
 * before it is searched for: a chapter's projection collapsed its own whitespace,
 * and a quote carrying a line break would not be found in it otherwise.
 *
 * A quote that occurs more than once is placed at its first occurrence. Choosing
 * between occurrences would need the surrounding words, which the model was not
 * asked for, and the first is the one a reader is most likely to still be in
 * front of.
 *
 * @param chapter - the chapter being marked.
 * @param quotes - the passages the model named, in its own order.
 * @param model - the route that produced them, recorded for the file.
 * @returns the record to store, with a possibly empty span list.
 */
export function locateQuotes(chapter: Chapter, quotes: readonly unknown[], model: string): FocusRecord {
  const found: FocusSpan[] = []
  const seen = new Set<string>()
  for (const raw of quotes) {
    if (typeof raw !== 'string') continue
    const quote = collapseWhitespace(raw)
    if (quote.length < MIN_FOCUS_SPAN_CHARS || seen.has(quote)) continue
    const start = chapter.text.indexOf(quote)
    if (start < 0) continue
    seen.add(quote)
    found.push({ start, end: start + quote.length })
  }

  // Reading order, and no nesting: a span inside another one is a second line
  // over the same words, which the page would draw darker for no new meaning.
  found.sort((left, right) => left.start - right.start || right.end - left.end)
  const spans: FocusSpan[] = []
  let covered = 0
  let cursor = -1
  // A chapter short enough that a third of it is less than one sentence is capped
  // by count alone; see MIN_SHARE_CHAPTER_CHARS.
  const budget = chapter.text.length < MIN_SHARE_CHAPTER_CHARS
    ? Number.POSITIVE_INFINITY
    : Math.floor(chapter.text.length * MAX_FOCUS_SHARE)
  for (const span of found) {
    if (spans.length >= MAX_FOCUS_SPANS) break
    if (span.start < cursor) continue
    if (covered + (span.end - span.start) > budget) continue
    spans.push(span)
    covered += span.end - span.start
    cursor = span.end
  }

  return {
    chapterIndex: chapter.index,
    textHash: textHashOf(chapter.text),
    model,
    spans,
    generatedAt: new Date().toISOString(),
  }
}
