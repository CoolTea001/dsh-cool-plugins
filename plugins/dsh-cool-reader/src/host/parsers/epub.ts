/**
 * The EPUB parser.
 *
 * An EPUB is a zip holding a container document, a package document that orders
 * the book, and one XHTML file per section. This reads the spine for reading
 * order, the navigation document for the table of contents, and rewrites every
 * image reference to a stored asset name so a chapter never points outside the
 * book.
 *
 * The table of contents and the spine do not line up. A spine item may contain
 * several TOC entries that differ only by fragment, and a TOC may point at a
 * section that is not in the spine at all. The outline kept here is the spine as
 * the reader perceives it: one entry per chapter, carrying the shallowest TOC
 * label that starts there.
 *
 * Out of scope, and refused with a reason rather than degraded silently: DRM,
 * and fixed-layout books, which are page images rather than reflowable text.
 */

import { strFromU8, unzipSync } from 'fflate'
import { XMLParser } from 'fast-xml-parser'
import { createHash } from 'node:crypto'
import { posix } from 'node:path'
import type { Chapter, OutlineEntry } from '../../shared/contract.js'
import { ImportError, sniffImage, type ParsedBook } from './types.js'
import { dropRepeatedTitle, extractText, pickTitle, sanitizeChapter } from '../normalize.js'
import { titleFromFileName } from './text.js'

/** Parsing options shared by the container, package and navigation documents. */
const XML = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  // Keep text exactly as written: a chapter's whitespace is part of its text.
  trimValues: false,
  parseTagValue: false,
  parseAttributeValue: false,
  // A book may repeat a `<meta>` or `<item>` in ways the parser would otherwise
  // collapse into one object when only one is present.
  isArray: (name) => name === 'item' || name === 'itemref' || name === 'navPoint' || name === 'li',
})

/** Value that may be one item or an array of them. */
function asArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

/** Read one attribute, tolerating the parser's prefix. */
function attribute(node: unknown, name: string): string {
  if (node === null || typeof node !== 'object') return ''
  const value = (node as Record<string, unknown>)[`@_${name}`]
  return typeof value === 'string' ? value : ''
}

/** Strip a fragment from an href. */
function withoutFragment(href: string): string {
  const index = href.indexOf('#')
  return index < 0 ? href : href.slice(0, index)
}

/** The id an href targets after its `#`, or '' when it names no fragment. */
function fragmentOf(href: string): string {
  const index = href.indexOf('#')
  return index < 0 ? '' : href.slice(index + 1)
}

/** Strip a query and fragment, for resolving a zip path. */
function plainPath(href: string): string {
  return withoutFragment(href).split('?')[0] ?? ''
}

/**
 * Resolve an href against the document that contained it.
 *
 * An `href` may be a fragment-only reference to the same file, a relative path,
 * or an absolute one inside the container. It never escapes the container, so a
 * `..` that climbs past the root is clamped there rather than reaching the disk.
 */
function resolveHref(base: string, href: string): string {
  const target = plainPath(href)
  if (target === '') return base
  if (target.startsWith('/')) return posix.normalize(target.slice(1))
  const joined = posix.normalize(posix.join(posix.dirname(base), target))
  return joined.startsWith('..') ? posix.normalize(target) : joined
}

/** A manifest item from the package document. */
interface ManifestItem {
  id: string
  href: string
  mediaType: string
  properties: string
}

/** A table-of-contents entry, before it is matched to a spine position. */
interface TocEntry {
  label: string
  href: string
  depth: number
  /** The id this entry targets, or '' when it points at a document's start. */
  fragment: string
}

/** The package document, reduced to what this parser needs. */
interface PackageDocument {
  title: string
  author: string
  /** Spine hrefs in reading order, resolved against the package document. */
  spine: string[]
  /** Every manifest item by its resolved zip path. */
  manifest: Map<string, ManifestItem>
  /** The navigation document's zip path, when the book declares one. */
  navPath: string | null
  /** The NCX document's zip path, for an EPUB 2 book. */
  ncxPath: string | null
  /** The cover image's zip path, when the book declares one. */
  coverPath: string | null
  /** Whether the book declares a pre-paginated (fixed layout) rendition. */
  fixedLayout: boolean
}

