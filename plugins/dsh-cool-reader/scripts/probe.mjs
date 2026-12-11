/**
 * End-to-end probe for dsh-cool-reader's Host half.
 *
 * It boots the real plugin against a fake Cordis context whose `webServer`
 * records the routes, then drives those routes the way the page does: POST a
 * file's bytes to the import route, read the library, open a book, read a
 * chapter, write a position, fetch the cover and an asset, and delete.
 *
 * Run with: node scripts/probe.mjs
 */

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'

const home = mkdtempSync(join(tmpdir(), 'reader-probe-'))
process.env.DSH_HOME = home

const plugin = await import('../lib/index.js')

/** Routes the plugin registered, keyed by path. */
const routes = new Map()
/**
 * The model the focus route calls.
 *
 * A stand-in rather than a real provider: the point of the probe is the contract
 * around the call — what is quoted, what is located, what is cached — and a live
 * model would make the answer a different test every run. Each entry names the
 * quote the fake answers with on the chapter it is asked about.
 */
const modelCalls = []
let modelAnswer = { quotes: [] }
const llm = {
  listProviders: () => [{ id: 'fake', name: 'Fake Provider' }],
  listModels: async () => [{ id: 'probe-model', name: 'Probe Model' }, { id: 'second-model', name: 'Second Model' }],
  resolveModelInfo: async () => ({ reasoning: { efforts: [{ id: 'low' }, { id: 'high' }] } }),
  stream(options) {
    modelCalls.push(options)
    const text = typeof modelAnswer === 'function'
      ? modelAnswer(options)
      : JSON.stringify(modelAnswer)
    return (async function* () {
      yield { type: 'text-delta', text }
      yield { type: 'finish', reason: { kind: 'stop' } }
    })()
  },
}

const ctx = {
  effect: (factory) => {
    const dispose = factory()
    return () => {
      if (typeof dispose === 'function') dispose()
    }
  },
  get: (name) => {
    if (name === 'llm') return llm
    if (name === 'agentDefaultModel') {
      return { currentSelection: () => ({ provider: 'fake', model: 'probe-model' }) }
    }
    if (name !== 'webServer') return undefined
    return {
      register: ({ path, handler }) => {
        routes.set(path, handler)
        return () => routes.delete(path)
      },
    }
  },
}
plugin.apply(ctx)

/** A request that streams one body. */
function request({ method = 'POST', url = '/', body = null, headers = {} }) {
  const stream = Readable.from(body === null ? [] : [Buffer.from(body)])
  stream.method = method
  stream.url = url
  stream.headers = headers
  return stream
}

/** A response that captures what was written. */
function response() {
  const state = { status: 0, headers: {}, body: Buffer.alloc(0) }
  const res = {
    writeHead(status, headers) {
      state.status = status
      state.headers = headers ?? {}
      return res
    },
    end(chunk) {
      if (chunk !== undefined) state.body = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      return res
    },
    get state() {
      return state
    },
  }
  return res
}

/** Call one route and return its parsed answer. */
async function call(path, { method = 'POST', url, body, headers } = {}) {
  const handler = routes.get(path)
  if (handler === undefined) throw new Error(`no route ${path}`)
  const res = response()
  await handler(request({ method, url: url ?? path, body, headers }), res)
  return { status: res.state.status, json: parseJson(res.state.body), raw: res.state }
}

function parseJson(buffer) {
  try {
    return JSON.parse(buffer.toString('utf8'))
  } catch {
    return null
  }
}

/**
 * Build the fixture books in memory.
 *
 * A zip is written by hand rather than with a library so the probe has no
 * dependency of its own, and each fixture is deliberately small: the point is to
 * exercise the shapes (a nav document, a cover, an image, hostile markup, a
 * GB18030 text file), not to look like a real trade book.
 */
async function makeFixtures() {
  const { zipSync, strToU8 } = await import('fflate')

  const png = Uint8Array.from(Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489'
    + '0000000a49444154789c6360000002000100ffff03000006000557bfabd4'
    + '0000000049454e44ae426082', 'hex'))

  const container = '<?xml version="1.0"?>'
    + '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">'
    + '<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>'
    + '</rootfiles></container>'

  const opf = (withCover) => '<?xml version="1.0" encoding="utf-8"?>'
    + '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">'
    + '<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">'
    + '<dc:identifier id="id">urn:test:' + (withCover ? 'covered' : 'plain') + '</dc:identifier>'
    + '<dc:title>' + (withCover ? '有封面的书' : '测试电子书') + '</dc:title>'
    + '<dc:creator>某作者</dc:creator><dc:language>zh</dc:language>'
    + '<meta property="dcterms:modified">2026-01-01T00:00:00Z</meta></metadata>'
    + '<manifest>'
    + '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'
    + '<item id="c1" href="chap1.xhtml" media-type="application/xhtml+xml"/>'
    + (withCover ? '' : '<item id="c2" href="chap2.xhtml" media-type="application/xhtml+xml"/>')
    + '<item id="pic" href="pic.png" media-type="image/png"'
    + (withCover ? ' properties="cover-image"' : '') + '/>'
    + '<item id="css" href="style.css" media-type="text/css"/>'
    + '</manifest><spine toc="nav"><itemref idref="c1"/>'
    + (withCover ? '' : '<itemref idref="c2"/>') + '</spine></package>'

  const nav = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">'
    + '<head><title>目录</title></head><body><nav epub:type="toc"><ol>'
    + '<li><a href="chap1.xhtml">第一章 起风</a></li>'
    + '<li><a href="chap2.xhtml">第二章 落雨</a></li>'
    + '</ol></nav></body></html>'

  // Hostile markup on purpose: a script tag, an inline style, an event handler
  // and a remote image. None may survive the import.
  const chap1 = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>一</title>'
    + '<link rel="stylesheet" href="style.css"/></head><body>'
    + '<h1>第一章 起风</h1>'
    + '<p>风从北面来，吹动院子里晾着的衣服。他站在门口，看了很久。</p>'
    + '<p style="color:red;font-family:KaiTi">这一段在原始文件里是红色楷体，渲染时应被阅读器覆盖。</p>'
    + '<img src="pic.png" alt="示意图" width="200"/>'
    + '<script>alert("evil")</script>'
    + '<p onclick="alert(2)">这一段带着事件处理器，应当被清洗掉属性但保留文字。</p>'
    + '</body></html>'

  const chap2 = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>二</title></head>'
    + '<body><h1>第二章 落雨</h1><p>雨下了一整夜。第二天早上，路上全是水。</p>'
    + '<ul><li>第一件事</li><li>第二件事</li></ul></body></html>'

  const build = (withCover) => zipSync({
    'mimetype': strToU8('application/epub+zip'),
    'META-INF/container.xml': strToU8(container),
    'OEBPS/content.opf': strToU8(opf(withCover)),
    'OEBPS/nav.xhtml': strToU8(nav),
    'OEBPS/chap1.xhtml': strToU8(chap1),
    'OEBPS/chap2.xhtml': strToU8(chap2),
    'OEBPS/style.css': strToU8('p { color: red; font-size: 40px; }'),
    'OEBPS/pic.png': png,
  })

  const markdown = strToU8([
    '# 一个 Markdown 小册子', '',
    '## 第一节 关于排版', '',
    '这是一段正文。它应该被渲染成一个段落。', '',
    '- 列表项一', '- 列表项二', '',
    '> 引用的一段话。', '',
    '## 第二节 关于代码', '',
    '```js', 'const x = 1', '```', '',
  ].join('\n'))

  const text = strToU8([
    '第一章 开端', '',
    '　　他醒来的时候，屋子里很安静。窗外的光透过旧窗帘，落在木地板上。', '',
    '第二章 分歧', '',
    '　　争论发生在下午。没有人提高声音，这让事情显得更严重。', '',
  ].join('\n'))

  // The two shapes that broke real books, in one fixture.
  //
  // `c0` is a spine item with no text — a cover page, as calibre writes one. It
  // used to be counted as a chapter for labelling purposes even though it makes
  // none, so every later title was drawn one chapter early.
  //
  // `c1` opens with a bold paragraph that repeats its own TOC label, which is
  // how a publisher usually sets a chapter heading. The view draws the title
  // from the outline, so that paragraph used to appear a second time as prose.
  const shiftedOpf = '<?xml version="1.0" encoding="utf-8"?>'
    + '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">'
    + '<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">'
    + '<dc:identifier id="id">urn:test:shifted</dc:identifier><dc:title>跳位的书</dc:title>'
    + '<dc:creator>某作者</dc:creator></metadata>'
    + '<manifest>'
    + '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'
    + '<item id="c0" href="cover.xhtml" media-type="application/xhtml+xml"/>'
    + '<item id="c1" href="one.xhtml" media-type="application/xhtml+xml"/>'
    + '<item id="c2" href="two.xhtml" media-type="application/xhtml+xml"/>'
    + '</manifest><spine toc="nav">'
    + '<itemref idref="c0"/><itemref idref="c1"/><itemref idref="c2"/></spine></package>'

  const shiftedNav = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">'
    + '<head><title>目录</title></head><body><nav epub:type="toc"><ol>'
    + '<li><a href="one.xhtml">第一章 起风</a></li>'
    + '<li><a href="two.xhtml">第二章 落雨</a></li>'
    + '</ol></nav></body></html>'

  // No text and no image: this is the one shape that makes no chapter at all,
  // which is the shape that used to shift every label after it.
  const coverPage = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>封面</title></head>'
    + '<body></body></html>'

  // A chapter keeps the publisher's own links. A relative one addresses another
  // file in the archive, which this reader serves from nowhere: the importer has
  // to mark it with the chapter it became, or a click navigates the whole window
  // away from the app and leaves a blank page.
  const onePage = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>一</title></head><body>'
    + '<p><strong>第一章 起风</strong></p>'
    + '<p>风从北面来，吹动院子里晾着的衣服。</p>'
    + '<p><a href="two.xhtml#rain">下一章</a>'
    + ' <a href="#local">同章</a>'
    + ' <a href="https://example.com/x">站外</a>'
    + ' <a href="../missing.xhtml">无处可去</a>'
    // A book claiming a marker of its own must lose it: the importer writes the
    // index after sanitizing, so the value on the stored link is the resolved one.
    + ' <a href="two.xhtml#spoof" data-dsh-chapter="0">伪标记</a></p>'
    + '</body></html>'

  const twoPage = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>二</title></head><body>'
    + '<p id="rain">雨下了一整夜。第二天早上，路上全是水。</p></body></html>'

  const shifted = () => zipSync({
    'mimetype': strToU8('application/epub+zip'),
    'META-INF/container.xml': strToU8(container),
    'OEBPS/content.opf': strToU8(shiftedOpf),
    'OEBPS/nav.xhtml': strToU8(shiftedNav),
    'OEBPS/cover.xhtml': strToU8(coverPage),
    'OEBPS/one.xhtml': strToU8(onePage),
    'OEBPS/two.xhtml': strToU8(twoPage),
    'OEBPS/pic.png': png,
  })

  // A whole book in one spine document, as InDesign and calibre both emit: the
  // TOC addresses sections by fragment, and every one of them lives in the same
  // file. Left unsplit this imports as a single 800k-character "chapter", which
  // is the bug this fixture exists to keep fixed.
  const wholeOpf = '<?xml version="1.0" encoding="utf-8"?>'
    + '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">'
    + '<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">'
    + '<dc:identifier id="id">urn:test:whole</dc:identifier><dc:title>一本书装在一个文件里</dc:title>'
    + '<dc:creator>某作者</dc:creator></metadata>'
    + '<manifest>'
    + '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'
    + '<item id="all" href="all.xhtml" media-type="application/xhtml+xml"/>'
    + '</manifest><spine toc="nav"><itemref idref="all"/></spine></package>'

  const wholeNav = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">'
    + '<head><title>目录</title></head><body><nav epub:type="toc"><ol>'
    + '<li><a href="all.xhtml#s1">第一章 山</a>'
    + '<ol><li><a href="all.xhtml#s1-1">第一节 山脚</a></li></ol></li>'
    + '<li><a href="all.xhtml#s2">第二章 海</a></li>'
    + '</ol></nav></body></html>'

  // The front matter before the first cut, two chapter sections, and a section
  // heading that is a sub-entry — it must not become a chapter of its own.
  // The links are the point of the fixture: in a split book the target of a link
  // is a section id, not a file, so only the offsets can say which chapter it
  // belongs to. `#s2` is a cut point (chapter 2); `#s1-1` is a sub-section that
  // stays inside chapter 1.
  const wholeBody = '<?xml version="1.0" encoding="utf-8"?>'
    + '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>整本</title></head><body>'
    + '<h1>版权信息</h1><p>这一本书装在一个文件里，正文从下面开始。</p>'
    + '<p><a href="all.xhtml#s2">跳到海那一章</a></p>'
    + '<h1 id="s1">第一章 山</h1><p>山在远处，看起来不高。</p>'
    + '<h2 id="s1-1">第一节 山脚</h2><p>山脚下有一条小路，通向树林。</p>'
    + '<p><a href="all.xhtml#s1-1">去看山脚</a></p>'
    + '<h1 id="s2">第二章 海</h1><p>海是平的，一直铺到天边。</p>'
    + '</body></html>'

  // Two top-level sections in one file, plus a third file with no fragment of
  // its own — the shape that has to keep working exactly as before.
  const whole = () => zipSync({
    'mimetype': strToU8('application/epub+zip'),
    'META-INF/container.xml': strToU8(container),
    'OEBPS/content.opf': strToU8(wholeOpf),
    'OEBPS/nav.xhtml': strToU8(wholeNav),
    'OEBPS/all.xhtml': strToU8(wholeBody),
  })

  return { epub: build(false), covered: build(true), markdown, text, shifted: shifted(), whole: whole() }
}

