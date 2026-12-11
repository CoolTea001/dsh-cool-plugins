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
  node: Text
  /** First character of this run, as an index into the map's text. */
  start: number
  /** Just past the last character of this run. */
  end: number
  /** The character offset inside `node` that `start` corresponds to. */
  domStart: number
}

/** A chapter's page, as text plus the runs that make it up. */
export interface TextMap {
  /** The reading-order text, which should equal `Chapter.text`. */
  text: string
  runs: readonly TextRun[]
  /**
   * The character range of each block, in reading order.
   *
   * A block is one line of {@link text}, so this is the DOM side of the pairing a
   * translation uses: block `i` of the chapter and block `i` of this list are the
   * same paragraph. Built from the finished text by {@link blocksOfText}, so the
   * count always matches the Host's own split.
   */
  blocks: readonly BlockRange[]
}

/** One block's characters, as a range into {@link TextMap.text}. */
export interface BlockRange {
  /** Character offset this block starts at. */
  start: number
  /** Just past this block's last character. The newline after it is not included. */
  end: number
}

/**
 * Tags that begin a new block, mirrored from the Host's projection.
 *
 * It is a copy rather than an import because the Host's allowlist lives in a
 * module the browser bundle cannot reach (`sanitize-html`). A mismatch is what
 * {@link buildTextMap}'s self-check catches: the map's text stops equalling the
 * chapter's, and the caller falls back to raw offsets instead of silently
 * misplacing notes.
 */
const BLOCK_TAGS = new Set([
  'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tfoot',
  'tr', 'th', 'td', 'caption', 'figure', 'figcaption', 'section', 'article',
  'header', 'footer', 'aside', 'nav', 'main', 'br', 'hr',
])

/** Tags with no closing tag, which therefore never contain anything. */
const VOID_TAGS = new Set(['br', 'hr', 'img'])

/** One text node's contribution to the block being built. */
interface Segment {
  node: Text
  /** The node's text, unmodified. */
  raw: string
  /** Offset just past this segment's last character, in the raw block string. */
  rawEnd: number
}

/** One character of a folded block, and where it came from. */
interface Folded {
  char: string
  segment: Segment
  /** The raw offset inside `segment.node` this character starts at. */
  domOffset: number
  /**
   * Whether this character maps one-to-one. A folded run of whitespace does not:
   * it stands for however many spaces the markup had.
   */
  exact: boolean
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
export function blocksOfText(text: string): BlockRange[] {
  const blocks: BlockRange[] = []
  let start = 0
  for (;;) {
    const end = text.indexOf('\n', start)
    if (end < 0) {
      if (start < text.length) blocks.push({ start, end: text.length })
      return blocks
    }
    if (end > start) blocks.push({ start, end })
    start = end + 1
  }
}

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
export function buildTextMap(root: HTMLElement): TextMap {
  const runs: TextRun[] = []
  const parts: string[] = []
  let length = 0
  let segments: Segment[] = []

  /** Fold one block's raw characters into the map and close it. */
  const flush = (): void => {
    if (segments.length > 0) {
      const folded = foldBlock(segments)
      for (const run of runsOfBlock(folded, length)) runs.push(run)
      const text = folded.map((entry) => entry.char).join('')
      if (text !== '') {
        parts.push(text)
        length += text.length
        // The newline between blocks is part of the map's text but belongs to no
        // run: it is a separator the projection invented, not a character on the
        // page, so nothing can select it and nothing may map an offset onto it.
        parts.push('\n')
        length += 1
      }
    }
    segments = []
  }

  const visit = (node: Node): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node as Text
      const raw = text.textContent ?? ''
      if (raw !== '') {
        const previous = segments[segments.length - 1]
        const base = previous?.rawEnd ?? 0
        segments.push({ node: text, raw, rawEnd: base + raw.length })
      }
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    const element = node as Element
    const name = element.tagName.toLowerCase()
    // A `<br>` ends the line it stands on, and the projection flushes on it the
    // way it flushes on a block's closing tag.
    if (name === 'br') {
      flush()
      return
    }
    // An `<img>` contributes no text and no boundary: the projection ignores it
    // too, which is why a paragraph that holds only an image projects to
    // nothing rather than to a stray newline.
    if (name === 'img') return
    const block = BLOCK_TAGS.has(name) && !VOID_TAGS.has(name)
    if (block) flush()
    for (const child of element.childNodes) visit(child)
    if (block) flush()
  }

  for (const child of root.childNodes) visit(child)
  flush()

  // The last block's trailing newline is not part of the text: the projection
  // joins blocks, it does not terminate the last one.
  if (parts.length > 0 && parts[parts.length - 1] === '\n') parts.pop()