/** Read `META-INF/container.xml` and return the package document's path. */
function findPackagePath(files: ReadonlyMap<string, Uint8Array>): string {
  const container = files.get('META-INF/container.xml')
  if (container === undefined) throw new ImportError('This file is not an EPUB: it has no META-INF/container.xml.')
  const parsed = XML.parse(strFromU8(container)) as Record<string, unknown>
  const containerNode = (parsed['container'] ?? {}) as Record<string, unknown>
  const rootfiles = (containerNode['rootfiles'] ?? {}) as Record<string, unknown>
  for (const rootfile of asArray(rootfiles['rootfile'] as unknown)) {
    const path = attribute(rootfile, 'full-path')
    if (path !== '') return posix.normalize(path)
  }
  throw new ImportError('This EPUB does not name a package document.')
}

/** Read the package document. */
function readPackage(files: ReadonlyMap<string, Uint8Array>, packagePath: string): PackageDocument {
  const raw = files.get(packagePath)
  if (raw === undefined) throw new ImportError('This EPUB is missing its package document.')
  const parsed = XML.parse(strFromU8(raw)) as Record<string, unknown>
  const pkg = (parsed['package'] ?? {}) as Record<string, unknown>

  const metadata = (pkg['metadata'] ?? {}) as Record<string, unknown>
  // EPUB 3 puts `<dc:title>` under the `dc:` prefix; the parser keeps the
  // qualified name, so both spellings are checked.
  const title = firstText(metadata['dc:title'] ?? metadata['title'])
  const author = firstText(metadata['dc:creator'] ?? metadata['creator'])

  const manifest = new Map<string, ManifestItem>()
  let navPath: string | null = null
  let coverId = ''
  const manifestNode = (pkg['manifest'] ?? {}) as Record<string, unknown>
  for (const item of asArray(manifestNode['item'] as unknown)) {
    const href = attribute(item, 'href')
    if (href === '') continue
    const resolved = resolveHref(packagePath, href)
    const properties = attribute(item, 'properties')
    const entry: ManifestItem = {
      id: attribute(item, 'id'),
      href: resolved,
      mediaType: attribute(item, 'media-type'),
      properties,
    }
    manifest.set(resolved, entry)
    if (properties.split(/\s+/u).includes('nav')) navPath = resolved
    if (properties.split(/\s+/u).includes('cover-image')) coverId = resolved
  }

  const spineNode = (pkg['spine'] ?? {}) as Record<string, unknown>
  const spine: string[] = []
  for (const itemref of asArray(spineNode['itemref'] as unknown)) {
    const idref = attribute(itemref, 'idref')
    if (idref === '') continue
    for (const [path, item] of manifest) {
      if (item.id === idref) {
        spine.push(path)
        break
      }
    }
  }
  if (spine.length === 0) throw new ImportError('This EPUB has no reading order (empty spine).')

  const tocId = attribute(spineNode, 'toc')
  let ncxPath: string | null = null
  if (tocId !== '') {
    for (const [path, item] of manifest) {
      if (item.id === tocId) {
        ncxPath = path
        break
      }
    }
  }

  // A cover is declared either by a `cover-image` property, by a `<meta
  // name="cover">` pointing at a manifest id, or by an item whose id says cover.
  let coverPath: string | null = coverId === '' ? null : coverId
  if (coverPath === null) {
    const metas = asArray(metadata['meta'] as unknown)
    for (const meta of metas) {
      if (attribute(meta, 'name') !== 'cover') continue
      const content = attribute(meta, 'content')
      for (const [path, item] of manifest) {
        if (item.id === content) {
          coverPath = path
          break
        }
      }
    }
  }
  if (coverPath === null) {
    for (const [path, item] of manifest) {
      if (item.id.toLowerCase().includes('cover') && item.mediaType.startsWith('image/')) {
        coverPath = path
        break
      }
    }
  }

  const rendition = (pkg['metadata'] ?? {}) as Record<string, unknown>
  const fixedLayout = JSON.stringify(rendition).includes('pre-paginated')

  return { title, author, spine, manifest, navPath, ncxPath, coverPath, fixedLayout }
}

/** First string value of a possibly-repeated, possibly-object node. */
function firstText(node: unknown): string {
  if (typeof node === 'string') return node.trim()
  if (Array.isArray(node)) {
    for (const entry of node) {
      const value = firstText(entry)
      if (value !== '') return value
    }
    return ''
  }
  if (node !== null && typeof node === 'object') {
    const text = (node as Record<string, unknown>)['#text']
    if (typeof text === 'string') return text.trim()
  }
  return ''
}