const checks = []
function check(label, condition, detail) {
  checks.push({ label, ok: Boolean(condition), detail })
}

// 1. Import the three formats.
// The fixtures are generated on the spot, so the probe has no checked-in books:
// `makeFixtures` builds a small EPUB with a nav document, an image and hostile
// markup, plus a Markdown and a plain-text book.
const { epub, markdown, text, covered: coveredEpub, shifted: shiftedEpub, whole: wholeEpub } = await makeFixtures()

const imported = {}
for (const [name, bytes] of [['test.epub', epub], ['book.md', markdown], ['book.txt', text]]) {
  const answer = await call(plugin.API_PATHS.import, {
    url: `${plugin.API_PATHS.import}?name=${encodeURIComponent(name)}`,
    body: bytes,
    headers: { 'content-type': 'application/octet-stream' },
  })
  imported[name] = answer
  check(`import ${name}`, answer.json?.ok === true && answer.json.results[0].status === 'added', JSON.stringify(answer.json).slice(0, 240))
}

// 2. The library lists three books.
const library = await call(plugin.API_PATHS.library, { method: 'GET' })
check('library lists 3 books', library.json?.books?.length === 3, `got ${library.json?.books?.length}`)

const epubBook = library.json?.books?.find((book) => book.format === 'epub')
check('epub title from metadata', epubBook?.title === '测试电子书', epubBook?.title)
check('epub author from metadata', epubBook?.author === '某作者', epubBook?.author)
check('epub has no cover', epubBook?.coverKind === 'none' && epubBook?.coverUpdatedAt === null, `coverKind=${epubBook?.coverKind}`)
check('epub chapter count = 2', epubBook?.chapterCount === 2, String(epubBook?.chapterCount))

// 3. Open it: the outline comes from the nav document, not from the spine's order.
const opened = await call(plugin.API_PATHS.open, { body: JSON.stringify({ bookId: epubBook.id }) })
check('open returns outline', opened.json?.outline?.length === 2, JSON.stringify(opened.json?.outline))
check(
  'outline labels come from nav.xhtml',
  opened.json?.outline?.[0]?.title === '第一章 起风' && opened.json?.outline?.[1]?.title === '第二章 落雨',
  JSON.stringify(opened.json?.outline?.map((entry) => entry.title)),
)

// 4. Read a chapter: hostile markup is gone, the image was rewritten, the text
//    projection is what a bookmark offsets into.
const chapter = await call(plugin.API_PATHS.chapter, { body: JSON.stringify({ bookId: epubBook.id, chapterIndex: 0 }) })
const html = chapter.json?.chapter?.html ?? ''
check('chapter has no script', !/<script/iu.test(html), html.slice(0, 120))
check('chapter has no event handler', !/\sonclick=/iu.test(html), html.slice(0, 120))
check('chapter has no inline style attribute', !/\sstyle=/iu.test(html), html.slice(0, 160))
check('chapter keeps the text of a sanitized paragraph', html.includes('事件处理器'), '')
check('image src rewritten to a stored asset', /<img[^>]+src="[a-f0-9]{24}\.png"/u.test(html), html.match(/<img[^>]*>/u)?.[0] ?? 'no img')
check('text projection non-empty', (chapter.json?.chapter?.text?.length ?? 0) > 40, String(chapter.json?.chapter?.text?.length))
check('text has no markup', !chapter.json?.chapter?.text?.includes('<'), chapter.json?.chapter?.text?.slice(0, 60))
check('chars matches text length', chapter.json?.chapter?.chars === chapter.json?.chapter?.text?.length, '')
check('next title present', chapter.json?.next === '第二章 落雨', String(chapter.json?.next))

// 5. The chapter's image is served back as bytes.
const assetName = /<img[^>]+src="([^"]+)"/u.exec(html)?.[1]
const asset = await call(plugin.API_PATHS.asset, {
  method: 'GET',
  url: `${plugin.API_PATHS.asset}?bookId=${epubBook.id}&name=${encodeURIComponent(assetName ?? '')}`,
})
check('asset served as png', asset.raw.headers['content-type'] === 'image/png', asset.raw.headers['content-type'])
check('asset bytes match the source png', asset.raw.body.length === 75, String(asset.raw.body.length))

// 6. A position round-trips.
await call(plugin.API_PATHS.progress, { body: JSON.stringify({ bookId: epubBook.id, chapterIndex: 1, offset: 12 }) })
await new Promise((resolve) => setTimeout(resolve, 1800))
const after = await call(plugin.API_PATHS.library, { method: 'GET' })
const stored = after.json?.books?.find((book) => book.id === epubBook.id)
check('progress persisted after debounce', stored?.progress?.chapterIndex === 1 && stored?.progress?.offset === 12, JSON.stringify(stored?.progress))

