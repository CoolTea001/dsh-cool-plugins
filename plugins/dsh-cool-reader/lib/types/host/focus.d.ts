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
import { type Chapter, type FocusRecord } from '../shared/contract.js';
/** Hash of the chapter text a record was located in. */
export declare function textHashOf(text: string): string;
/**
 * One chapter's stored marks, when they were located in the text on screen.
 *
 * @param bookId - the book being read.
 * @param chapterIndex - the chapter being read.
 * @param text - that chapter's current text, hashed to check the record.
 * @returns the record, or null when this chapter has none for this text.
 */
export declare function readFocus(bookId: string, chapterIndex: number, text: string): Promise<FocusRecord | null>;
/**
 * Write one chapter's marks, replacing whatever this chapter had.
 *
 * @param bookId - the book being read.
 * @param record - the marks to keep.
 */
export declare function writeFocus(bookId: string, record: FocusRecord): Promise<void>;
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
export declare function locateQuotes(chapter: Chapter, quotes: readonly unknown[], model: string): FocusRecord;
//# sourceMappingURL=focus.d.ts.map