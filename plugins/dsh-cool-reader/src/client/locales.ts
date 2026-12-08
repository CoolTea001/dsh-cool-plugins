/**
 * The copy of the Reader tab, in the two locales DSH ships.
 *
 * The two dictionaries must carry exactly the same keys: `zh` is typed as
 * `typeof en`, so a key added to one and forgotten in the other is a compile
 * error rather than a page that falls back mid-sentence.
 */

/** The dictionary namespace this plugin owns. */
export const NS = 'coolReader'

/** The translate seat the tab label and the page draw through. */
export type Translate = (key: string) => string

/** The English copy, which is also the fallback every lookup ends at. */
export const en = {
  'view.reader': 'Reader',

  'library.title': 'Bookshelf',
  'library.description': 'Every book stays on this machine.',
  'library.search': 'Search…',
  'library.progress': 'Reading progress',
  'library.search.empty': 'No book matches “{query}”.',
  'library.empty.title': 'Your shelf is empty',
  'library.empty.body': 'Drag in a file, or use the import button, to add a book.',
  'library.import': 'Import',
  'library.importing': 'Importing…',
  'library.count.one': '1 book',
  'library.count.many': '{count} books',
  'library.continue': 'Continue reading',
  'library.open': 'Open',
  'library.remove': 'Remove from shelf',
  'library.remove.confirm': 'Remove “{title}” from the shelf? The file on disk is not touched, but its reading position and later its notes are lost.',
  'library.remove.action': 'Remove',
  'library.cancel': 'Cancel',
  'library.unread': 'Not started',
  'library.finished': 'Finished',
  'library.drop': 'Drop to import',
  'library.formats': 'Supported',

  'import.added': 'Added “{title}”',
  'import.addedMany': 'Added {count} books',
  'import.duplicate': '“{name}” is already on the shelf.',
  'import.duplicateMany': '{count} of these books are already on the shelf.',
  'import.moreFailed': 'And {count} more failed.',
  'import.failed': '“{name}” could not be imported: {error}',

  'reader.back': 'Back',
  'reader.contents': 'Contents',
  'reader.toolbar': 'Reading controls',
  'reader.progress': 'Progress in this chapter',
  'reader.previous': 'Previous page',
  'reader.next': 'Next page',
  'reader.chapterOf': '{index} of {count}',
  'reader.loading': 'Loading…',
  'reader.empty': 'This chapter is empty.',
  'reader.by': 'by {author}',
  'reader.unknownAuthor': 'Unknown author',
  'reader.format.epub': 'EPUB',
  'reader.format.markdown': 'Markdown',
  'reader.format.text': 'Text',
  'reader.error.chapter': 'This chapter could not be read.',
  'reader.error.book': 'This book could not be opened.',

  'font.smaller': 'Decrease font size',
  'font.larger': 'Increase font size',
  'mode.scroll': 'Scroll',
  'mode.paged': 'Pages',
} as const

/** The Chinese copy. Typed against `en`, so a missing key fails the build. */
export const zh: Record<keyof typeof en, string> = {
  'view.reader': '阅读',

  'library.title': '书架',
  'library.description': '书籍是人类进步的阶梯',
  'library.search': '搜索…',
  'library.progress': '阅读进度',
  'library.search.empty': '没有匹配「{query}」的书。',
  'library.empty.title': '书架是空的',
  'library.empty.body': '通过拖入文件或点击导入按钮导入书籍',
  'library.import': '导入',
  'library.importing': '导入中…',
  'library.count.one': '1 本书',
  'library.count.many': '{count} 本书',
  'library.continue': '继续阅读',
  'library.open': '打开',
  'library.remove': '从书架移除',
  'library.remove.confirm': '把《{title}》从书架移除？磁盘上的原文件不会被删除，但阅读进度以及将来的批注会丢失。',
  'library.remove.action': '移除',
  'library.cancel': '取消',
  'library.unread': '未开始',
  'library.finished': '已读完',
  'library.drop': '松开以导入',
  'library.formats': '支持格式',

  'import.added': '已添加《{title}》',
  'import.addedMany': '已添加 {count} 本书',
  'import.duplicate': '《{name}》已经在书架上了。',
  'import.duplicateMany': '其中 {count} 本书已在书架上。',
  'import.moreFailed': '另有 {count} 个失败。',
  'import.failed': '《{name}》导入失败：{error}',

  'reader.back': '返回',
  'reader.contents': '目录',
  'reader.toolbar': '阅读操作',
  'reader.progress': '本章进度',
  'reader.previous': '向前翻页',
  'reader.next': '向后翻页',
  'reader.chapterOf': '第 {index} / {count} 章',
  'reader.loading': '加载中…',
  'reader.empty': '本章为空。',
  'reader.by': '{author} 著',
  'reader.unknownAuthor': '佚名',
  'reader.format.epub': 'EPUB',
  'reader.format.markdown': 'Markdown',
  'reader.format.text': '文本',
  'reader.error.chapter': '这一章读不出来。',
  'reader.error.book': '这本书打不开。',

  'font.smaller': '缩小字号',
  'font.larger': '放大字号',
  'mode.scroll': '滚动',
  'mode.paged': '翻页',
}