// 6b. Reopening inside the debounce window reads the position just written, not
// the one before it. This is the case a restored book hits on every return: the
// reader leaves the page and comes back before the debounce has fired.
await call(plugin.API_PATHS.progress, { body: JSON.stringify({ bookId: epubBook.id, chapterIndex: 1, offset: 34 }) })
const reopened = await call(plugin.API_PATHS.open, { body: JSON.stringify({ bookId: epubBook.id }) })
check(
  'reopening flushes the pending position',
  reopened.json?.book?.progress?.chapterIndex === 1 && reopened.json?.book?.progress?.offset === 34,
  JSON.stringify(reopened.json?.book?.progress),
)

// 7. Re-importing the same bytes is a duplicate, not a second book.
const duplicate = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=${encodeURIComponent('again.epub')}`,
  body: epub,
})
check('re-import is a duplicate', duplicate.json?.results?.[0]?.status === 'duplicate', JSON.stringify(duplicate.json).slice(0, 160))

// 8. A broken file fails alone, with a message.
const broken = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=${encodeURIComponent('broken.epub')}`,
  body: Buffer.from('this is not a zip file at all'),
})
check('broken epub fails with a reason', broken.json?.results?.[0]?.status === 'failed' && typeof broken.json.results[0].error === 'string', JSON.stringify(broken.json).slice(0, 200))

// 9. An unsupported suffix is refused.
const wrong = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=${encodeURIComponent('book.pdf')}`,
  body: Buffer.from('%PDF-1.4'),
})
check('pdf refused', wrong.json?.results?.[0]?.status === 'failed', JSON.stringify(wrong.json).slice(0, 160))

// 10. A cross-origin request is refused.
const crossOrigin = await call(plugin.API_PATHS.library, {
  method: 'GET',
  headers: { origin: 'https://evil.example', host: 'good.example' },
})
check('cross-origin refused', crossOrigin.status === 403, String(crossOrigin.status))

// 10b. A declared cover is stored and served.
const coveredBytes = coveredEpub
const covered = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=${encodeURIComponent('covered.epub')}`,
  body: coveredBytes,
})
const coveredBook = covered.json?.results?.[0]?.book
check('covered epub imported', covered.json?.results?.[0]?.status === 'added', JSON.stringify(covered.json).slice(0, 160))
check(
  'a declard cover is a source cover',
  coveredBook?.coverKind === 'source' && typeof coveredBook?.coverUpdatedAt === 'string',
  `coverKind=${coveredBook?.coverKind}`,
)
const cover = await call(plugin.API_PATHS.cover, {
  method: 'GET',
  url: `${plugin.API_PATHS.cover}?bookId=${coveredBook?.id ?? ''}`,
})
check('cover served as png', cover.raw.headers['content-type'] === 'image/png', cover.raw.headers['content-type'])
check('cover bytes present', cover.raw.body.length === 75, String(cover.raw.body.length))

// 11. Deleting removes exactly one book.
const removed = await call(plugin.API_PATHS.remove, { body: JSON.stringify({ bookId: epubBook.id }) })
const remaining = await call(plugin.API_PATHS.library, { method: 'GET' })
check('delete removes one book', removed.json?.ok === true && remaining.json?.books?.length === 3, String(remaining.json?.books?.length))

// 12. A spine item that yields no chapter does not shift the labels after it,
//     and a chapter that repeats its own heading in the body keeps it once.
const shiftedImport = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=${encodeURIComponent('shifted.epub')}`,
  body: shiftedEpub,
})
const shiftedBook = shiftedImport.json?.results?.[0]?.book
check('shifted epub imported', shiftedImport.json?.results?.[0]?.status === 'added', JSON.stringify(shiftedImport.json).slice(0, 160))
check('a cover-only spine item makes no chapter', shiftedBook?.chapterCount === 2, String(shiftedBook?.chapterCount))

const shiftedOpen = await call(plugin.API_PATHS.open, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '' }) })
check(
  'labels stay on their own chapter',
  shiftedOpen.json?.outline?.[0]?.title === '第一章 起风' && shiftedOpen.json?.outline?.[1]?.title === '第二章 落雨',
  JSON.stringify(shiftedOpen.json?.outline?.map((entry) => entry.title)),
)

const shiftedFirst = await call(plugin.API_PATHS.chapter, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', chapterIndex: 0 }) })
const shiftedHtml = shiftedFirst.json?.chapter?.html ?? ''
check(
  'a heading repeated as a paragraph is kept once',
  !/第一章 起风/u.test(shiftedHtml) && shiftedHtml.includes('风从北面来'),
  shiftedHtml.slice(0, 140),
)
check(
  'the dropped heading leaves the text projection too',
  !(shiftedFirst.json?.chapter?.text ?? '').includes('第一章 起风'),
  (shiftedFirst.json?.chapter?.text ?? '').slice(0, 60),
)
check(
  'chars still matches the projection after the drop',
  shiftedFirst.json?.chapter?.chars === shiftedFirst.json?.chapter?.text?.length,
  `${shiftedFirst.json?.chapter?.chars} vs ${shiftedFirst.json?.chapter?.text?.length}`,
)

// 13. A link to another chapter of the book is marked with that chapter's index;
//     a link the importer cannot place keeps its href and gains no marker.
const marked = shiftedHtml
check(
  'a chapter link carries its chapter index',
  /href="two\.xhtml#rain"\s+data-dsh-chapter="1"/u.test(marked) || /data-dsh-chapter="1"[^>]*href="two\.xhtml#rain"/u.test(marked),
  marked.slice(0, 400),
)
check(
  'a fragment-only link gains no marker',
  /<a href="#local">/u.test(marked),
  marked.match(/<a [^>]*>[^<]*同章/u)?.[0] ?? 'not found',
)
check(
  'an external link gains no marker',
  /<a href="https:\/\/example\.com\/x">/u.test(marked),
  marked.match(/<a [^>]*>[^<]*站外/u)?.[0] ?? 'not found',
)
check(
  'a link into an unserved file gains no marker',
  /<a href="\.\.\/missing\.xhtml">/u.test(marked),
  marked.match(/<a [^>]*>[^<]*无处/u)?.[0] ?? 'not found',
)
check(
  'a marker written by the book is replaced, not kept',
  /<a href="two\.xhtml#spoof"[^>]*data-dsh-chapter="1"/u.test(marked)
    && !/data-dsh-chapter="0"/u.test(marked),
  marked.slice(0, 400),
)
const shiftedSecond = await call(plugin.API_PATHS.chapter, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', chapterIndex: 1 }) })
check(
  'the fragment a marker names survives into the target chapter',
  /id="rain"/u.test(shiftedSecond.json?.chapter?.html ?? ''),
  (shiftedSecond.json?.chapter?.html ?? '').slice(0, 160),
)
check(
  'marking a link does not move an offset',
  shiftedSecond.json?.chapter?.chars === shiftedSecond.json?.chapter?.text?.length,
  `${shiftedSecond.json?.chapter?.chars} vs ${shiftedSecond.json?.chapter?.text?.length}`,
)


// 14. A book whose whole text is one spine document is divided at the ids its
//     TOC names, at the TOC's own top level only.
const wholeImport = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=${encodeURIComponent('whole.epub')}`,
  body: wholeEpub,
})
const wholeBook = wholeImport.json?.results?.[0]?.book
check('single-file epub imported', wholeImport.json?.results?.[0]?.status === 'added', JSON.stringify(wholeImport.json).slice(0, 200))
check('a single spine document is split at its TOC anchors', wholeBook?.chapterCount === 3, String(wholeBook?.chapterCount))

const wholeOpen = await call(plugin.API_PATHS.open, { body: JSON.stringify({ bookId: wholeBook?.id ?? '' }) })
const wholeTitles = wholeOpen.json?.outline?.map((entry) => entry.title) ?? []
check(
  'the split keeps the TOC labels',
  wholeTitles[1] === '第一章 山' && wholeTitles[2] === '第二章 海',
  JSON.stringify(wholeTitles),
)
check(
  'front matter before the first cut is its own chapter',
  wholeTitles[0] === '版权信息',
  JSON.stringify(wholeTitles),
)
check(
  'a sub-entry is not made a chapter of its own',
  wholeTitles.length === 3 && wholeTitles.includes('第一节 山脚') === false,
  JSON.stringify(wholeTitles),
)