  const text = parts.join('')
  return { text, runs, blocks: blocksOfText(text) }
}

/**
 * Fold one block's segments the way the Host's projection folds a block.
 *
 * Collapsing and trimming happen on the block as a whole, not per text node:
 * `a </em><em> b` is one gap of spaces on the page and must be one space in the
 * text, which per-node folding would turn into two.
 *
 * A newline inside a block is *not* folded into a space, which is why it is not
 * in the whitespace test below: the Host folds runs of spaces and tabs, and a
 * paragraph whose text node carries a line break keeps it. Only the block's two
 * ends are trimmed of it.
 *
 * @param segments - the block's text nodes in reading order.
 * @returns one entry per surviving character.
 */
function foldBlock(segments: readonly Segment[]): Folded[] {
  const folded: Folded[] = []
  // A run of spaces is emitted as one character the first time it is seen and
  // skipped for the rest of its length.
  let inWhitespace = false
  for (const segment of segments) {
    for (let i = 0; i < segment.raw.length; i += 1) {
      const char = segment.raw[i] ?? ''
      if (char === ' ' || char === '\t' || char === '\u00a0') {
        if (inWhitespace) continue
        inWhitespace = true
        folded.push({ char: ' ', segment, domOffset: i, exact: false })
        continue
      }
      inWhitespace = false
      folded.push({ char, segment, domOffset: i, exact: true })
    }
  }
  // The trim is `String.prototype.trim`'s, which drops a newline as well as a
  // space: a chapter's markup is indented, so a block usually opens with one.
  const blank = (entry: Folded | undefined): boolean => entry === undefined
    || entry.char === ' ' || entry.char === '\n' || entry.char === '\r'
  let begin = 0
  let end = folded.length
  while (begin < end && blank(folded[begin])) begin += 1
  while (end > begin && blank(folded[end - 1])) end -= 1
  return folded.slice(begin, end)
}

/**
 * Group one folded block into runs.
 *
 * Consecutive exact characters in the same node form one run; a folded space is
 * always alone, so that a map offset inside it still names a real DOM offset.
 *
 * @param folded - the block's characters.
 * @param base - the map offset this block starts at.
 */
function runsOfBlock(folded: readonly Folded[], base: number): TextRun[] {
  const runs: TextRun[] = []
  for (let i = 0; i < folded.length; i += 1) {
    const entry = folded[i]
    if (entry === undefined) continue
    if (!entry.exact) {
      runs.push({ node: entry.segment.node, start: base + i, end: base + i + 1, domStart: entry.domOffset })
      continue
    }
    let end = i + 1
    let previous = entry
    while (end < folded.length) {
      const next = folded[end]
      if (next === undefined || !next.exact) break
      if (next.segment !== previous.segment) break
      if (next.domOffset !== previous.domOffset + 1) break
      previous = next
      end += 1
    }
    runs.push({ node: entry.segment.node, start: base + i, end: base + end, domStart: entry.domOffset })
    i = end - 1
  }
  return runs
}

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
export function buildRawTextMap(root: HTMLElement): TextMap {
  const runs: TextRun[] = []
  const parts: string[] = []
  let length = 0
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const text = node as Text
    const raw = text.textContent ?? ''
    if (raw === '') continue
    runs.push({ node: text, start: length, end: length + raw.length, domStart: 0 })
    parts.push(raw)
    length += raw.length
  }
  const text = parts.join('')
  return { text, runs, blocks: blocksOfText(text) }
}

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
export function rangeOfOffsets(map: TextMap, start: number, end: number): Range | null {
  const first = runAt(map, start, 'start')
  if (first === null) return null
  // The end is exclusive, so a range ending exactly on a run boundary belongs to
  // the previous run; asking for `end - 1` is what makes a quote ending on the
  // last character of a node select all of it.
  const last = runAt(map, end, 'end')
  if (last === null) return null
  const range = document.createRange()
  range.setStart(first.run.node, Math.min(first.run.node.length, first.run.domStart + first.inside))
  range.setEnd(last.run.node, Math.min(last.run.node.length, last.run.domStart + last.inside))
  return range
}

/**
 * The run holding one offset, and how far into it the offset falls.
 *
 * @param map - the chapter's map.
 * @param offset - the character offset to place.
 * @param bias - `start` places the offset at the character it names; `end` places
 *   an exclusive end at the character before it.
 */
