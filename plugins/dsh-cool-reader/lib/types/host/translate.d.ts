/**
 * The companion's translation call: one chapter, block by block.
 *
 * The answer is asked for as plain lines rather than JSON, and in the same block
 * order as the request, because that order is what lets the page place each
 * translation under the paragraph it belongs to. A model that merges, splits or
 * skips a paragraph is caught by the count check in `recordTranslation` and the
 * whole answer is refused — the only safe failure here, since a shifted list
 * would put every later paragraph's translation under the wrong text.
 */
import type { Chapter, FocusModel, TranslationRecord } from '../shared/contract.js';
/**
 * Translate one chapter.
 *
 * @param ctx - the Host plugin context.
 * @param pinned - the route the settings dialog stored, or null to follow DSH.
 * @param language - the language the reader asked for.
 * @param chapter - the chapter to translate.
 * @returns the record to store.
 * @throws when no model is configured, the call fails, or the answer holds a
 *   different number of blocks than the chapter.
 */
export declare function translateChapter(ctx: any, pinned: FocusModel | null, language: string, chapter: Chapter): Promise<TranslationRecord>;
//# sourceMappingURL=translate.d.ts.map