const wholeChapters = []
for (let index = 0; index < 3; index += 1) {
  const answer = await call(plugin.API_PATHS.chapter, { body: JSON.stringify({ bookId: wholeBook?.id ?? '', chapterIndex: index }) })
  wholeChapters.push(answer.json?.chapter)
}
check(
  'each slice carries only its own text',
  wholeChapters[1]?.text?.includes('山在远处') === true
    && wholeChapters[1]?.text?.includes('海是平的') === false
    && wholeChapters[2]?.text?.includes('海是平的') === true,
  JSON.stringify(wholeChapters.map((chapter) => chapter?.text?.slice(0, 18))),
)
check(
  'a sub-section stays inside its chapter',
  wholeChapters[1]?.text?.includes('山脚下有一条小路') === true,
  JSON.stringify(wholeChapters[1]?.text?.slice(0, 40)),
)
check(
  'the split loses no character',
  wholeChapters.reduce((sum, chapter) => sum + (chapter?.chars ?? 0), 0) === wholeBook?.chars,
  `${wholeChapters.reduce((sum, chapter) => sum + (chapter?.chars ?? 0), 0)} vs ${wholeBook?.chars}`,
)
check(
  'every slice keeps chars equal to its text length',
  wholeChapters.every((chapter) => chapter?.chars === chapter?.text?.length),
  JSON.stringify(wholeChapters.map((chapter) => chapter?.chars)),
)
// The fragment decides which chapter, not the file: both links point at the same
// document, and they must resolve to different chapters.
const markerOf = (html, text) => {
  const tag = new RegExp(`<a\\b[^>]*>${text}</a>`, 'u').exec(html ?? '')?.[0] ?? ''
  return /data-dsh-chapter="(\d+)"/u.exec(tag)?.[1] ?? ''
}
check(
  'a link to a cut point names that chapter',
  markerOf(wholeChapters[0]?.html, '跳到海那一章') === '2',
  markerOf(wholeChapters[0]?.html, '跳到海那一章'),
)
check(
  'a link to a sub-section names the chapter that contains it',
  markerOf(wholeChapters[1]?.html, '去看山脚') === '1',
  markerOf(wholeChapters[1]?.html, '去看山脚'),
)

// 15. Editing changes what the shelf shows, never what the book is.
//
//     A renamed book keeps its id, its content hash and its reading position, so
//     the shelf keeps the same copy a re-import finds and the reader keeps the
//     page they were on. This is the invariant the whole feature rests on.
const beforeEdit = (await call(plugin.API_PATHS.library, { method: 'GET' }))
  .json?.books?.find((book) => book.id === shiftedBook?.id)
const edited = await call(plugin.API_PATHS.edit, {
  body: JSON.stringify({ bookId: shiftedBook?.id ?? '', title: '  改过的书名  ', author: '某作者 · 修订' }),
})
check('edit answers with the new summary', edited.json?.ok === true, JSON.stringify(edited.json).slice(0, 200))
check(
  'a title is folded to one line',
  edited.json?.book?.title === '改过的书名',
  JSON.stringify(edited.json?.book?.title),
)
check(
  'editing keeps the id and the content hash',
  edited.json?.book?.id === beforeEdit?.id && edited.json?.book?.contentHash === beforeEdit?.contentHash,
  `${edited.json?.book?.id} / ${edited.json?.book?.contentHash}`,
)
check(
  'editing keeps the reading position',
  JSON.stringify(edited.json?.book?.progress) === JSON.stringify(beforeEdit?.progress),
  `${JSON.stringify(edited.json?.book?.progress)} vs ${JSON.stringify(beforeEdit?.progress)}`,
)
check(
  'editing marks the fields the reader wrote',
  typeof edited.json?.book?.editedAt?.title === 'string' && typeof edited.json?.book?.editedAt?.author === 'string',
  JSON.stringify(edited.json?.book?.editedAt),
)
check(
  'an empty title is refused',
  (await call(plugin.API_PATHS.edit, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', title: '   ' }) })).status === 400,
  'title accepted',
)
check(
  'an overlong title is refused',
  (await call(plugin.API_PATHS.edit, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', title: 'x'.repeat(201) }) })).status === 400,
  'title accepted',
)
check(
  'an empty author is allowed',
  (await call(plugin.API_PATHS.edit, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', author: '' }) })).json?.book?.author === '',
  'author refused',
)

// 16. Replacing the cover versions its address, so a cached copy cannot outlive
//     the artwork it was, and the old file is gone.
const jpeg = Uint8Array.from(Buffer.from(
  'ffd8ffe000104a46494600010100000100010000ffdb004300'
  + 'ffc00011080001000103012200021101031101ffc40014100100000000000000000000000000000000'
  + 'ffda0008010100013f00bf00ffd9', 'hex'))
const coverBefore = await call(plugin.API_PATHS.cover, {
  method: 'GET',
  url: `${plugin.API_PATHS.cover}?bookId=${coveredBook?.id ?? ''}`,
})
const replaced = await call(plugin.API_PATHS.cover, {
  url: `${plugin.API_PATHS.cover}?bookId=${coveredBook?.id ?? ''}`,
  body: jpeg,
  headers: { 'content-type': 'application/octet-stream' },
})
check('cover upload accepted', replaced.json?.ok === true, JSON.stringify(replaced.json).slice(0, 200))
check(
  'an uploaded cover wins over the source one',
  replaced.json?.book?.coverKind === 'uploaded',
  `coverKind=${replaced.json?.book?.coverKind}`,
)
check(
  'the source cover is still recorded under the upload',
  replaced.json?.book?.sourceCoverUpdatedAt === coveredBook?.coverUpdatedAt,
  `${replaced.json?.book?.sourceCoverUpdatedAt} vs ${coveredBook?.coverUpdatedAt}`,
)
check(
  'a replaced cover gets a new version',
  typeof replaced.json?.book?.coverUpdatedAt === 'string' && replaced.json.book.coverUpdatedAt !== coveredBook?.coverUpdatedAt,
  `${replaced.json?.book?.coverUpdatedAt} vs ${coveredBook?.coverUpdatedAt}`,
)
const coverAfter = await call(plugin.API_PATHS.cover, {
  method: 'GET',
  url: `${plugin.API_PATHS.cover}?bookId=${coveredBook?.id ?? ''}`,
})
check('the stored cover is now the uploaded one', coverAfter.raw.headers['content-type'] === 'image/jpeg', coverAfter.raw.headers['content-type'])
check(
  'the replaced cover changed the bytes served',
  coverAfter.raw.body.length !== coverBefore.raw.body.length,
  `${coverBefore.raw.body.length} vs ${coverAfter.raw.body.length}`,
)
check(
  'a cover that is not an image is refused',
  (await call(plugin.API_PATHS.cover, {
    url: `${plugin.API_PATHS.cover}?bookId=${coveredBook?.id ?? ''}`,
    body: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
  })).status === 415,
  'svg accepted',
)
const removedCover = await call(plugin.API_PATHS.edit, {
  body: JSON.stringify({ bookId: coveredBook?.id ?? '', removeCover: true }),
})
check(
  'removing an upload falls back to the source cover',
  removedCover.json?.book?.coverKind === 'source',
  `coverKind=${removedCover.json?.book?.coverKind}`,
)
check(
  'the fallback is the source cover, byte for byte',
  (await call(plugin.API_PATHS.cover, {
    method: 'GET',
    url: `${plugin.API_PATHS.cover}?bookId=${coveredBook?.id ?? ''}`,
  })).raw.body.length === coverBefore.raw.body.length,
  'bytes differ',
)
// A second removal has nothing left to drop: the source cover is the book's own
// metadata, not an override, so it stays.
const secondRemoval = await call(plugin.API_PATHS.edit, {
  body: JSON.stringify({ bookId: coveredBook?.id ?? '', removeCover: true }),
})
check(
  'the source cover survives a second removal',
  secondRemoval.json?.book?.coverKind === 'source',
  `coverKind=${secondRemoval.json?.book?.coverKind}`,
)
// A book that never had a jacket and never got an upload has nothing to drop,
// and the answer says so rather than pretending it removed one.
const nothingToRemove = await call(plugin.API_PATHS.edit, {
  body: JSON.stringify({ bookId: wholeBook?.id ?? '', removeCover: true }),
})
check(
  'a book with no cover at all still answers',
  nothingToRemove.json?.ok === true && nothingToRemove.json?.book?.coverKind === 'none',
  JSON.stringify(nothingToRemove.json?.book?.coverKind),
)

// 17. A progress write and an edit on one book do not undo each other. The two
//     are read-modify-write on the same file, which is exactly the interleaving
//     that silently loses one of them when nothing serializes them.
await call(plugin.API_PATHS.progress, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', chapterIndex: 0, offset: 5 }) })
const raced = await Promise.all([
  call(plugin.API_PATHS.edit, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', title: '并发改名' }) }),
  call(plugin.API_PATHS.progress, { body: JSON.stringify({ bookId: shiftedBook?.id ?? '', chapterIndex: 1, offset: 9 }) }),
])
await new Promise((resolve) => setTimeout(resolve, 1800))
const settled = (await call(plugin.API_PATHS.library, { method: 'GET' }))
  .json?.books?.find((book) => book.id === shiftedBook?.id)
check('both writes answered', raced.every((answer) => answer.json?.ok === true), JSON.stringify(raced.map((answer) => answer.json?.error)))
check('the rename survives the progress write', settled?.title === '并发改名', JSON.stringify(settled?.title))
check('the position survives the rename', settled?.progress?.offset === 9, JSON.stringify(settled?.progress))

// 18. A record written before editing existed still opens, and gains the new
//     fields on its first write rather than vanishing from the shelf.
const legacyId = 'ffffffffffffffffffffffffffffffff'
const legacyDir = join(home, 'cool-reader', 'books', legacyId)
mkdirSync(legacyDir, { recursive: true })
writeFileSync(join(legacyDir, 'meta.json'), JSON.stringify({
  id: legacyId,
  title: '旧版本的书',
  author: '旧作者',
  format: 'text',
  chapterCount: 1,
  chars: 3,
  contentHash: legacyId,
  importedAt: '2026-01-01T00:00:00.000Z',
  openedAt: null,
  progress: null,
  coverExtension: null,
  outline: [{ chapterIndex: 0, title: '一', depth: 0 }],
}))
writeFileSync(join(legacyDir, 'chapter-0000.json'), JSON.stringify({ index: 0, title: '一', html: '<p>旧</p>', text: '旧', chars: 1 }))
const legacyListed = (await call(plugin.API_PATHS.library, { method: 'GET' }))
  .json?.books?.find((book) => book.id === legacyId)
check('an older record is still listed', legacyListed?.title === '旧版本的书', JSON.stringify(legacyListed?.title))
check('an older record reports no cover version', legacyListed?.coverKind === 'none', String(legacyListed?.coverKind))
const upgraded = await call(plugin.API_PATHS.edit, { body: JSON.stringify({ bookId: legacyId, author: '新作者' }) })
check('an older record can be edited', upgraded.json?.book?.author === '新作者', JSON.stringify(upgraded.json?.book?.author))
const persisted = JSON.parse(readFileSync(join(legacyDir, 'meta.json'), 'utf8'))
check(
  'the first write upgrades the record',
  'sourceCoverExtension' in persisted && 'uploadedCoverExtension' in persisted
    && typeof persisted.editedAt === 'object',
  JSON.stringify(Object.keys(persisted)),
)

// 19. Notes: the three marks, their listing, their per-book filter, the edit
//     path, the delete path, and what happens to them when a book goes away.
const notesBook = coveredBook?.id ?? ''
const quote = '风从北面来'
// Three passages far enough apart that no two overlap: one passage carries one
// mark, so adjacent fixtures would fold into each other and this section would
// be testing the merge instead of the three kinds.
const anchorOf = (chapterIndex, start) => ({
  chapterIndex,
  start,
  end: start + quote.length,
  quote,
  prefix: '',
  suffix: '',
})

const underline = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: anchorOf(0, 0), text: '' }),
})
check('an underline is stored', underline.json?.ok === true && underline.json.note.kind === 'underline', JSON.stringify(underline.json).slice(0, 200))
check('a stored note names its book and chapter', underline.json?.note?.bookTitle === '有封面的书' && typeof underline.json.note.chapterTitle === 'string', JSON.stringify(underline.json?.note?.bookTitle))

const wavy = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'wavy', anchor: anchorOf(0, 20), text: '' }),
})
check('a wavy line is stored', wavy.json?.ok === true && wavy.json.note.kind === 'wavy', JSON.stringify(wavy.json).slice(0, 200))

