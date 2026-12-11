/**
 * The bridge between a chapter's stored character offsets and the rendered page.
 *
 * Every durable position in this plugin — the reading progress, a note's anchor,
 * and later an AI citation — is an offset into `Chapter.text`, which the Host
 * projected from the sanitized markup at import. But the page is not that
 * string: it is a DOM tree whose text nodes carry the whitespace between an
 * EPUB's tags, and whose blocks are separated by real elements rather than by
 * the newline the projection inserted.
 *
 * So the two coordinate systems differ, and the difference is not constant: an
 * EPUB with indented markup has whole runs of `\n` that the projection folds
 * away, while a `<p>`-per-paragraph text book has almost none. The functions
 * here build the exact correspondence once per chapter by walking the page the
 * way the projection walked the markup, and answer both directions from it.
 *
 * Everything that reads or writes a position goes through this module. Before
 * it existed, `reading.tsx` counted raw text nodes and the Host counted folded
 * blocks: the progress it wrote pointed at the wrong character, and only worked
 * because it was read back by the same wrong rule.
 *
 * The one invariant that matters is stated in {@link buildTextMap}: the map's
 * text must equal the chapter's `text`, character for character. It is checked
 * rather than assumed, because a rule that silently drifts from the Host's would
 * place every note on the wrong sentence with nothing to show for it.
 */
/**
 * One run of characters that maps one-to-one onto a stretch of a text node.
 *
 * Runs are cut at every place the projection did something the page did not:
 * a run of spaces that folded into one character is a run of its own, because
 * inside it a map offset no longer advances the DOM offset by the same amount.
 * Keeping that invariant — `domOffset = domStart + (mapOffset - start)` — is what
 * lets {@link rangeOfOffsets} be a subtraction instead of a search.
 */
export interface TextRun {
    node: Text;
    /** First character of this run, as an index into the map's text. */
    start: number;
    /** Just past the last character of this run. */
    end: number;
    /** The character offset inside `node` that `start` corresponds to. */
    domStart: number;
}
/** A chapter's page, as text plus the runs that make it up. */
export interface TextMap {
    /** The reading-order text, which should equal `Chapter.text`. */
    text: string;
    runs: readonly TextRun[];
    /**
     * The character range of each block, in reading order.
     *
     * A block is one line of {@link text}, so this is the DOM side of the pairing a
     * translation uses: block `i` of the chapter and block `i` of this list are the
     * same paragraph. Built from the finished text by {@link blocksOfText}, so the
     * count always matches the Host's own split.
     */
    blocks: readonly BlockRange[];
}
/** One block's characters, as a range into {@link TextMap.text}. */
export interface BlockRange {
    /** Character offset this block starts at. */
    start: number;
    /** Just past this block's last character. The newline after it is not included. */
    end: number;
}
/**
 * The character range of every block of a chapter's text.
 *
 * Derived from the finished text rather than collected as the walk goes, so this
 * list is always exactly the split the Host's projection makes — a block the page
 * drew as one paragraph but the text has no newline for cannot become a block
 * here, and the two halves cannot disagree about how many paragraphs a chapter
 * has. A translation is paired by this index, which is why it is computed from
 * the same string the Host translated.
 *
 * @param text - a chapter's reading-order text.
 */
export declare function blocksOfText(text: string): BlockRange[];
/**
 * Build the offset map for one rendered chapter.
 *
 * The walk mirrors the Host's `extractText`: block boundaries flush the current
 * line, every run of spaces and tabs inside a block folds to one space, and
 * blocks are joined with a newline. Because it reads the DOM rather than the
 * markup, the boundaries are real elements and the text is what the browser
 * actually drew.
 *
 * Whitespace between blocks is skipped rather than folded: it exists only
 * because the markup had a newline between two tags, and the projection dropped
 * it too. That, and the folding rule, are the two places the two implementations
 * have to agree exactly.
 *
 * @param root - the element holding the chapter's markup.
 * @returns the text and its runs. Callers must compare `text` against the
 *   chapter's own text before trusting the offsets.
 */
export declare function buildTextMap(root: HTMLElement): TextMap;
/**
 * Build the map with no folding at all: every text node, whole.
 *
 * This is the fallback for a chapter whose projection the folded walk could not
 * reproduce — a markup shape the mirrored block list does not know. It cannot
 * place a note on an exact character relative to `Chapter.text`, but it keeps
 * the reader's position working, which is the one thing that must not stop.
 *
 * @param root - the element holding the chapter's markup.
 */
export declare function buildRawTextMap(root: HTMLElement): TextMap;
/**
 * The DOM range covering a character range of the chapter's text.
 *
 * A range may start and end in different nodes, which is the ordinary case: a
 * sentence with one emphasised word in it spans three text nodes.
 *
 * @param map - the chapter's map.
 * @param start - first character, as an index into the chapter's text.
 * @param end - just past the last character.
 * @returns the range, or null when either end falls outside the map.
 */
export declare function rangeOfOffsets(map: TextMap, start: number, end: number): Range | null;
/**
 * The character range of a DOM range, in the chapter's own coordinates.
 *
 * @param map - the chapter's map.
 * @param range - a range over the rendered page.
 * @returns the offsets, or null when the range covers no mapped character —
 *   which is what a selection of the whitespace between two paragraphs is.
 */
export declare function offsetsOfRange(map: TextMap, range: Range): {
    start: number;
    end: number;
} | null;
/**
 * The text offset of one point in the page.
 *
 * @param map - the chapter's map.
 * @param node - the point's container.
 * @param offset - the point's offset inside that container.
 */
export declare function offsetOfPoint(map: TextMap, node: Node, offset: number): number | null;
/**
 * The box of the character at one offset, for scrolling a position into view.
 *
 * A range rather than an element's box, because the question is where one
 * character sits — an element's box says where the paragraph starts.
 *
 * @param map - the chapter's map.
 * @param offset - a character offset into the chapter's text.
 */
export declare function boxOfOffset(map: TextMap, offset: number): DOMRect | null;
/**
 * The character offset of the first character visible at the scroll port's top.
 *
 * This is the inverse of {@link boxOfOffset}, and it is exact rather than
 * per-element: the run crossing the top edge is found first, then the character
 * inside it by bisection over ranges, because a paragraph can be the whole
 * screen and its start is usually scrolled well out of sight.
 *
 * A run whose own text has no box is skipped. An EPUB's markup arrives with the
 * whitespace between its tags, so a chapter opens with a run of `\n` nodes that
 * lay out at the origin with a zero-height rect: their `bottom` (0) satisfies
 * `>= base.top` (0), and taking the first of them reported offset 0 no matter
 * how far down the reader had scrolled.
 *
 * @param map - the chapter's map.
 * @param scroller - the pane that scrolls the page.
 */
export declare function offsetAtViewportTop(map: TextMap, scroller: HTMLElement): number;
//# sourceMappingURL=text-map.d.ts.map