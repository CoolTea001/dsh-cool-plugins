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

import sanitizeHtml from 'sanitize-html'

/**
 * Tags kept in a normalized chapter.
 *
 * `img` is kept and rewritten to a stored asset; everything that can carry or
 * execute code (`script`, `style`, `iframe`, `object`, `embed`) is absent, and
 * so is anything whose only purpose was the publisher's pagination (`@page`,
 * page breaks) or a layout the reader now owns.
 */
const ALLOWED_TAGS = [
  'p', 'div', 'span', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'blockquote', 'pre', 'code',
  'em', 'i', 'strong', 'b', 'u', 's', 'sub', 'sup', 'small', 'mark',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
  'figure', 'figcaption', 'img', 'a', 'ruby', 'rt', 'rp',
]

/** Attributes kept on an allowed tag. */
const ALLOWED_ATTRIBUTES = {
  // `data-wr-` carries what this plugin itself needs to restore; nothing else
  // is allowed to invent an attribute.
  '*': ['id', 'class', 'title', 'lang', 'dir'],
  // `data-dsh-chapter` is deliberately absent: the EPUB importer writes it after
  // sanitizing, and leaving it off this list is what stops a book from claiming
  // a link points at a chapter of its choosing.
  a: ['href'],
  img: ['src', 'alt', 'width', 'height'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan', 'scope'],
}

/** Link schemes a book may use; `javascript:` and `data:` are not among them. */
const ALLOWED_SCHEMES = ['http', 'https', 'mailto']

/**
 * Sanitize one chapter's markup with the reader's allowlist.
 *
 * @param markup - the chapter as the parser produced it.
 * @returns safe HTML, with no script, style or event handler surviving.
 */
export function sanitizeChapter(markup: string): string {
  return sanitizeHtml(markup, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRIBUTES,
    allowedSchemes: ALLOWED_SCHEMES,
    // A relative fragment is a link inside the book, which the view resolves;
    // `allowProtocolRelative` would let `//host/path` leave the book.
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    // Keep the text inside a dropped wrapper: an EPUB that puts its whole
    // chapter inside an unknown `<section>` should still be readable.
    nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript'],
  })
}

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
export function extractText(html: string): string {
  const blocks: string[] = []
  let current = ''
  let index = 0
  const flush = (): void => {
    const value = current.replace(/[ \t\u00a0]+/g, ' ').trim()
    if (value !== '') blocks.push(value)
    current = ''
  }

  while (index < html.length) {
    const open = html.indexOf('<', index)
    if (open < 0) {
      current += decodeEntities(html.slice(index))
      break
    }
    if (open > index) current += decodeEntities(html.slice(index, open))
    const close = html.indexOf('>', open)
    if (close < 0) break
    const tag = html.slice(open + 1, close)
    index = close + 1

    if (tag.startsWith('/')) {
      const name = tag.slice(1).trim().toLowerCase()
      if (BLOCK_TAGS.has(name)) flush()
      continue
    }
    const name = (tag.split(/[\s/]/, 1)[0] ?? '').toLowerCase()
    if (name === 'br') {
      flush()
      continue
    }
    // A block boundary is where a reader sees a paragraph break, so that is
    // where one chapter's text gets its separator.
    if (BLOCK_TAGS.has(name) && !SELF_CLOSING.has(name)) flush()
  }
  flush()
  return blocks.join('\n')
}

/** Tags that begin a new block for the purposes of reading-order text. */
const BLOCK_TAGS = new Set([
  'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'tr', 'th', 'td', 'caption',
  'figure', 'figcaption', 'section', 'article', 'header', 'footer', 'aside',
  'nav', 'main', 'br', 'hr',
])

/** Tags that never carry a closing tag in practice. */
const SELF_CLOSING = new Set(['br', 'hr', 'img'])

/** The entity names an EPUB chapter is likely to carry in its text. */
const ENTITIES: Readonly<Record<string, string>> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  mdash: '—', ndash: '–', hellip: '…', lsquo: '‘', rsquo: '’',
  ldquo: '“', rdquo: '”', middot: '·', bull: '•', copy: '©',
}

/**
 * Decode the entities that survive sanitization.
 *
 * `sanitize-html` re-encodes `&`, `<` and `>` so the markup stays valid; the text
 * projection has to undo that, or a chapter about JavaScript would report the
 * wrong offset for every character after its first `<`.
 */
function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith('#')) {
      const hex = entity[1] === 'x' || entity[1] === 'X'
      const code = Number.parseInt(hex ? entity.slice(2) : entity.slice(1), hex ? 16 : 10)
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match
    }
    return ENTITIES[entity.toLowerCase()] ?? match
  })
}

/**
 * Give a chapter a title, falling back through the places one may be found.
 *
 * @param candidates - TOC label, first heading, first line of text.
 * @returns the first non-empty candidate, or a numbered placeholder.
 */
export function pickTitle(candidates: readonly (string | undefined)[], index: number): string {
  for (const candidate of candidates) {
    const value = candidate?.replace(/\s+/g, ' ').trim()
    if (value !== undefined && value !== '') return value.slice(0, 200)
  }
  return `Chapter ${index + 1}`
}

/**
 * Text reduced to what two spellings of the same heading still share.
 *
 * A publisher's heading carries a footnote reference (`<sup>[1]</sup>`) and an
 * ideographic space; the TOC label for the same heading usually carries neither.
 * Only a bracket group that is entirely a number is a footnote marker — a title
 * like `[序言]` brackets its own words, and stripping those would erase it.
 */
function comparable(value: string): string {
  return value
    .replace(/[[(（【]\s*\d+\s*[\])）】]/gu, '')
    .replace(/[\s\u00a0\u3000]+/gu, '')
    .replace(/[[\]()（）【】:：.。,，"'“”]/gu, '')
}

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
export function dropRepeatedTitle(html: string, title: string): string {
  const wanted = comparable(title)
  if (wanted === '') return html
  const match = /^\s*<(p|div|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/iu.exec(html)
  if (match === null) return html
  const inner = match[2] ?? ''
  // A block with blocks inside it is a wrapper, not a heading: the regex above
  // stops at the first closing tag, so matching a wrapper would cut the markup
  // mid-tree and leave its tags unbalanced.
  if (/<(?:p|div|h[1-6])\b/iu.test(inner)) return html
  if (comparable(extractText(inner)) !== wanted) return html
  return html.slice(match[0].length)
}

/**
 * Take the opening sentence of a chapter, for a library card and a preview.
 *
 * @param text - the chapter's reading-order text.
 * @param limit - longest excerpt, in characters.
 */
export function excerptOf(text: string, limit = 180): string {
  const value = text.replace(/\s+/g, ' ').trim()
  if (value.length <= limit) return value
  return `${value.slice(0, limit).trimEnd()}…`
}