const highlight = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'highlight', anchor: anchorOf(0, 40), text: '' }),
})
check('a highlighter mark is stored', highlight.json?.ok === true && highlight.json.note.kind === 'highlight', JSON.stringify(highlight.json).slice(0, 200))

// Every mark may carry a thought: the mark is what the reader chose, the body
// is whether they said anything about it.
const thoughtOnMark = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ id: wavy.json?.note?.id, bookId: notesBook, kind: 'wavy', anchor: anchorOf(0, 20), text: '这里的风是个比喻。' }),
})
check('a mark can carry a thought', thoughtOnMark.json?.ok === true && thoughtOnMark.json.note.text === '这里的风是个比喻。', JSON.stringify(thoughtOnMark.json).slice(0, 200))
check('writing about a mark keeps its kind', thoughtOnMark.json?.note?.kind === 'wavy', String(thoughtOnMark.json?.note?.kind))
check('writing about a mark keeps its record', thoughtOnMark.json?.note?.id === wavy.json?.note?.id, `${wavy.json?.note?.id} → ${thoughtOnMark.json?.note?.id}`)

const badKind = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'thought', anchor: anchorOf(0, 0), text: '' }),
})
check('an unknown kind is refused', badKind.status === 400, String(badKind.status))

const badAnchor = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: { chapterIndex: 0, start: 5, end: 2, quote, prefix: '', suffix: '' }, text: '' }),
})
check('a backwards range is refused', badAnchor.status === 400, String(badAnchor.status))

const bookNotes = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('the book lists every mark', bookNotes.json?.notes?.length === 3, String(bookNotes.json?.notes?.length))
check('notes come back oldest first', bookNotes.json?.notes?.[0]?.kind === 'underline', JSON.stringify(bookNotes.json?.notes?.map((n) => n.kind)))

const everything = await call(plugin.API_PATHS.notes, { body: JSON.stringify({}) })
check('the whole library lists the same notes', everything.json?.notes?.length === 3, String(everything.json?.notes?.length))

const updated = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ id: thoughtOnMark.json?.note?.id, bookId: notesBook, kind: 'wavy', anchor: anchorOf(0, 20), text: '改过的想法。' }),
})
check('a note can be edited in place', updated.json?.note?.id === thoughtOnMark.json?.note?.id && updated.json.note.text === '改过的想法。', JSON.stringify(updated.json).slice(0, 200))
const afterEdit = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('the edit did not add a second note', afterEdit.json?.notes?.length === 3, String(afterEdit.json?.notes?.length))

// Changing the mark of a passage that already carries a thought keeps the words.
const remarked = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ id: thoughtOnMark.json?.note?.id, bookId: notesBook, kind: 'highlight', anchor: anchorOf(0, 20), text: '改过的想法。' }),
})
check('a note can change its mark', remarked.json?.note?.kind === 'highlight', String(remarked.json?.note?.kind))
check('changing the mark keeps the words', remarked.json?.note?.text === '改过的想法。', JSON.stringify(remarked.json?.note?.text))

const unknownEdit = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ id: 'aaaaaaaa', bookId: notesBook, kind: 'wavy', anchor: anchorOf(0, 20), text: '不存在的笔记' }),
})
check('editing a note that is gone is refused', unknownEdit.status === 400, String(unknownEdit.status))

// The file itself: one document per book, holding exactly what the routes
// answered, so the store can be read by a later version rather than only by
// this one.
const noteFile = JSON.parse(readFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), 'utf8'))
check('the store is one versioned document', noteFile.version === 2 && noteFile.notes.length === 3, JSON.stringify(Object.keys(noteFile)))
check('the store keeps the folded quote', noteFile.notes[0].anchor.quote === quote, JSON.stringify(noteFile.notes[0]?.anchor?.quote))

const removedNote = await call(plugin.API_PATHS.noteRemove, { body: JSON.stringify({ bookId: notesBook, noteId: underline.json?.note?.id }) })
check('a note can be deleted', removedNote.json?.ok === true, JSON.stringify(removedNote.json))
const afterDelete = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('the deleted note is gone', afterDelete.json?.notes?.length === 2, String(afterDelete.json?.notes?.length))
const again = await call(plugin.API_PATHS.noteRemove, { body: JSON.stringify({ bookId: notesBook, noteId: underline.json?.note?.id }) })
check('deleting it twice reports it is gone', again.status === 404, String(again.status))

// Removing the book takes its notes with it: a note whose passage no longer
// exists is a row that can only report its own uselessness.
const doomed = await call(plugin.API_PATHS.import, { url: `${plugin.API_PATHS.import}?name=notes-fixture.txt`, body: Buffer.from('第一章 开端\n\n　　他醒来的时候，屋子里很安静。\n') })
const doomedId = doomed.json?.results?.[0]?.book?.id
check('a fixture for the delete path imported', typeof doomedId === 'string', JSON.stringify(doomed.json).slice(0, 160))
await call(plugin.API_PATHS.note, { body: JSON.stringify({ bookId: doomedId, kind: 'underline', anchor: anchorOf(0, 0), text: '' }) })
const beforeRemoval = await call(plugin.API_PATHS.notes, { body: JSON.stringify({}) })
await call(plugin.API_PATHS.remove, { body: JSON.stringify({ bookId: doomedId }) })
const afterRemoval = await call(plugin.API_PATHS.notes, { body: JSON.stringify({}) })
check('removing a book removes its notes', afterRemoval.json?.notes?.length === beforeRemoval.json?.notes?.length - 1, `${beforeRemoval.json?.notes?.length} → ${afterRemoval.json?.notes?.length}`)

// 20. A version 1 document is read as marks. Its "thought" was a kind of its
//     own and its "qa" was the wavy line, so the migration maps both onto the
//     shape they were drawn as and keeps their bodies.
writeFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), JSON.stringify({
  version: 1,
  notes: [
    { id: 'oldthought1', bookId: notesBook, kind: 'thought', anchor: anchorOf(0, 0), text: '旧版的想法', createdAt: '2025-01-01T00:00:00.000Z', updatedAt: '2025-01-01T00:00:00.000Z' },
    { id: 'oldqa00001', bookId: notesBook, kind: 'qa', anchor: anchorOf(0, 2), text: '旧版的提问', createdAt: '2025-01-02T00:00:00.000Z', updatedAt: '2025-01-02T00:00:00.000Z' },
    { id: 'oldline001', bookId: notesBook, kind: 'underline', anchor: anchorOf(0, 4), text: '', createdAt: '2025-01-03T00:00:00.000Z', updatedAt: '2025-01-03T00:00:00.000Z' },
  ],
}))
const migrated = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('a version 1 thought reads as an underline', migrated.json?.notes?.find((n) => n.id === 'oldthought1')?.kind === 'underline', JSON.stringify(migrated.json?.notes?.map((n) => n.kind)))
check('a version 1 question reads as a wavy line', migrated.json?.notes?.find((n) => n.id === 'oldqa00001')?.kind === 'wavy', JSON.stringify(migrated.json?.notes?.map((n) => n.kind)))
check('the migration keeps the bodies', migrated.json?.notes?.find((n) => n.id === 'oldthought1')?.text === '旧版的想法', JSON.stringify(migrated.json?.notes?.[0]?.text))

