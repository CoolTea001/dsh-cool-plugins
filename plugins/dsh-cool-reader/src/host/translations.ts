/**
 * The translation store: one `translation.json` inside each book's directory.
 *
 * The companion translates a chapter block by block, and the page draws each
 * translation under the paragraph it belongs to. Three decisions shape this
 * module:
 *
 * 1. **A block is a line of `Chapter.text`.** The projection this plugin stores
 *    already separates paragraphs with newlines, and the page splits the rendered
 *    chapter with the same rule, so a block index pairs a translation with its
 *    paragraph without either half storing an offset. The pairing is checked
 *    against the text hash rather than trusted.
 * 2. **The record is cached, keyed by that hash and by the language.** A chapter
 *    costs one model call and several seconds; a reader who turns the switch off
 *    and on again, or comes back tomorrow, should not pay that twice. Asking for
 *    another language does not reuse the old blocks, so the language is part of
 *    the key.
 * 3. **An answer of the wrong shape is refused, not trimmed.** A block list that
 *    does not line up one-to-one with the chapter shifts every translation after
 *    the mistake onto the wrong paragraph, and a page where every translation is
 *    under the wrong paragraph is worse than a page with none.
 */

import { createHash } from 'node:crypto'
import {
  MAX_TRANSLATION_BLOCKS,
  type Chapter,
  type TranslationRecord,
} from '../shared/contract.js'
import { readJson, writeFileAtomic } from './files.js'
import { translationPath } from './paths.js'

/** What `translation.json` stores. */
interface TranslationFile {
  /** The shape this document was written in, so a later version can read it. */
  version: number
  chapters: TranslationRecord[]
}

/** The version this module writes. */
const TRANSLATION_FILE_VERSION = 1

/**
 * The chapter's blocks, as the page splits them.
 *
 * `Chapter.text` separates blocks with a single newline and folds every run of
 * spaces inside one, so the split is total: every block is non-empty, and joining
 * the result with `\n` gives the text back. The page's own split in `reading.tsx`
 * states the same rule on the rendered page.
 *
 * @param text - the chapter's reading-order text.
 */
export function blocksOf(text: string): string[] {
  return text.split('\n').filter((block) => block !== '')
}

/** Hash of the chapter text a record was produced from. */
export function textHashOf(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16)
}

/** Whether a value is a record this version understands. */
function isRecord(value: unknown): value is TranslationRecord {
  if (value === null || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return Number.isInteger(record.chapterIndex)
    && typeof record.textHash === 'string'
    && typeof record.language === 'string'
    && typeof record.model === 'string'
    && Array.isArray(record.blocks)
    && record.blocks.every((block) => typeof block === 'string')
    && typeof record.generatedAt === 'string'
}

/**
 * Read every translation record this book has.
 *
 * A document that is missing or malformed reads as "nothing translated yet",
 * which costs one model call and never costs the reader the book.
 *
 * @param bookId - the book to read.
 */
async function readFileOf(bookId: string): Promise<TranslationRecord[]> {
  const file = await readJson<TranslationFile>(translationPath(bookId))
  if (file === null || file.version !== TRANSLATION_FILE_VERSION || !Array.isArray(file.chapters)) return []
  return file.chapters.filter(isRecord)
}

/**
 * One chapter's stored translation, when it was produced from the text on screen
 * and in the language asked for.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter being read.
 * @param text - that chapter's current text, hashed to check the record.
 * @param language - the language the reader asked for.
 * @returns the record, or null when this chapter has none for this text.
 */
export async function readTranslation(
  bookId: string,
  chapterIndex: number,
  text: string,
  language: string,
): Promise<TranslationRecord | null> {
  const records = await readFileOf(bookId)
  const record = records.find((entry) => entry.chapterIndex === chapterIndex) ?? null
  if (record === null) return null
  // The language is compared before the hash because a reader who changed the
  // language is asking a new question, not disputing an old answer.
  if (record.language !== language) return null
  return record.textHash === textHashOf(text) ? record : null
}

/**
 * Write one chapter's translation, replacing whatever this chapter had.
 *
 * @param bookId - the book being read.
 * @param record - the translation to keep.
 */
export async function writeTranslation(bookId: string, record: TranslationRecord): Promise<void> {
  const records = (await readFileOf(bookId)).filter((entry) => entry.chapterIndex !== record.chapterIndex)
  records.push(record)
  records.sort((left, right) => left.chapterIndex - right.chapterIndex)
  const file: TranslationFile = { version: TRANSLATION_FILE_VERSION, chapters: records }
  await writeFileAtomic(translationPath(bookId), JSON.stringify(file))
}

/**
 * The chapter's blocks, or the reason it cannot be translated.
 *
 * @param chapter - the chapter about to be translated.
 * @throws when the chapter is empty or has more blocks than one answer can hold.
 */
export function assertTranslateable(chapter: Chapter): string[] {
  const blocks = blocksOf(chapter.text)
  if (blocks.length === 0) throw new Error('this chapter is empty')
  if (blocks.length > MAX_TRANSLATION_BLOCKS) {
    throw new Error(`this chapter has ${blocks.length} paragraphs, past the ${MAX_TRANSLATION_BLOCKS} this feature translates`)
  }
  return blocks
}

/**
 * Turn a model's answer into the record to store.
 *
 * The answer is one translated block per line rather than JSON: a chapter's own
 * text is full of quotes and braces, and a model asked to wrap them in JSON
 * produces a document that fails to parse more often than it produces a
 * paragraph list. Blank lines are dropped, and the two ways a model annotates a
 * list — leading numbering and a leading bullet — are stripped so they do not
 * become part of the translation.
 *
 * @param chapter - the chapter that was translated.
 * @param language - the language the reader asked for.
 * @param model - the route that produced the blocks, recorded for the file.
 * @param raw - the model's complete answer.
 * @param expected - how many blocks the chapter has.
 * @throws when the answer holds a different number of blocks than the chapter.
 */
export function recordTranslation(
  chapter: Chapter,
  language: string,
  model: string,
  raw: string,
  expected: number,
): TranslationRecord {
  const blocks = raw
    .replace(/^```(?:[a-z-]+)?\s*/iu, '')
    .replace(/```\s*$/u, '')
    .split('\n')
    .map((line) => line.replace(/^\s*(?:\d+\s*[.、)．]|[-*•])\s*/u, '').trim())
    .filter((line) => line !== '')
  if (blocks.length !== expected) {
    throw new Error(`the model answered ${blocks.length} paragraphs for a chapter of ${expected}`)
  }
  return {
    chapterIndex: chapter.index,
    textHash: textHashOf(chapter.text),
    language,
    model,
    blocks,
    generatedAt: new Date().toISOString(),
  }
}
