/**
 * Simplified Chinese dictionary.
 *
 * The copy the plugin was written in, and the one every other dictionary is
 * checked against through `MessageKey` (see `../locales.ts`): adding a key here
 * without translating it makes the other seven fail to compile, which is the
 * point — a missing translation is a build error, not a key name on screen.
 */

import type { MessageKey } from '../locales.js'

export const zh = {
  'view.reader': '阅读',

  'library.title': '书架',
  // 毛姆《书与你》：这句话说的是阅读给人的东西，不是书架对文件做了什么。
  'library.description': '阅读是一座随身携带的避难所',
  'library.search': '搜索…',
  'library.progress': '阅读进度',
  'library.search.empty': '没有匹配「{query}」的书。',
  'library.empty.title': '书架是空的',
  'library.empty.body': '通过拖入文件或点击导入按钮导入书籍',
  'library.import': '导入',
  'library.importing': '导入中…',
  'library.count.one': '1 本书',
  'library.count.other': '{count} 本书',
  'library.continue': '继续阅读',
  'library.open': '打开',
  'library.remove': '从书架移除',
  'library.remove.confirm': '将《{title}》从书架移除？这本书的阅读进度和全部笔记会一并删除，磁盘上的源文件不受影响。',
  'library.remove.action': '移除',
  'library.cancel': '取消',
  'library.more': '更多操作',
  'library.edit': '编辑',

  'edit.title': '编辑书籍',
  'edit.description': '给书籍设置封面、书名、作者，不改动文件本身。',
  'edit.close': '关闭',
  'edit.cancel': '取消',
  'edit.save': '保存',
  'edit.saving': '保存中…',
  'edit.field.title': '书名',
  'edit.field.author': '作者',
  'edit.cover.choose': '选择封面图片',
  'edit.cover.upload': '上传',
  'edit.cover.replace': '更换',
  'edit.cover.remove': '移除',
  'edit.cover.failed': '文字已保存，但封面没有更新：{error}',
  'edit.error.title': '书名不能为空。',
  'edit.error.titleLong': '书名最多 {max} 个字符。',
  'edit.error.authorLong': '作者最多 {max} 个字符。',
  'edit.error.coverLarge': '封面图片不能超过 {max} MB。',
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

  'note.bar.label': '划词操作',
  'note.bar.underline': '下划线',
  'note.bar.wavy': '波浪线',
  'note.bar.highlight': '马克笔',

  'note.compose.placeholder': '写下你的想法…',

  'note.view.title': '笔记',
  'note.field.thought': '我的想法',
  'note.field.nothing': '暂无',
  'note.write': '写想法',
  'note.editThought': '编辑想法',
  'note.removeMark': '删除标记',
  'note.close': '关闭',

  'note.kind.underline': '下划线',
  'note.kind.wavy': '波浪线',
  'note.kind.highlight': '马克笔',

  'note.save': '保存',
  'note.saving': '保存中…',
  'note.cancel': '取消',
  'note.remove': '删除',

  'note.error.missed': '本章有 {count} 条笔记无法定位。',

  'notes.title': '我的笔记',
  'notes.description': '你在书里标记过的段落，和写下的想法。',
  'notes.open': '我的笔记',
  'notes.back': '返回书架',
  'notes.search': '搜索笔记…',
  'notes.filter.kind': '类型',
  'notes.kind.all': '全部',
  'notes.book.all': '全部书籍',
  'notes.empty.title': '还没有笔记',
  'notes.empty.body': '阅读时选中一段话，即可添加下划线、波浪线或马克笔。',
  'notes.empty.filtered': '没有符合筛选条件的笔记。',
  'notes.clear': '清除筛选',
  'notes.locate': '定位原文',
  'notes.delete': '删除',
  'notes.deleted': '笔记已删除',
  'notes.loading': '加载中…',
  'notes.chapter': '第 {index} 章',
  'notes.bookRef': '《{title}》',
  'notes.more': '展开',
  'notes.less': '收起',

  'font.smaller': '缩小字号',
  'font.larger': '放大字号',
  'mode.scroll': '滚动',
  'mode.paged': '翻页',
} satisfies Record<MessageKey, string>