// A note the store cannot parse is skipped rather than crashing the list.
writeFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), JSON.stringify({ version: 2, notes: [{ id: 'broken', bookId: notesBook }] }))
const survived = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('a malformed record is skipped, not fatal', survived.json?.ok === true && survived.json.notes.length === 0, JSON.stringify(survived.json))

// 21. One passage, one mark. A selection that lands on words already marked
//     restates that mark: the type becomes the one just chosen and the range
//     becomes the union, so a reader who marks the same sentence three times
//     has one mark and not three stacked on top of each other.
writeFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), JSON.stringify({ version: 2, notes: [] }))
const passage = { chapterIndex: 0, start: 10, end: 20, quote: '风从北面来，吹动院', prefix: '', suffix: '' }
const firstMark = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: passage, text: '' }),
})
const sameAgain = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'wavy', anchor: passage, text: '' }),
})
check('re-marking the same words does not add a note', sameAgain.json?.note?.id === firstMark.json?.note?.id, `${firstMark.json?.note?.id} → ${sameAgain.json?.note?.id}`)
check('the last mark wins the type', sameAgain.json?.note?.kind === 'wavy', String(sameAgain.json?.note?.kind))
const afterRemark = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('the passage carries one mark', afterRemark.json?.notes?.length === 1, String(afterRemark.json?.notes?.length))

// A wider selection across it widens the same mark rather than adding one, and
// the quote grows with it so the record still describes the words it covers.
// The quote the page sends describes the selection it measured, so the fixture
// has to be as long as the range it claims — a short one here would be a lie
// about the selection rather than a case the Host has to handle.
const wider = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'highlight', anchor: { ...passage, start: 8, end: 24, quote: '风从北面来，吹动院子里晾着的衣服。他站' } }),
})
check('a wider selection joins the mark', wider.json?.note?.id === firstMark.json?.note?.id, `${wider.json?.note?.id}`)
check('the mark takes the wider range', wider.json?.note?.anchor?.start === 8 && wider.json?.note?.anchor?.end === 24, `${wider.json?.note?.anchor?.start}-${wider.json?.note?.anchor?.end}`)
check('the widened mark learns the new words', wider.json?.note?.anchor?.quote.length > passage.quote.length, JSON.stringify(wider.json?.note?.anchor?.quote))
check('the widened mark reports nothing dropped', wider.json?.dropped?.length === 0, JSON.stringify(wider.json?.dropped))

// A thought written about the widened passage stays, and a later bare mark over
// it does not erase the words.
const withThought = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ id: wider.json?.note?.id, bookId: notesBook, kind: 'highlight', anchor: wider.json?.note?.anchor, text: '这句是关键。' }),
})
const bare = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: { ...passage, start: 8, end: 24 } }),
})
check('a bare mark over a written passage keeps the thought', bare.json?.note?.text === '这句是关键。', JSON.stringify(bare.json?.note?.text))
check('a bare mark over a written passage keeps one record', bare.json?.note?.id === withThought.json?.note?.id, `${withThought.json?.note?.id} → ${bare.json?.note?.id}`)

// Two neighbours that only touch stay two: a reader marking two clauses back to
// back asked for two marks, and a single line across both is not what they did.
await call(plugin.API_PATHS.note, { body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: { ...passage, start: 30, end: 36, quote: '第一句话' } }) })
const touching = await call(plugin.API_PATHS.note, { body: JSON.stringify({ bookId: notesBook, kind: 'wavy', anchor: { ...passage, start: 36, end: 42, quote: '第二句话' } }) })
const neighbours = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('two touching ranges stay two marks', neighbours.json?.notes?.length === 3, String(neighbours.json?.notes?.length))
check('the touching write added its own note', touching.json?.note?.id !== firstMark.json?.note?.id, `${touching.json?.note?.id}`)

// 21b. A partial overlap joins the two ranges rather than replacing the one that
//      was there. The reader marks the second half of an already-marked sentence
//      with another type: the whole sentence has to become the new type, not just
//      the part they swept. Adopting only the new range silently unmarks the words
//      they had already marked, which is the bug this case exists for.
writeFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), JSON.stringify({ version: 2, notes: [] }))
const wholeLine = { chapterIndex: 0, start: 10, end: 30, quote: '风从北面来，吹动院子里晾着的衣服。', prefix: '', suffix: '' }
const lineMark = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: wholeLine, text: '' }),
})
// The second half of that sentence, in another type.
const tailWavy = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'wavy', anchor: { ...wholeLine, start: 20, end: 30 } }),
})
check('a partial overlap keeps one record', tailWavy.json?.note?.id === lineMark.json?.note?.id, `${lineMark.json?.note?.id} → ${tailWavy.json?.note?.id}`)
check('a partial overlap joins both ranges', tailWavy.json?.note?.anchor?.start === 10 && tailWavy.json?.note?.anchor?.end === 30, `${tailWavy.json?.note?.anchor?.start}-${tailWavy.json?.note?.anchor?.end}`)
check('a partial overlap takes the new type', tailWavy.json?.note?.kind === 'wavy', String(tailWavy.json?.note?.kind))
check('a joined mark re-quotes the whole range', tailWavy.json?.note?.anchor?.quote.length >= wholeLine.quote.length, JSON.stringify(tailWavy.json?.note?.anchor?.quote))

// The other direction: a selection that starts before the mark and covers its
// head. The tail has to stay marked too.
const headHighlight = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'highlight', anchor: { ...wholeLine, start: 5, end: 20 } }),
})
check('an overlap reaching backwards joins too', headHighlight.json?.note?.anchor?.start === 5 && headHighlight.json?.note?.anchor?.end === 30, `${headHighlight.json?.note?.anchor?.start}-${headHighlight.json?.note?.anchor?.end}`)
check('the backwards join keeps one record', headHighlight.json?.note?.id === lineMark.json?.note?.id, `${headHighlight.json?.note?.id}`)

// 21c. The union is transitive: a new mark bridges two marks that do not touch
//      each other, and all three become one.
writeFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), JSON.stringify({ version: 2, notes: [] }))
const leftMark = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: { ...wholeLine, start: 10, end: 16 } }),
})
const rightMark = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'underline', anchor: { ...wholeLine, start: 26, end: 32 } }),
})
const bridged = await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'wavy', anchor: { ...wholeLine, start: 14, end: 28 } }),
})
check('a bridging selection absorbs the right-hand mark', bridged.json?.dropped?.[0] === rightMark.json?.note?.id, `${rightMark.json?.note?.id} → ${JSON.stringify(bridged.json?.dropped)}`)
check('the bridge covers all three ranges', bridged.json?.note?.anchor?.start === 10 && bridged.json?.note?.anchor?.end === 32, `${bridged.json?.note?.anchor?.start}-${bridged.json?.note?.anchor?.end}`)
check('the bridge leaves one mark', bridged.json?.note?.id === leftMark.json?.note?.id, `${leftMark.json?.note?.id} → ${bridged.json?.note?.id}`)
const afterBridge = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('the bridged passage carries one record', afterBridge.json?.notes?.length === 1, String(afterBridge.json?.notes?.length))


// A document written before one-mark-per-passage existed carries pairs of
// identical records. They paint as one mark, so the second is invisible until the
// first is deleted and the mark stays — which reads as a delete that failed.
writeFileSync(join(home, 'cool-reader', 'books', notesBook, 'notes.json'), JSON.stringify({
  version: 2,
  notes: [
    { id: 'pair1aaaa', bookId: notesBook, kind: 'underline', anchor: passage, text: '', createdAt: '2025-02-01T00:00:00.000Z', updatedAt: '2025-02-01T00:00:00.000Z' },
    { id: 'pair2aaaa', bookId: notesBook, kind: 'underline', anchor: passage, text: '', createdAt: '2025-02-02T00:00:00.000Z', updatedAt: '2025-02-02T00:00:00.000Z' },
    { id: 'pair3aaaa', bookId: notesBook, kind: 'underline', anchor: passage, text: '重复记录里的想法', createdAt: '2025-02-03T00:00:00.000Z', updatedAt: '2025-02-03T00:00:00.000Z' },
  ],
}))
const healed = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('identical records read as one mark', healed.json?.notes?.length === 1, String(healed.json?.notes?.length))
check('the surviving duplicate keeps the thought', healed.json?.notes?.[0]?.text === '重复记录里的想法', JSON.stringify(healed.json?.notes?.[0]?.text))
const healedDelete = await call(plugin.API_PATHS.noteRemove, { body: JSON.stringify({ bookId: notesBook, noteId: healed.json?.notes?.[0]?.id }) })
const healedAfter = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check('the healed mark really deletes', healedDelete.json?.ok === true && healedAfter.json?.notes?.length === 0, `${healedDelete.status} → ${healedAfter.json?.notes?.length}`)


// 15. Reading sessions become per-day totals, and consecutive reports fold into
//     one row. The fold is what keeps a long sitting from becoming a row per
//     minute, so it is checked on the row count as well as on the total.
const statsBook = wholeBook?.id ?? ''
const session = (day, startHour, minutes) => JSON.stringify({
  bookId: statsBook,
  day,
  startedAt: `2026-03-0${day.slice(-1)}T${String(startHour).padStart(2, '0')}:00:00.000Z`,
  endedAt: `2026-03-0${day.slice(-1)}T${String(startHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00.000Z`,
  activeMs: minutes * 60_000,
  chapterIndex: 1,
})

