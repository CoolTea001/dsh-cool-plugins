/**
 * The AI reading companion's analysis: one model call per chapter.
 *
 * The Host asks the model that DSH is already using for its default selection to
 * name the passages a reader should slow down on, and turns the answer into the
 * character offsets the page draws.
 *
 * The prompt asks for JSON because the answer is a list of quotations, and the
 * parser here is deliberately forgiving in one direction only: a quote that
 * cannot be found in the chapter is dropped, and a malformed answer is an error
 * rather than an empty set of marks. "The model found nothing" and "the model
 * answered something this module could not read" look the same on the page —
 * no dashes — and only one of them is worth a reader waiting through twice.
 */
import { type Chapter, type FocusModel, type FocusRecord } from '../shared/contract.js';
/** One model call's answer, plus the route that produced it. */
export interface AnalysisAnswer {
    quotes: string[];
    /** `provider/model`, recorded in the stored record. */
    model: string;
}
/**
 * Ask the default model which passages of one chapter to mark.
 *
 * @param ctx - the Host plugin context.
 * @param pinned - the route the settings dialog stored, or null to follow DSH.
 * @param bookTitle - the book's title.
 * @param chapter - the chapter to analyse.
 * @returns the quotes and the route that produced them.
 * @throws when no model is configured, the call fails, or the answer is unreadable.
 */
export declare function analyseChapter(ctx: any, pinned: FocusModel | null, bookTitle: string, chapter: Chapter): Promise<AnalysisAnswer>;
/**
 * The store record one analysis produces.
 *
 * Kept here rather than in the route so the location rules stay in one place:
 * the route knows about HTTP, and this module knows what a quote means.
 *
 * @param chapter - the chapter that was analysed.
 * @param answer - what the model returned.
 */
export declare function recordOf(chapter: Chapter, answer: AnalysisAnswer): FocusRecord;
//# sourceMappingURL=analyse.d.ts.map