/** Read an EPUB 3 navigation document into TOC entries. */
function readNav(files: ReadonlyMap<string, Uint8Array>, navPath: string): TocEntry[] {
  const raw = files.get(navPath)
  if (raw === undefined) return []
  const parsed = XML.parse(strFromU8(raw)) as Record<string, unknown>
  const html = (parsed['html'] ?? {}) as Record<string, unknown>
  const body = (html['body'] ?? {}) as Record<string, unknown>
  const navs = asArray(body['nav'] as unknown)
  const toc = navs.find((nav) => {
    const type = attribute(nav, 'type') || attribute(nav, 'epub:type')
    return type.split(/\s+/u).includes('toc')
  }) ?? navs[0]
  if (toc === undefined) return []

  const entries: TocEntry[] = []
  const walk = (node: unknown, depth: number): void => {
    if (node === null || typeof node !== 'object') return
    const record = node as Record<string, unknown>
    for (const list of asArray(record['ol'] as unknown)) {
      if (list === null || typeof list !== 'object') continue
      for (const item of asArray((list as Record<string, unknown>)['li'] as unknown)) {
        if (item === null || typeof item !== 'object') continue
        const itemRecord = item as Record<string, unknown>
        const anchor = asArray(itemRecord['a'] as unknown)[0]
        const label = firstText(anchor)
        let href = ''
        for (const link of asArray(itemRecord['a'] as unknown)) {
          href = attribute(link, 'href')
          if (href !== '') break
        }
        if (label !== '' || href !== '') {
          const resolved = href === '' ? '' : resolveHref(navPath, href)
          entries.push({ label, href: resolved, depth, fragment: fragmentOf(href) })
        }
        walk(itemRecord, depth + 1)
      }
    }
  }
  walk(toc, 0)
  return entries.filter((entry) => entry.href !== '')
}

/** Read an EPUB 2 NCX document into TOC entries. */
function readNcx(files: ReadonlyMap<string, Uint8Array>, ncxPath: string): TocEntry[] {
  const raw = files.get(ncxPath)
  if (raw === undefined) return []
  const parsed = XML.parse(strFromU8(raw)) as Record<string, unknown>
  const ncx = (parsed['ncx'] ?? {}) as Record<string, unknown>
  const navMap = (ncx['navMap'] ?? {}) as Record<string, unknown>
  const entries: TocEntry[] = []

  const walk = (node: unknown, depth: number): void => {
    if (node === null || typeof node !== 'object') return
    for (const point of asArray((node as Record<string, unknown>)['navPoint'] as unknown)) {
      if (point === null || typeof point !== 'object') continue
      const record = point as Record<string, unknown>
      const label = firstText((record['navLabel'] as Record<string, unknown> | undefined)?.['text'])
      const href = attribute(record['content'], 'src')
      if (href !== '') entries.push({ label, href: resolveHref(ncxPath, href), depth, fragment: fragmentOf(href) })
      walk(record, depth + 1)
    }
  }
  walk(navMap, 0)
  return entries
}

/**
 * One chapter's worth of a spine document.
 *
 * A spine item is often several chapters: calibre and InDesign both emit a book
 * as a handful of large files and let the TOC address sections inside them by
 * fragment. Treating the file as one chapter is what made such a book arrive as
 * a single 800k-character page with no contents at all.
 */
interface SpineSlice {
  /** The TOC entry that names this slice, or null for content before the first cut. */
  entry: TocEntry | null
  /** The id this slice starts at, or '' for the document's beginning. */
  anchor: string
}

/** How one spine document is divided into chapters. */
interface SpinePlan {
  path: string
  slices: SpineSlice[]
}

/**
 * Decide how many chapters each spine document holds.
 *
 * The rule is the book's own top level, not one document's. Only entries at the
 * shallowest depth the TOC has are chapter boundaries: a deeper entry is a
 * section inside a chapter, and cutting there would turn 《程序员的数学》 into 96
 * chapters of one heading each. A document is split only when two or more of
 * those top entries point inside it, which is exactly the shape that was
 * arriving as one page; a document named once keeps the old one-chapter shape.
 */