const firstReport = await call(plugin.API_PATHS.session, { body: session('2026-03-01', 9, 10) })
check('a session is accepted', firstReport.json?.ok === true, JSON.stringify(firstReport.json))

// A continuation: starts where the last one ended, on the same day.
const continuation = await call(plugin.API_PATHS.session, {
  body: JSON.stringify({
    bookId: statsBook,
    day: '2026-03-01',
    startedAt: '2026-03-01T09:10:00.000Z',
    endedAt: '2026-03-01T09:20:00.000Z',
    activeMs: 10 * 60_000,
    chapterIndex: 2,
  }),
})
check('a continuation is accepted', continuation.json?.ok === true, JSON.stringify(continuation.json))

const separateDay = await call(plugin.API_PATHS.session, { body: session('2026-03-02', 9, 5) })
check('a session on another day is accepted', separateDay.json?.ok === true, JSON.stringify(separateDay.json))

// A gap past the merge window begins a new row rather than extending one.
await call(plugin.API_PATHS.session, {
  body: JSON.stringify({
    bookId: statsBook,
    day: '2026-03-02',
    startedAt: '2026-03-02T18:00:00.000Z',
    endedAt: '2026-03-02T18:05:00.000Z',
    activeMs: 5 * 60_000,
    chapterIndex: 2,
  }),
})

const stats = await call(plugin.API_PATHS.stats, { method: 'GET' })
const day01 = stats.json?.days?.find((entry) => entry.day === '2026-03-01')
const day02 = stats.json?.days?.find((entry) => entry.day === '2026-03-02')
check('stats answers per-day totals', stats.json?.ok === true, JSON.stringify(stats.json).slice(0, 200))
check('a continuation folds into the day it continues', day01?.ms === 20 * 60_000, JSON.stringify(day01))
check('a separate sitting adds to the same day', day02?.ms === 10 * 60_000, JSON.stringify(day02))
check('the days are sorted oldest first', JSON.stringify(stats.json?.days?.map((entry) => entry.day)) === '["2026-03-01","2026-03-02"]', JSON.stringify(stats.json?.days?.map((entry) => entry.day)))

const stored_sessions = JSON.parse(readFileSync(join(home, 'cool-reader', 'books', statsBook, 'reading.json'), 'utf8'))
check('consecutive reports are one row', stored_sessions.sessions.length === 3, String(stored_sessions.sessions.length))

// The answer carries days and nothing else: the note count it used to report is
// gone, and with it a walk over every book's notes on each visit.
check('the answer carries no note count', stats.json?.noteCount === undefined, JSON.stringify(Object.keys(stats.json ?? {})))

// A report that cannot be stored is refused instead of being taken silently.
const badSession = await call(plugin.API_PATHS.session, {
  body: JSON.stringify({ bookId: 'not-a-book-id', day: '2026-03-01', startedAt: '2026-03-01T09:00:00.000Z', endedAt: '2026-03-01T09:10:00.000Z', activeMs: 600_000, chapterIndex: 0 }),
})
check('a session for an unknown book is refused', badSession.status === 400, String(badSession.status))
const badDay = await call(plugin.API_PATHS.session, {
  body: JSON.stringify({ bookId: statsBook, day: '2026/03/01', startedAt: '2026-03-01T09:00:00.000Z', endedAt: '2026-03-01T09:10:00.000Z', activeMs: 600_000, chapterIndex: 0 }),
})
check('a malformed day is refused', badDay.status === 400, String(badDay.status))
const zeroSession = await call(plugin.API_PATHS.session, {
  body: JSON.stringify({ bookId: statsBook, day: '2026-03-03', startedAt: '2026-03-03T09:00:00.000Z', endedAt: '2026-03-03T09:00:00.000Z', activeMs: 0, chapterIndex: 0 }),
})
check('an empty session is refused', zeroSession.status === 400, String(zeroSession.status))

// 21d. The AI reading companion: the model quotes, the Host locates, the answer
//      is stored and reused, and the caps hold against a model that overreaches.
//
//      The fixture is long on purpose. The share cap is a share of a real
//      chapter, and a five-sentence chapter cannot show it clipping anything.
const focusQuote = '这一段必须被完整地标记出来'
const focusText = [
  '第一章 专注',
  '',
  `　　${'前面还有一些铺垫的文字。'.repeat(40)}${focusQuote}。${'后面也还有不少内容。'.repeat(40)}`,
  '',
].join('\n')
const focusImport = await call(plugin.API_PATHS.import, {
  url: `${plugin.API_PATHS.import}?name=focus-fixture.txt`,
  body: Buffer.from(focusText, 'utf8'),
})
const focusBook = focusImport.json?.results?.[0]?.book?.id ?? ''
const focusChapter = 0
const focusChapterText = (await call(plugin.API_PATHS.chapter, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter }),
})).json?.chapter?.text ?? ''

// The fake model returns a passage the chapter really contains, so this checks
// the whole path — prompt, call, parse, locate, store — and not just the parser.
modelAnswer = { quotes: [focusQuote] }
const firstFocus = await call(plugin.API_PATHS.focus, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter }),
})
check('the focus route marks a quoted passage', firstFocus.json?.ok === true && firstFocus.json.focus.spans.length === 1, JSON.stringify(firstFocus.json).slice(0, 240))
const span = firstFocus.json?.focus?.spans?.[0]
check(
  'the mark covers the words the model quoted',
  span !== undefined && focusChapterText.slice(span.start, span.end) === focusQuote,
  JSON.stringify(span),
)
check('the call recorded the route that produced it', firstFocus.json?.focus?.model === 'fake/probe-model', String(firstFocus.json?.focus?.model))

// A second ask is served from the stored record: a chapter a reader returns to
// must not spend another model call.
const callsBefore = modelCalls.length
const secondFocus = await call(plugin.API_PATHS.focus, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter }),
})
check('a stored answer costs no second call', modelCalls.length === callsBefore, `${callsBefore} → ${modelCalls.length}`)
check('a stored answer is the same answer', JSON.stringify(secondFocus.json?.focus?.spans) === JSON.stringify(firstFocus.json?.focus?.spans), JSON.stringify(secondFocus.json?.focus?.spans))

// `refresh` is the reader turning the switch on again, and it asks the model.
modelCalls.length = 0
await call(plugin.API_PATHS.focus, { body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter, refresh: true }) })
check('refresh asks the model again', modelCalls.length === 1, String(modelCalls.length))

// A quote that is not in the chapter is dropped rather than approximated.
modelAnswer = { quotes: ['这句话并不在这一章里', focusQuote] }
const partly = await call(plugin.API_PATHS.focus, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter, refresh: true }),
})
check('a quote that is not in the chapter is dropped', partly.json?.focus?.spans?.length === 1, JSON.stringify(partly.json?.focus?.spans))

// A model that marks most of the chapter is clipped to the share cap.
modelAnswer = { quotes: [focusChapterText] }
const overreaching = await call(plugin.API_PATHS.focus, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter, refresh: true }),
})
const coveredChars = (overreaching.json?.focus?.spans ?? []).reduce((total, entry) => total + (entry.end - entry.start), 0)
check(
  'an answer over the share cap is clipped',
  coveredChars <= Math.floor(focusChapterText.length * 0.3) && (overreaching.json?.focus?.spans ?? []).length === 0,
  `${coveredChars}/${focusChapterText.length}`,
)

// An answer with nothing readable is an error, not an empty set of marks: the
// page must be able to tell "nothing to mark" from "the call went wrong".
modelAnswer = () => '抱歉，我无法完成这个请求。'
const unreadable = await call(plugin.API_PATHS.focus, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter, refresh: true }),
})
check('an unreadable answer is an error', unreadable.json?.ok === false, JSON.stringify(unreadable.json).slice(0, 200))

// Nothing worth marking is a successful empty answer, and it is stored.
modelAnswer = { quotes: [] }
const nothing = await call(plugin.API_PATHS.focus, {
  body: JSON.stringify({ bookId: focusBook, chapterIndex: focusChapter, refresh: true }),
})
check('an empty answer is a success with no spans', nothing.json?.ok === true && nothing.json.focus.spans.length === 0, JSON.stringify(nothing.json).slice(0, 200))

const missingBook = await call(plugin.API_PATHS.focus, { body: JSON.stringify({ bookId: 'nope', chapterIndex: 0 }) })
check('a focus request for an unknown book is refused', missingBook.status === 400, String(missingBook.status))

// Deleting a book takes the model calls spent on it with it.
await call(plugin.API_PATHS.remove, { body: JSON.stringify({ bookId: focusBook }) })
const goneFocus = await call(plugin.API_PATHS.focus, { body: JSON.stringify({ bookId: focusBook, chapterIndex: 0 }) })
check('deleting a book removes its focus marks', goneFocus.status === 400 || goneFocus.status === 404, String(goneFocus.status))


// Deleting a book takes its reading time with it.
await call(plugin.API_PATHS.remove, { body: JSON.stringify({ bookId: statsBook }) })
const statsAfterDelete = await call(plugin.API_PATHS.stats, { method: 'GET' })
check(
  'deleting a book removes its sessions',
  statsAfterDelete.json?.days?.some((entry) => entry.day === '2026-03-01') !== true,
  JSON.stringify(statsAfterDelete.json?.days),
)



