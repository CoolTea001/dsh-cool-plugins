/**
 * The paragraph a translation is drawn under, in `both` mode.
 *
 * The reading page is assigned with `dangerouslySetInnerHTML`, so a translation
 * cannot be rendered by React into the middle of it — the chapter is one string
 * and React owns the subtree only as that string. This module places the
 * translation beside the paragraph it belongs to instead, as a sibling element
 * inserted straight into the page's DOM.
 *
 * That is safe for the same reason the highlight layer is: the marks are painted
 * with the CSS Custom Highlight API over ranges, and a sibling inserted *after* a
 * paragraph changes no range that was already built. The offset map is built from
 * the original markup before this runs and is keyed on the chapter, so the
 * inserted text is not mapped and cannot become a note's anchor either — the
 * selection reader refuses anything inside `data-cr-translation` for that reason.
 *
 * Pairing is by index: block `i` of the chapter's text and block `i` of the
 * translation are the same paragraph, and both halves derive their block lists
 * from the same string. A block whose translation is empty is skipped rather
 * than drawn as an empty paragraph, which is what a model returning a blank line
 * for a heading would otherwise leave on the page.
 */

import { rangeOfOffsets, type TextMap } from './text-map.js'

/** The attribute every inserted paragraph carries, for lookup and for cleanup. */
const MARK = 'data-cr-translation'

/**
 * The page-level element one node sits under.
 *
 * A chapter's block may be a `<p>`, a `<li>`, or a run inside a `<p>` that a
 * `<br>` split — but whatever the markup, the thing to insert after is the
 * outermost element that does not leave the page.
 *
 * @param page - the element holding the chapter's markup.
 * @param node - a node inside the block.
 */
function blockElementOf(page: HTMLElement, node: Node): Element | null {
  let current: Node | null = node
  while (current !== null && current !== page) {
    if (current.parentElement === page) return current as Element
    current = current.parentElement
  }
  return null
}

/**
 * Every text node the range touches, in document order.
 *
 * Walks from the range's common ancestor rather than taking `startContainer`'s
 * subtree: a block may start in one element and end in another (a paragraph
 * split by a `<br>`, a list item holding an inline link), and the common
 * ancestor is the smallest node containing all of it.
 *
 * @param range - the range to test nodes against.
 */
function textNodesIn(range: Range): Text[] {
  const container = range.commonAncestorContainer
  const root = container.nodeType === Node.ELEMENT_NODE
    ? container
    : container.parentNode
  if (root === null) return []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (range.intersectsNode(node)) nodes.push(node as Text)
  }
  return nodes
}

/**
 * Replace each block's characters with its translation, in place.
 *
 * This is what `only` mode draws: the chapter keeps its own markup — images,
 * figures, captions, rules, links, ruby — and only the words change. The
 * alternative, rebuilding the page from the translated strings, is what used to
 * lose every illustration: a picture contributes no characters to
 * `Chapter.text`, so a chapter rebuilt block by block has no block to put the
 * picture on and drops it.
 *
 * Only **text nodes** are written, never `textContent` on an element: assigning
 * the latter to a `<figure>` would delete the `<img>` inside it. A block whose
 * range touches no text node is an image-only block, and stays exactly as the
 * book drew it.
 *
 * @param page - the element holding the chapter's markup.
 * @param map - that chapter's offset map, built from the pristine markup.
 * @param texts - one translated block per block of `Chapter.text`.
 * @returns the undo that puts the chapter's own words back.
 */