function runAt(map: TextMap, offset: number, bias: 'start' | 'end'): { run: TextRun; inside: number } | null {
  if (offset < 0) return null
  const wanted = bias === 'end' ? offset - 1 : offset
  for (const run of map.runs) {
    if (run.start <= wanted && wanted < run.end) {
      const inside = wanted - run.start + (bias === 'end' ? 1 : 0)
      return { run, inside }
    }
  }
  // The offset names a separator rather than a character — the newline the
  // projection put between two blocks. It is the beginning of the block that
  // follows, which is where a reader who selected across the break means to
  // start, and the end of the one before when the range ends there.
  if (bias === 'start') {
    const next = map.runs.find((run) => run.start > offset)
    if (next === undefined) return null
    return { run: next, inside: 0 }
  }
  const previous = [...map.runs].reverse().find((run) => run.end <= offset)
  if (previous === undefined) return null
  return { run: previous, inside: previous.end - previous.start }
}

/**
 * The character range of a DOM range, in the chapter's own coordinates.
 *
 * @param map - the chapter's map.
 * @param range - a range over the rendered page.
 * @returns the offsets, or null when the range covers no mapped character —
 *   which is what a selection of the whitespace between two paragraphs is.
 */
export function offsetsOfRange(map: TextMap, range: Range): { start: number; end: number } | null {
  const start = offsetOfPoint(map, range.startContainer, range.startOffset)
  const end = offsetOfPoint(map, range.endContainer, range.endOffset)
  if (start === null || end === null) return null
  // A selection can be dragged backwards; the stored anchor is always ordered.
  return start <= end ? { start, end } : { start: end, end: start }
}

/**
 * The text offset of one point in the page.
 *
 * @param map - the chapter's map.
 * @param node - the point's container.
 * @param offset - the point's offset inside that container.
 */
export function offsetOfPoint(map: TextMap, node: Node, offset: number): number | null {
  if (node.nodeType !== Node.TEXT_NODE) {
    // A point in an element rather than in its text — a click on the padding of
    // a paragraph, or a range built by `setStart(element, 0)` — is placed at the
    // first character the element contains.
    const inside = map.runs.find((run) => node.contains(run.node))
    return inside?.start ?? null
  }
  const text = node as Text
  // A text node whose characters were all folded away — the indentation between
  // two tags — belongs to no run. Its point is the start of the next mapped
  // character, which is the block it preceded.
  const exact = map.runs.find((run) => run.node === text)
  if (exact === undefined) {
    const following = map.runs.find((run) => text.compareDocumentPosition(run.node) & Node.DOCUMENT_POSITION_FOLLOWING)
    return following?.start ?? null
  }
  // Within an exact run the DOM offset and the map offset advance together; past
  // its end the point is the run's last character, which is the closest the map
  // can name.
  const bounded = Math.min(text.length, Math.max(0, offset))
  for (const run of map.runs) {
    if (run.node !== text) continue
    if (bounded < run.domStart) return run.start
    if (bounded <= run.domStart + (run.end - run.start)) return run.start + (bounded - run.domStart)
  }
  return exact.start
}

/**
 * The box of the character at one offset, for scrolling a position into view.
 *
 * A range rather than an element's box, because the question is where one
 * character sits — an element's box says where the paragraph starts.
 *
 * @param map - the chapter's map.
 * @param offset - a character offset into the chapter's text.
 */
export function boxOfOffset(map: TextMap, offset: number): DOMRect | null {
  const range = rangeOfOffsets(map, offset, Math.min(map.text.length, offset + 1))
  if (range === null) return null
  const rect = range.getBoundingClientRect()
  if (rect.width !== 0 || rect.height !== 0) return rect
  // A character with no box of its own — a newline between blocks — falls back
  // to the block that follows it, which is where a reader would look for it.
  const after = map.text.indexOf('\n', offset)
  if (after < 0) return null
  const next = rangeOfOffsets(map, after + 1, after + 2)
  return next === null ? null : next.getBoundingClientRect()
}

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
export function offsetAtViewportTop(map: TextMap, scroller: HTMLElement): number {
  const base = scroller.getBoundingClientRect()
  for (const run of map.runs) {
    const length = run.end - run.start
    if (length <= 0) continue
    const whole = document.createRange()
    whole.selectNodeContents(run.node)
    const box = whole.getBoundingClientRect()
    if (box.height <= 0 || box.bottom < base.top) continue
    // "The line containing character `i` has reached the top edge" is monotone
    // in `i`, so the first such `i` is a lower bound over the run.
    let low = 0
    let high = length - 1
    while (low < high) {
      const mid = (low + high) >> 1
      const range = document.createRange()
      range.setStart(run.node, run.domStart)
      // The end is taken *after* the character being tested: a range ending at
      // `mid` covers the lines up to `mid - 1` and answers for the previous
      // line, which reported the position one line too far down.
      range.setEnd(run.node, Math.min(run.node.length, run.domStart + mid + 1))
      if (range.getBoundingClientRect().bottom >= base.top) high = mid
      else low = mid + 1
    }
    return run.start + low
  }
  return map.text.length
}