// 21e. The model settings: the catalog the picker draws, the route stored when
//      one is pinned, and the effort list one route offers.
const modelRead = await call(plugin.API_PATHS.model, { method: 'GET' })
check('the model route lists the catalog', modelRead.json?.ok === true && modelRead.json.groups.length === 1, JSON.stringify(modelRead.json).slice(0, 200))
check('the catalog names the models', modelRead.json?.groups?.[0]?.models?.length === 2, JSON.stringify(modelRead.json?.groups?.[0]?.models))
check('an unpinned plugin follows the default', modelRead.json?.model === null, String(modelRead.json?.model))
check('the default route is reported', modelRead.json?.defaultModel?.provider === 'fake', JSON.stringify(modelRead.json?.defaultModel))

const pinned = await call(plugin.API_PATHS.model, {
  body: JSON.stringify({ model: { provider: 'fake', model: 'second-model', reasoningEffort: 'high' } }),
})
check('a pinned route is stored', pinned.json?.ok === true && pinned.json.model.model === 'second-model', JSON.stringify(pinned.json))
const afterPin = await call(plugin.API_PATHS.model, { method: 'GET' })
check('a pinned route is served back', afterPin.json?.model?.reasoningEffort === 'high', JSON.stringify(afterPin.json?.model))

// There is no control that unpicks a route, so a null is refused rather than
// treated as "clear": the contract would otherwise carry a write nothing can make.
const cleared = await call(plugin.API_PATHS.model, { body: JSON.stringify({ model: null }) })
check('a null route is refused', cleared.status === 400, `${cleared.status} ${JSON.stringify(cleared.json)}`)

const badRoute = await call(plugin.API_PATHS.model, { body: JSON.stringify({ model: { provider: '', model: 'x' } }) })
check('a malformed route is refused', badRoute.status === 400, String(badRoute.status))

const efforts = await call(plugin.API_PATHS.modelEfforts, { body: JSON.stringify({ provider: 'fake', model: 'probe-model' }) })
check('the effort list is served', efforts.json?.ok === true && efforts.json.efforts.length === 2, JSON.stringify(efforts.json))
const badEfforts = await call(plugin.API_PATHS.modelEfforts, { body: JSON.stringify({ provider: 'fake' }) })
check('an effort request without a model is refused', badEfforts.status === 400, String(badEfforts.status))


// 22. Backup and restore: the whole library as one archive, and back again.
//
//     The two routes are driven with the same bytes the page would send, so this
//     checks the round trip a reader relies on: export, remove everything, import
//     the file, and find the library as it was — with the progress and the notes
//     it carried, and without touching the books that were already there.
//
//     One note is written first: the note sections above end with every note on
//     this book deleted, and a restore can only be shown to carry notes if the
//     archive was taken while one existed.
await call(plugin.API_PATHS.note, {
  body: JSON.stringify({ bookId: notesBook, kind: 'highlight', anchor: passage, text: '备份里的笔记' }),
})
const libraryBeforeBackup = (await call(plugin.API_PATHS.library, { method: 'GET' })).json?.books ?? []
const backup = await call(plugin.API_PATHS.backup, { method: 'GET' })
check('backup answers an archive', backup.status === 200 && backup.raw.headers['content-type'] === 'application/zip', `${backup.status} ${backup.raw.headers['content-type']}`)
check(
  'backup names a download file',
  /filename\*=UTF-8''cool-reader-\d{4}-\d{2}-\d{2}\.zip/u.test(backup.raw.headers['content-disposition'] ?? ''),
  backup.raw.headers['content-disposition'],
)
check('backup carries bytes', backup.raw.body.length > 0, String(backup.raw.body.length))

const { unzipSync, zipSync, strToU8 } = await import('fflate')
const backupFiles = unzipSync(backup.raw.body)
check('backup has a manifest', backupFiles['backup.json'] !== undefined, Object.keys(backupFiles).slice(0, 4).join(', '))
check(
  'the manifest names this plugin',
  JSON.parse(Buffer.from(backupFiles['backup.json']).toString('utf8')).format === 'dsh-cool-reader-backup',
  Buffer.from(backupFiles['backup.json'] ?? []).toString('utf8'),
)
check(
  'every book on the shelf is in the archive',
  libraryBeforeBackup.every((book) => backupFiles[`books/${book.id}/meta.json`] !== undefined),
  Object.keys(backupFiles).filter((name) => name.endsWith('meta.json')).length + ' books',
)

// Remove every book, then bring the archive back.
for (const book of libraryBeforeBackup) {
  await call(plugin.API_PATHS.remove, { body: JSON.stringify({ bookId: book.id }) })
}
const emptied = await call(plugin.API_PATHS.library, { method: 'GET' })
check('the shelf is empty before the restore', emptied.json?.books?.length === 0, String(emptied.json?.books?.length))

const restored = await call(plugin.API_PATHS.restore, { body: backup.raw.body })
check('restore answers a summary', restored.json?.ok === true, JSON.stringify(restored.json).slice(0, 240))
check('restore writes every book back', restored.json?.restored === libraryBeforeBackup.length, JSON.stringify(restored.json))
check('restore reports nothing skipped', restored.json?.skipped === 0, String(restored.json?.skipped))
check('restore reports no failure', restored.json?.failed?.length === 0, JSON.stringify(restored.json?.failed))

const libraryAfterRestore = (await call(plugin.API_PATHS.library, { method: 'GET' })).json?.books ?? []
check('the shelf lists the same books', libraryAfterRestore.length === libraryBeforeBackup.length, String(libraryAfterRestore.length))
const restoredShifted = libraryAfterRestore.find((book) => book.id === shiftedBook?.id)
const beforeShifted = libraryBeforeBackup.find((book) => book.id === shiftedBook?.id)
check(
  'a restored book keeps its reading position',
  JSON.stringify(restoredShifted?.progress) === JSON.stringify(beforeShifted?.progress),
  `${JSON.stringify(restoredShifted?.progress)} vs ${JSON.stringify(beforeShifted?.progress)}`,
)
check(
  'a restored book keeps the cover it had',
  restoredShifted?.coverKind === beforeShifted?.coverKind,
  `${restoredShifted?.coverKind} vs ${beforeShifted?.coverKind}`,
)

// A restored book's notes came with it: the archive carries the book's own
// `notes.json`, so the notes page finds them without a second import.
check(
  'the notes book came back',
  libraryAfterRestore.some((book) => book.id === notesBook),
  JSON.stringify(libraryAfterRestore.map((book) => book.title)),
)
const notesAfterRestore = await call(plugin.API_PATHS.notes, { body: JSON.stringify({ bookId: notesBook }) })
check(
  'a restored book keeps its notes',
  (notesAfterRestore.json?.notes?.length ?? 0) > 0,
  String(notesAfterRestore.json?.notes?.length),
)

// A second restore of the same archive changes nothing: every book is already
// there, and a restore must not overwrite the copy the reader has been using.
const repeated = await call(plugin.API_PATHS.restore, { body: backup.raw.body })
check('restoring twice skips every book', repeated.json?.skipped === libraryBeforeBackup.length, JSON.stringify(repeated.json))
check('restoring twice writes nothing', repeated.json?.restored === 0, String(repeated.json?.restored))

// An empty shelf is a backup of nothing, not a refusal: the dialog's line says
// there was nothing to bring back.
for (const book of libraryAfterRestore) {
  await call(plugin.API_PATHS.remove, { body: JSON.stringify({ bookId: book.id }) })
}
const emptyBackup = await call(plugin.API_PATHS.backup, { method: 'GET' })
const emptyRestore = await call(plugin.API_PATHS.restore, { body: emptyBackup.raw.body })
check(
  'an empty shelf backs up and restores as an empty answer',
  emptyRestore.json?.ok === true && emptyRestore.json.restored === 0 && emptyRestore.json.failed.length === 0,
  JSON.stringify(emptyRestore.json),
)
// Put the shelf back for the foreign-file cases below.
await call(plugin.API_PATHS.restore, { body: backup.raw.body })

// A ZIP that is not one of ours is refused for what it is, not reported as a
// library of damaged books.
const foreign = await call(plugin.API_PATHS.restore, {
  body: zipSync({ 'hello.txt': strToU8('not a reader backup') }),
})
check('a foreign archive is refused with a reason', foreign.status === 400 && /backup/iu.test(foreign.json?.error ?? ''), JSON.stringify(foreign.json).slice(0, 200))
const notAnArchive = await call(plugin.API_PATHS.restore, { body: Buffer.from('this is not a zip') })
check('a file that is not an archive is refused', notAnArchive.status === 400, `${notAnArchive.status} ${JSON.stringify(notAnArchive.json).slice(0, 160)}`)


// Report.
let failed = 0
for (const entry of checks) {
  if (!entry.ok) failed += 1
  const mark = entry.ok ? 'ok  ' : 'FAIL'
  console.log(`${mark} ${entry.label}${entry.ok ? '' : `  → ${entry.detail}`}`)
}
console.log(`\n${checks.length - failed}/${checks.length} passed`)
rmSync(home, { recursive: true, force: true })
process.exit(failed === 0 ? 0 : 1)