function planSpine(spine: readonly string[], toc: readonly TocEntry[]): SpinePlan[] {
  const topDepth = toc.reduce((shallowest, entry) => Math.min(shallowest, entry.depth), Number.POSITIVE_INFINITY)
  const byPath = new Map<string, TocEntry[]>()
  for (const entry of toc) {
    const path = plainPath(entry.href)
    const list = byPath.get(path)
    if (list === undefined) byPath.set(path, [entry])
    else list.push(entry)
  }

  return spine.map((path) => {
    const entries = byPath.get(path) ?? []
    const cuts = entries.filter((entry) => entry.depth === topDepth && entry.fragment !== '')
    if (cuts.length < 2) {
      // Nothing names this document's interior, so it is one chapter, titled by
      // the shallowest entry that names it at all.
      let primary: TocEntry | null = null
      for (const entry of entries) {
        if (primary === null || entry.depth < primary.depth) primary = entry
      }
      return { path, slices: [{ entry: primary, anchor: '' }] }
    }
    // Whatever precedes the first cut is still content the reader should reach,
    // and the title it gets is its own first line.
    return { path, slices: [{ entry: null, anchor: '' }, ...cuts.map((entry) => ({ entry, anchor: entry.fragment }))] }
  })
}

/**
 * Divide one document's markup at the ids its plan names.
 *
 * Cutting happens before sanitizing so each slice is repaired on its own: a cut
 * may fall inside a wrapper element, and the slice has to come out as balanced
 * markup rather than as a fragment that lost its parent.
 *
 * @param markup - the document's body markup, images already rewritten.
 * @param slices - the plan for this document.
 * @returns one entry per slice, in document order.
 */
function sliceAtAnchors(markup: string, slices: readonly SpineSlice[]): { entry: TocEntry | null; html: string }[] {
  const located: { entry: TocEntry; at: number }[] = []
  for (const slice of slices) {
    if (slice.anchor === '' || slice.entry === null) continue
    const at = offsetOfId(markup, slice.anchor)
    if (at >= 0) located.push({ entry: slice.entry, at })
  }
  located.sort((left, right) => left.at - right.at)
  if (located.length < 2) return [{ entry: slices[0]?.entry ?? null, html: markup }]

  const pieces: { entry: TocEntry | null; html: string }[] = []
  if (located[0] !== undefined && located[0].at > 0) {
    pieces.push({ entry: null, html: markup.slice(0, located[0].at) })
  }
  for (const [index, cut] of located.entries()) {
    const end = located[index + 1]?.at ?? markup.length
    pieces.push({ entry: cut.entry, html: markup.slice(cut.at, end) })
  }
  return pieces
}

/**
 * The offset of the tag carrying an id, or -1 when the document has none.
 *
 * The search is a plain substring test rather than a selector: the id comes
 * from a publisher's TOC and may hold quotes, spaces or a percent-escape, none
 * of which a selector would accept unescaped.
 */
function offsetOfId(markup: string, id: string): number {
  const needle = `id="${id}"`
  let from = 0
  for (;;) {
    const at = markup.indexOf(needle, from)
    if (at < 0) return -1
    const start = markup.lastIndexOf('<', at)
    if (start >= 0 && /^<[a-z]/iu.test(markup.slice(start, start + 2))) return start
    from = at + needle.length
  }
}

/** Turn one XHTML document into body markup, keeping only what the reader wants. */
function bodyMarkup(xhtml: string): string {
  // Keep the body's own markup and drop the document shell, which carries
  // nothing the reader uses and everything it must not trust.
  const match = /<body[^>]*>([\s\S]*?)<\/body>/iu.exec(xhtml)
  return match?.[1] ?? xhtml
}

/**
 * Mark the links that point at another chapter of this book.
 *
 * A chapter's `href`s were written to be navigation inside the archive, and the
 * reading view draws them in an app that serves none of those addresses: a click
 * would navigate the whole window away and leave a blank page. The spine is the
 * only place that knows which file became which chapter, so the mapping is
 * applied here, while it is still known, and the view is left with an index.
 *
 * @param html - the chapter's sanitized markup.
 * @param base - the chapter's own path in the archive, for resolving `href`s.
 * @param chapterAt - resolves a target path and fragment to a chapter index.
 */
