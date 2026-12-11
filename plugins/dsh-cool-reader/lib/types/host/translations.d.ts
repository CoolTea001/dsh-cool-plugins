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
import { type Chapter, type TranslationRecord } from '../shared/contract.js';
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
export declare function blocksOf(text: string): string[];
/** Hash of the chapter text a record was produced from. */
export declare function textHashOf(text: string): string;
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
export declare function readTranslation(bookId: string, chapterIndex: number, text: string, language: string): Promise<TranslationRecord | null>;
/**
 * Write one chapter's translation, replacing whatever this chapter had.
 *
 * @param bookId - the book being read.
 * @param record - the translation to keep.
 */
export declare function writeTranslation(bookId: string, record: TranslationRecord): Promise<void>;
/**
 * The chapter's blocks, or the reason it cannot be translated.
 *
 * @param chapter - the chapter about to be translated.
 * @throws when the chapter is empty or has more blocks than one answer can hold.
 */
export declare function assertTranslateable(chapter: Chapter): string[];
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
export declare function recordTranslation(chapter: Chapter, language: string, model: string, raw: string, expected: number): TranslationRecord;
//# sourceMappingURL=translations.d.ts.map