export function replaceBlockTexts(
  page: HTMLElement,
  map: TextMap,
  texts: readonly string[],
): () => void {
  // Each written node's original data, so the undo is a restore rather than a
  // re-render. The page's markup is owned by React and its `innerHTML` string
  // does not change when a translation arrives, so React will not rewrite the
  // subtree to undo this — the effect that applied it has to.
  const original = new Map<Text, string>()
  const hidden: HTMLElement[] = []
  const count = Math.min(texts.length, map.blocks.length)

  for (let index = 0; index < count; index += 1) {
    const block = map.blocks[index]
    const text = texts[index]
    if (block === undefined || text === undefined) continue
    const value = text.trim()
    if (value === '') continue
    const range = rangeOfOffsets(map, block.start, block.end)
    if (range === null) continue
    const nodes = textNodesIn(range)
    const first = nodes[0]
    if (first === undefined) continue

    // The translation lands where the block's own text began, and the rest of
    // the covered characters go: a node wholly inside the block is emptied, and
    // the node the block ends in keeps whatever followed it. A node split across
    // two blocks keeps its first block's words under the second block's
    // translation — that is the one shape a character-offset replacement cannot
    // divide, and the `<br>`-split paragraph is the only place it happens.
    for (const node of nodes) {
      if (!original.has(node)) original.set(node, node.data)
    }
    const from = first === range.startContainer ? range.startOffset : 0
    const lastIndex = nodes.length - 1
    first.replaceData(from, Math.max(0, (lastIndex === 0 && first === range.endContainer
      ? range.endOffset
      : first.length) - from), lastIndex === 0 ? value : '')
    if (lastIndex === 0) continue
    for (const node of nodes.slice(1, lastIndex)) node.deleteData(0, node.length)
    const last = nodes[lastIndex]
    if (last !== undefined) {
      const keep = last === range.endContainer ? Math.min(range.endOffset, last.length) : last.length
      last.deleteData(0, keep)
    }
  }

  // An inline element whose only child was the block's text is now empty. It
  // has no box, but a link is still a tab stop and a fragment target, so it is
  // hidden rather than left as an empty shell — and hidden rather than removed,
  // because the undo has to put it back.
  for (const element of [...page.querySelectorAll<HTMLElement>('a, em, i, strong, b, u, s, sub, sup, small, mark, code, span, ruby, rt, rp')]) {
    if (element.children.length > 0 || element.textContent !== '') continue
    element.dataset.crEmptied = ''
    hidden.push(element)
  }

  return () => {
    for (const [node, data] of original) node.data = data
    for (const element of hidden) delete element.dataset.crEmptied
  }
}

/**
 * Draw one chapter's translations beside its paragraphs./**
 * Draw one chapter's translations beside its paragraphs.
 *
 * @param page - the element holding the chapter's markup.
 * @param map - that chapter's offset map, built from the markup before this ran.
 * @param texts - one translated block per block of `Chapter.text`.
 * @returns the cleanup that removes everything this call inserted.
 */
export function insertTranslations(
  page: HTMLElement,
  map: TextMap,
  texts: readonly string[],
): () => void {
  const inserted: HTMLElement[] = []
  // The previous block's element and the node inserted after it. A `<p>` split by
  // a `<br>` gives two blocks the same element, and the second translation has to
  // follow the first rather than precede it.
  let previousElement: Element | null = null
  let previousAnchor: Node | null = null

  const count = Math.min(texts.length, map.blocks.length)
  for (let index = 0; index < count; index += 1) {
    const block = map.blocks[index]
    const text = texts[index]
    if (block === undefined || text === undefined) continue
    const value = text.trim()
    if (value === '') continue
    const range = rangeOfOffsets(map, block.start, block.end)
    if (range === null) continue
    const element = blockElementOf(page, range.startContainer)
    if (element === null) continue

    const paragraph = document.createElement('p')
    paragraph.className = 'dsh-cr-tr'
    paragraph.setAttribute(MARK, '')
    paragraph.textContent = value

    const sameBlock = element === previousElement && previousAnchor !== null && previousAnchor.parentNode !== null
    const anchor: Node = sameBlock && previousAnchor !== null ? previousAnchor : element
    anchor.parentNode?.insertBefore(paragraph, anchor.nextSibling)
    inserted.push(paragraph)
    previousElement = element
    previousAnchor = paragraph
  }

  return () => {
    for (const paragraph of inserted) paragraph.remove()
  }
}