function markChapterLinks(
  html: string,
  base: string,
  chapterAt: (path: string, fragment: string) => number | undefined,
): string {
  return html.replace(
    /(<a\b[^>]*?\bhref\s*=\s*)(["'])([^"']*)\2/giu,
    (whole, prefix: string, quote: string, href: string) => {
      // An address that leaves the book, or one that stays in this document, is
      // already something the view can handle without knowing the spine.
      if (href.trim() === '' || href.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:)/iu.test(href)) return whole
      const index = chapterAt(resolveHref(base, href), fragmentOf(href))
      if (index === undefined) return whole
      return `${prefix}${quote}${href}${quote} data-dsh-chapter="${index}"`
    },
  )
}

/**
 * Build the lookup that turns a link's target into a chapter index.
 *
 * A link names a file and, usually, an id inside it. One file may now hold
 * several chapters, so the file alone is not an answer: the chapter a fragment
 * belongs to is the last one that starts at or before that id's offset. Most
 * fragments are not cut points at all — a section link inside a chapter — so the
 * id is located in the file rather than looked up in the chapter list.
 *
 * @param locations - where each chapter starts: its file and the id it was cut
 *   at, or '' for a document that was not divided.
 * @param bodyOf - reads a file's body markup, for locating a fragment.
 */
function makeChapterResolver(
  locations: readonly { path: string; anchor: string }[],
  bodyOf: (path: string) => string,
): (path: string, fragment: string) => number | undefined {
  /** Offset of an id inside its file, computed once per file. */
  const offsets = new Map<string, Map<string, number>>()
  /** Every chapter that starts inside one file, in reading order. */
  const chaptersOf = new Map<string, number[]>()
  for (const [index, location] of locations.entries()) {
    const list = chaptersOf.get(location.path)
    if (list === undefined) chaptersOf.set(location.path, [index])
    else list.push(index)
  }

  const startOf = (path: string, index: number): number => {
    const anchor = locations[index]?.anchor ?? ''
    if (anchor === '') return 0
    let table = offsets.get(path)
    if (table === undefined) {
      table = new Map<string, number>()
      offsets.set(path, table)
    }
    const known = table.get(anchor)
    if (known !== undefined) return known
    const at = offsetOfId(bodyOf(path), anchor)
    table.set(anchor, at)
    return at
  }

  const offsetOf = (path: string, fragment: string): number => {
    let table = offsets.get(path)
    if (table === undefined) {
      table = new Map<string, number>()
      offsets.set(path, table)
    }
    const known = table.get(fragment)
    if (known !== undefined) return known
    const at = offsetOfId(bodyOf(path), fragment)
    table.set(fragment, at)
    return at
  }

  return (path, fragment) => {
    const indexes = chaptersOf.get(path)
    if (indexes === undefined) return undefined
    const first = indexes[0]
    if (first === undefined) return undefined
    // One chapter from this file: the fragment cannot move the answer, and the
    // file need not be read at all.
    if (indexes.length === 1 || fragment === '') return first

    const target = offsetOf(path, fragment)
    // An id this file does not carry: the file is still the right answer, and
    // its first chapter is the closest place to land.
    if (target < 0) return first
    let chosen = first
    for (const index of indexes) {
      if (startOf(path, index) <= target) chosen = index
      else break
    }
    return chosen
  }
}

/**
 * Parse an EPUB.
 *
 * @param bytes - the file's bytes.
 * @param fileName - the source name, used as a title when the package has none.
 */
export function parseEpub(bytes: Uint8Array, fileName: string): ParsedBook {
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(bytes)
  } catch {
    throw new ImportError('This file is not a readable EPUB archive.')
  }
  const byPath = new Map(Object.entries(files))

  const packagePath = findPackagePath(byPath)

  // DRM is declared by `META-INF/encryption.xml`, not by the package document;
  // an encrypted resource means the text cannot be read, so the import stops
  // here rather than storing a book that renders as empty chapters.
  if (byPath.has('META-INF/encryption.xml')) {
    throw new ImportError('This book is DRM-protected and cannot be imported.')
  }

  const pkg = readPackage(byPath, packagePath)

  if (pkg.fixedLayout) {
    throw new ImportError('This book uses a fixed page layout, which this reader does not render yet.')
  }

  const toc = pkg.navPath !== null ? readNav(byPath, pkg.navPath) : pkg.ncxPath !== null ? readNcx(byPath, pkg.ncxPath) : []
  const plan = planSpine(pkg.spine, toc)

  const assets = new Map<string, Uint8Array>()
  /** Source path in the zip → stored asset name. */
  const stored = new Map<string, string>()

  /** Store one image and return the name its `src` should use. */
  const storeAsset = (path: string): string | null => {
    const known = stored.get(path)
    if (known !== undefined) return known
    const data = byPath.get(path)
    if (data === undefined) return null
    // The name is the content hash, so two chapters that show the same picture
    // store it once, and a re-import cannot collide with a different image.
    const extension = sniffImage(data)?.extension ?? guessExtension(path)
    if (extension === null) return null
    const name = `${createHash('sha256').update(data).digest('hex').slice(0, 24)}${extension}`
    assets.set(name, data)
    stored.set(path, name)
    return name
  }

  const chapters: Chapter[] = []
  const outline: OutlineEntry[] = []
  /** Where each chapter came from, for the link pass once every chapter is known. */
  const locations: { path: string; anchor: string }[] = []

  // Each spine document is read once and then divided by the plan. A title comes
  // from the TOC entry that opens its slice; a slice the TOC does not name — the
  // front matter before a book's first cut — falls back to its own first heading
  // and then to its first line.
  for (const { path: spinePath, slices } of plan) {
    const raw = byPath.get(spinePath)
    if (raw === undefined) continue
    const markup = bodyMarkup(strFromU8(raw))

    // Rewrite every image to its stored name before sanitizing, so the
    // sanitizer's allowlist sees a plain relative name rather than a path that
    // climbs out of the book.
    const rewritten = markup.replace(
      /(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']*)\2/giu,
      (whole, prefix: string, quote: string, src: string) => {
        if (/^(?:https?:|data:)/iu.test(src)) return whole
        const name = storeAsset(resolveHref(spinePath, src))
        if (name === null) return whole
        return `${prefix}${quote}${name}${quote}`
      },
    )

    for (const piece of sliceAtAnchors(rewritten, slices)) {
      const html = sanitizeChapter(piece.html)
      const projected = extractText(html)
      if (projected.trim() === '' && !/<img\b/iu.test(html)) continue

      const index = chapters.length
      // The heading the chapter opens with is used only when the TOC does not
      // name this position, and the opening block after that: a spine item the
      // navigation document never mentions is still a chapter a reader will land
      // on, and "Chapter 3" says less than the first words of its body do. The
      // block, not a slice of the whole projection: a slice runs two blocks
      // together and reads as a sentence with no full stop.
      const heading = /<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/iu.exec(html)?.[1]
      const title = pickTitle([
        piece.entry?.label,
        heading === undefined ? undefined : extractText(heading),
        projected.split('\n')[0],
      ], index)
      // The view draws the title above the chapter, so a body that opens with the
      // same words would show it twice, the second time as prose. The projection
      // is taken again because a dropped block is a dropped offset.
      const body = dropRepeatedTitle(html, title)
      const text = body === html ? projected : extractText(body)
      chapters.push({ index, title, html: body, text, chars: text.length })
      outline.push({ chapterIndex: index, title, depth: piece.entry?.depth ?? 0 })
      locations.push({ path: spinePath, anchor: piece.entry?.fragment ?? '' })
    }
  }

  if (chapters.length === 0) throw new ImportError('This EPUB has no readable chapters.')

  // Links are resolved after the loop because a chapter may point at one that
  // follows it, and a marker changes the markup but never the text: an attribute
  // is not a character in the projection, so every stored offset still holds.
  const chapterAt = makeChapterResolver(locations, (path) => {
    const raw = byPath.get(path)
    return raw === undefined ? '' : bodyMarkup(strFromU8(raw))
  })
  for (const chapter of chapters) {
    chapter.html = markChapterLinks(chapter.html, locations[chapter.index]?.path ?? '', chapterAt)
  }

  let cover: { data: Uint8Array; extension: string } | null = null
  if (pkg.coverPath !== null) {
    const data = byPath.get(pkg.coverPath)
    const extension = data === undefined ? null : sniffImage(data)?.extension ?? guessExtension(pkg.coverPath)
    if (data !== undefined && extension !== null) cover = { data, extension }
  }

  return {
    format: 'epub',
    title: pkg.title !== '' ? pkg.title : titleFromFileName(fileName),
    author: pkg.author,
    chapters,
    outline,
    assets,
    cover,
  }
}

/** Guess an image extension from its file name, for formats `sniffImage` skips. */
function guessExtension(path: string): string | null {
  const match = /\.([a-z0-9]+)$/iu.exec(path)
  if (match === null) return null
  const extension = `.${(match[1] ?? '').toLowerCase()}`
  return ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.svg'].includes(extension) ? extension : null
}
