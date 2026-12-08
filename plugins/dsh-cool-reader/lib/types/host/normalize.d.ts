/**
 * Normalization: turning arbitrary book markup into something the reader owns.
 *
 * Publisher CSS is dropped on purpose. The reading view re-typesets every book
 * with one stylesheet, which is what makes a light, a sepia and a dark theme
 * work on every book without per-book exceptions, and what keeps a hostile
 * stylesheet in an EPUB from reaching the page at all.
 *
 * What survives is structure that carries meaning: headings, paragraphs,
 * quotations, code, lists, tables, images and emphasis. What does not is
 * everything that only made sense inside the publisher's own layout — fonts,
 * colours, absolute positioning, floats, margins.
 *
 * Two outputs come out of one pass, and they must agree:
 *
 * - `html`, which the view renders, and
 * - `text`, the reading-order concatenation of its text nodes, whose character
 *   offsets are what progress and annotations index into.
 *
 * The text is produced from the sanitized markup rather than from the source, so
 * the two cannot describe different books.
 */
/**
 * Sanitize one chapter's markup with the reader's allowlist.
 *
 * @param markup - the chapter as the parser produced it.
 * @returns safe HTML, with no script, style or event handler surviving.
 */
export declare function sanitizeChapter(markup: string): string;
/**
 * Extract reading-order text from sanitized markup.
 *
 * A browser would do this with `innerText`, but the Host has no DOM. This walks
 * the tags instead and inserts the separators a reader would perceive: a line
 * break between block elements, a space between inline ones. The result is what
 * a character offset in a bookmark points at, so the rule has to be stable — it
 * is stated once here and never recomputed from a different rule at read time.
 *
 * @param html - sanitized chapter markup.
 * @returns the chapter's text, blocks separated by newlines.
 */
export declare function extractText(html: string): string;
/**
 * Give a chapter a title, falling back through the places one may be found.
 *
 * @param candidates - TOC label, first heading, first line of text.
 * @returns the first non-empty candidate, or a numbered placeholder.
 */
export declare function pickTitle(candidates: readonly (string | undefined)[], index: number): string;
/**
 * Drop a chapter's opening block when it only repeats the chapter's own title.
 *
 * Publishers set a chapter heading as a bold paragraph as often as an `<h1>`,
 * and calibre's conversions carry that paragraph into the body. The reading
 * view draws the title itself, so both would appear — the title twice, one of
 * them styled as prose. Removing it here rather than in the view is what keeps
 * `html` and the `text` projection describing the same chapter, which every
 * stored offset depends on.
 *
 * Only a block whose whole text is the title is dropped: a first paragraph that
 * opens with the title and then continues is the chapter's real first sentence.
 *
 * @param html - sanitized chapter markup.
 * @param title - the title chosen for the chapter.
 * @returns the markup, without that block when it was a duplicate.
 */
export declare function dropRepeatedTitle(html: string, title: string): string;
/**
 * Take the opening sentence of a chapter, for a library card and a preview.
 *
 * @param text - the chapter's reading-order text.
 * @param limit - longest excerpt, in characters.
 */
export declare function excerptOf(text: string, limit?: number): string;
//# sourceMappingURL=normalize.d.ts.map