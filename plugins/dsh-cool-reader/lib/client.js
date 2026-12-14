window.__ModuleLoader__.load({
	id: "dsh-cool-reader",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		react = __toESM(react, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_dom = require("react-dom");
		// src/client/locales/zh.ts
		const zh = {
			"view.reader": "Cool Reader",
			"library.title": "书架",
			"library.description": "阅读是一座随身携带的避难所",
			"library.search": "搜索…",
			"library.progress": "阅读进度",
			"library.search.empty": "没有匹配「{query}」的书。",
			"library.empty.title": "书架是空的",
			"library.empty.body": "通过拖入文件或点击导入按钮导入书籍",
			"library.import": "导入",
			"library.importing": "导入中…",
			"library.count.one": "1 本书",
			"library.count.other": "{count} 本书",
			"library.continue": "继续阅读",
			"library.open": "打开",
			"library.remove": "从书架移除",
			"library.remove.confirm": "将《{title}》从书架移除？这本书的阅读进度和全部笔记会一并删除，磁盘上的源文件不受影响。",
			"library.remove.action": "移除",
			"library.cancel": "取消",
			"library.more": "更多操作",
			"library.edit": "编辑",
			"edit.title": "编辑书籍",
			"edit.description": "给书籍设置封面、书名、作者，不改动文件本身。",
			"edit.close": "关闭",
			"edit.cancel": "取消",
			"edit.save": "保存",
			"edit.saving": "保存中…",
			"edit.field.title": "书名",
			"edit.field.author": "作者",
			"edit.cover.choose": "选择封面图片",
			"edit.cover.upload": "上传",
			"edit.cover.replace": "更换",
			"edit.cover.remove": "移除",
			"edit.cover.failed": "文字已保存，但封面没有更新：{error}",
			"edit.error.title": "书名不能为空。",
			"edit.error.titleLong": "书名最多 {max} 个字符。",
			"edit.error.authorLong": "作者最多 {max} 个字符。",
			"edit.error.coverLarge": "封面图片不能超过 {max} MB。",
			"library.unread": "未开始",
			"library.finished": "已读完",
			"library.drop": "松开以导入",
			"library.formats": "支持格式",
			"library.status.all": "全部",
			"library.status.reading": "正在读",
			"library.status.unread": "未读",
			"library.status.finished": "已读完",
			"library.filter.status": "按阅读状态筛选",
			"library.empty.reading": "没有正在读的书。",
			"library.empty.unread": "没有未读的书。",
			"library.empty.finished": "还没有读完的书。",
			"shelf.settings.open": "书架设置",
			"shelf.settings.title": "设置",
			"shelf.settings.description": "选择伴读模型、调整书名显示，以及备份或恢复书架。",
			"shelf.settings.close": "关闭",
			"shelf.hideTitles": "隐藏书名",
			"shelf.hideTitles.hint": "打开后，书籍封面下方不再显示书名。",
			"shelf.language": "偏好语言",
			"shelf.language.hint": "伴读译文的目标语言，留空则跟随 DSH 的界面语言。",
			"shelf.language.placeholder": "例如：简体中文",
			"shelf.model": "选择 AI 伴读模型",
			"shelf.model.loading": "正在读取模型列表…",
			"shelf.model.unknown": "尚未配置模型",
			"shelf.model.search": "搜索模型…",
			"shelf.model.searchEmpty": "没有匹配的模型。",
			"shelf.model.empty": "还没有可用的模型，请先登录一个模型服务商。",
			"shelf.model.unavailable": "{route}（当前不可用）",
			"shelf.model.effort": "推理档位：{effort}",
			"shelf.model.effortLoading": "正在读取档位…",
			"shelf.model.effortFailed": "档位读取失败。",
			"shelf.model.failed": "模型没能保存：{error}",
			"shelf.backup": "备份与恢复",
			"shelf.backup.hint": "包含进度、笔记与阅读时长。恢复不覆盖已有的书。",
			"shelf.backup.export": "导出",
			"shelf.backup.exporting": "导出中…",
			"shelf.backup.import": "导入",
			"shelf.backup.importing": "导入中…",
			"shelf.backup.done": "导出成功",
			"shelf.backup.failed": "备份导出失败：{error}",
			"shelf.restore.done": "导入成功",
			"shelf.restore.rejected": "{count} 本无法恢复",
			"shelf.restore.failed": "备份导入失败：{error}",
			"import.added": "已添加《{title}》",
			"import.addedMany": "已添加 {count} 本书",
			"import.duplicate": "《{name}》已经在书架上了。",
			"import.duplicateMany": "其中 {count} 本书已在书架上。",
			"import.moreFailed": "另有 {count} 个失败。",
			"import.failed": "《{name}》导入失败：{error}",
			"reader.back": "返回",
			"reader.contents": "目录",
			"reader.toolbar": "阅读操作",
			"reader.progress": "本章进度",
			"reader.previous": "向前翻页",
			"reader.next": "向后翻页",
			"reader.chapterOf": "第 {index} / {count} 章",
			"reader.loading": "加载中…",
			"reader.empty": "本章为空。",
			"reader.by": "{author} 著",
			"reader.unknownAuthor": "佚名",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "文本",
			"reader.error.chapter": "这一章读不出来。",
			"reader.error.book": "这本书打不开。",
			"focus.label": "AI 伴读",
			"focus.error": "AI 伴读没能标记这一章：{error}",
			"focus.focusLabel": "专注标记",
			"focus.focusHint": "使用虚线标记出需要专注阅读的片段",
			"focus.translateLabel": "章节翻译",
			"focus.translateHint": "将章节内容翻译成您的偏好语言",
			"focus.translateHintLanguage": "将章节内容翻译成「{language}」",
			"translate.view": "译文显示方式",
			"translate.mode.only": "译文",
			"translate.mode.original": "原文",
			"translate.mode.both": "对照",
			"translate.error": "AI 伴读没能翻译这一章：{error}",
			"note.bar.label": "划词操作",
			"note.bar.underline": "下划线",
			"note.bar.wavy": "波浪线",
			"note.bar.highlight": "马克笔",
			"note.compose.placeholder": "写下你的想法…",
			"note.view.title": "笔记",
			"note.field.thought": "我的想法",
			"note.field.nothing": "暂无",
			"note.write": "写想法",
			"note.editThought": "编辑想法",
			"note.removeMark": "删除标记",
			"note.close": "关闭",
			"note.kind.underline": "下划线",
			"note.kind.wavy": "波浪线",
			"note.kind.highlight": "马克笔",
			"note.save": "保存",
			"note.saving": "保存中…",
			"note.cancel": "取消",
			"note.remove": "删除",
			"note.error.missed": "本章有 {count} 条笔记无法定位。",
			"notes.title": "我的笔记",
			"notes.description": "你在书里标记过的段落，和写下的想法。",
			"notes.open": "我的笔记",
			"notes.back": "返回书架",
			"notes.search": "搜索笔记…",
			"notes.filter.kind": "类型",
			"notes.kind.all": "全部",
			"notes.book.all": "全部书籍",
			"notes.empty.title": "还没有笔记",
			"notes.empty.body": "阅读时选中一段话，即可添加下划线、波浪线或马克笔。",
			"notes.empty.filtered": "没有符合筛选条件的笔记。",
			"notes.clear": "清除筛选",
			"notes.locate": "定位原文",
			"notes.delete": "删除",
			"notes.deleted": "笔记已删除",
			"notes.loading": "加载中…",
			"notes.chapter": "第 {index} 章",
			"notes.bookRef": "《{title}》",
			"notes.more": "展开",
			"notes.less": "收起",
			"stats.open": "数据统计",
			"stats.back": "返回书架",
			"stats.title": "数据统计",
			"stats.description": "记录你每天在阅读上花的时间。",
			"stats.loading": "加载中…",
			"stats.empty.title": "还没有阅读记录",
			"stats.empty.body": "打开一本书读一会儿，这里就会出现你的阅读时长。",
			"stats.period.today": "今日",
			"stats.period.week": "本周",
			"stats.period.month": "本月",
			"stats.period.year": "本年",
			"stats.duration.none": "不足 1 分钟",
			"stats.duration.minutes": "{count} 分钟",
			"stats.duration.hours": "{hours} 小时 {minutes} 分",
			"stats.duration.hoursExact": "{hours} 小时",
			"stats.heatmap.title": "阅读日历",
			"stats.heatmap.less": "少",
			"stats.heatmap.more": "多",
			"stats.day": "{day} · {duration}",
			"font.smaller": "缩小字号",
			"font.larger": "放大字号",
			"mode.scroll": "滚动",
			"mode.paged": "翻页"
		};
		// src/client/locales/en.ts
		const en = {
			"view.reader": "Cool Reader",
			"library.title": "Bookshelf",
			"library.description": "Reading is a refuge you carry with you.",
			"library.search": "Search…",
			"library.progress": "Reading progress",
			"library.search.empty": "No book matches “{query}”.",
			"library.empty.title": "Your shelf is empty",
			"library.empty.body": "Drag in a file, or use the import button, to add a book.",
			"library.import": "Import",
			"library.importing": "Importing…",
			"library.count.one": "1 book",
			"library.count.other": "{count} books",
			"library.continue": "Continue reading",
			"library.open": "Open",
			"library.remove": "Remove from shelf",
			"library.remove.confirm": "Remove “{title}” from the shelf? Its reading position and every note in it are removed too. The source file on disk is not deleted.",
			"library.remove.action": "Remove",
			"library.cancel": "Cancel",
			"library.more": "More actions",
			"library.edit": "Edit",
			"edit.title": "Edit book",
			"edit.description": "Change the cover, title or author. The book itself is not touched.",
			"edit.close": "Close",
			"edit.cancel": "Cancel",
			"edit.save": "Save",
			"edit.saving": "Saving…",
			"edit.field.title": "Title",
			"edit.field.author": "Author",
			"edit.cover.choose": "Choose a cover image",
			"edit.cover.upload": "Upload",
			"edit.cover.replace": "Replace",
			"edit.cover.remove": "Remove",
			"edit.cover.failed": "The text was saved, but the cover was not: {error}",
			"edit.error.title": "A book needs a title.",
			"edit.error.titleLong": "A title can be at most {max} characters.",
			"edit.error.authorLong": "An author can be at most {max} characters.",
			"edit.error.coverLarge": "A cover image can be at most {max} MB.",
			"library.unread": "Not started",
			"library.finished": "Finished",
			"library.drop": "Drop to import",
			"library.formats": "Supported",
			"library.status.all": "All",
			"library.status.reading": "Reading",
			"library.status.unread": "Unread",
			"library.status.finished": "Finished",
			"library.filter.status": "Filter by reading status",
			"library.empty.reading": "Nothing is being read right now.",
			"library.empty.unread": "No unread books.",
			"library.empty.finished": "No book has been finished yet.",
			"shelf.settings.open": "Shelf settings",
			"shelf.settings.title": "Settings",
			"shelf.settings.description": "Choose the reading model, adjust how titles are shown, and back up or restore the shelf.",
			"shelf.settings.close": "Close",
			"shelf.hideTitles": "Hide book titles",
			"shelf.hideTitles.hint": "When on, nothing is drawn under a cover.",
			"shelf.language": "Preferred language",
			"shelf.language.hint": "What the companion translates into. Empty follows the DSH interface language.",
			"shelf.language.placeholder": "e.g. English",
			"shelf.model": "Choose the AI companion model",
			"shelf.model.loading": "Reading the model list…",
			"shelf.model.unknown": "No model is configured",
			"shelf.model.search": "Search models…",
			"shelf.model.searchEmpty": "No model matches your search.",
			"shelf.model.empty": "No model is available yet. Sign in to a provider first.",
			"shelf.model.unavailable": "{route} (not available now)",
			"shelf.model.effort": "Reasoning effort: {effort}",
			"shelf.model.effortLoading": "Reading the levels…",
			"shelf.model.effortFailed": "The levels could not be read.",
			"shelf.model.failed": "The model could not be saved: {error}",
			"shelf.backup": "Backup and restore",
			"shelf.backup.hint": "Position, notes and reading time. Restoring never overwrites an existing book.",
			"shelf.backup.export": "Export",
			"shelf.backup.exporting": "Exporting…",
			"shelf.backup.import": "Import",
			"shelf.backup.importing": "Importing…",
			"shelf.backup.done": "Backup exported.",
			"shelf.backup.failed": "The backup could not be exported: {error}",
			"shelf.restore.done": "Backup imported.",
			"shelf.restore.rejected": "{count} could not be restored",
			"shelf.restore.failed": "The backup could not be imported: {error}",
			"import.added": "Added “{title}”",
			"import.addedMany": "Added {count} books",
			"import.duplicate": "“{name}” is already on the shelf.",
			"import.duplicateMany": "{count} of these books are already on the shelf.",
			"import.moreFailed": "And {count} more failed.",
			"import.failed": "“{name}” could not be imported: {error}",
			"reader.back": "Back",
			"reader.contents": "Contents",
			"reader.toolbar": "Reading controls",
			"reader.progress": "Progress in this chapter",
			"reader.previous": "Previous page",
			"reader.next": "Next page",
			"reader.chapterOf": "{index} of {count}",
			"reader.loading": "Loading…",
			"reader.empty": "This chapter is empty.",
			"reader.by": "by {author}",
			"reader.unknownAuthor": "Unknown author",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "Text",
			"reader.error.chapter": "This chapter could not be read.",
			"reader.error.book": "This book could not be opened.",
			"focus.label": "AI reading companion",
			"focus.error": "The AI companion could not mark this chapter: {error}",
			"focus.focusLabel": "Focus marks",
			"focus.focusHint": "Mark the passages worth a slower read with a dashed line",
			"focus.translateLabel": "Chapter translation",
			"focus.translateHint": "Translate the chapter into your preferred language",
			"focus.translateHintLanguage": "Translate the chapter into {language}",
			"translate.view": "Translation view",
			"translate.mode.only": "Translation",
			"translate.mode.original": "Original",
			"translate.mode.both": "Both",
			"translate.error": "The AI companion could not translate this chapter: {error}",
			"note.bar.label": "Selection actions",
			"note.bar.underline": "Underline",
			"note.bar.wavy": "Wavy line",
			"note.bar.highlight": "Highlight",
			"note.compose.placeholder": "What do you make of this?",
			"note.view.title": "Note",
			"note.field.thought": "My thought",
			"note.field.nothing": "Nothing yet",
			"note.write": "Write a thought",
			"note.editThought": "Edit thought",
			"note.removeMark": "Remove mark",
			"note.close": "Close",
			"note.kind.underline": "Underline",
			"note.kind.wavy": "Wavy line",
			"note.kind.highlight": "Highlight",
			"note.save": "Save",
			"note.saving": "Saving…",
			"note.cancel": "Cancel",
			"note.remove": "Delete",
			"note.error.missed": "{count} note(s) could not be placed in this chapter.",
			"notes.title": "My notes",
			"notes.description": "Every passage you have marked or written about in your books.",
			"notes.open": "My notes",
			"notes.back": "Back to shelf",
			"notes.search": "Search notes…",
			"notes.filter.kind": "Type",
			"notes.kind.all": "All",
			"notes.book.all": "All books",
			"notes.empty.title": "No notes yet",
			"notes.empty.body": "Select a passage while reading to underline it, mark it, or write a thought.",
			"notes.empty.filtered": "No note matches this filter.",
			"notes.clear": "Clear filters",
			"notes.locate": "Show in book",
			"notes.delete": "Delete",
			"notes.deleted": "Note deleted",
			"notes.loading": "Loading…",
			"notes.chapter": "Chapter {index}",
			"notes.bookRef": "“{title}”",
			"notes.more": "Show more",
			"notes.less": "Show less",
			"stats.open": "Reading stats",
			"stats.back": "Back to shelf",
			"stats.title": "Reading stats",
			"stats.description": "How much time you have spent reading, day by day.",
			"stats.loading": "Loading…",
			"stats.empty.title": "Nothing read yet",
			"stats.empty.body": "Open a book and read for a little while; your time will show up here.",
			"stats.period.today": "Today",
			"stats.period.week": "This week",
			"stats.period.month": "This month",
			"stats.period.year": "This year",
			"stats.duration.none": "Under a minute",
			"stats.duration.minutes": "{count} min",
			"stats.duration.hours": "{hours} h {minutes} min",
			"stats.duration.hoursExact": "{hours} h",
			"stats.heatmap.title": "Reading calendar",
			"stats.heatmap.less": "Less",
			"stats.heatmap.more": "More",
			"stats.day": "{day} · {duration}",
			"font.smaller": "Decrease font size",
			"font.larger": "Increase font size",
			"mode.scroll": "Scroll",
			"mode.paged": "Pages"
		};
		// src/client/locales/ja.ts
		const ja = {
			"view.reader": "Cool Reader",
			"library.title": "本棚",
			"library.description": "読書は携帯できる避難所である",
			"library.search": "検索…",
			"library.progress": "読書の進捗",
			"library.search.empty": "「{query}」に一致する本はありません。",
			"library.empty.title": "本棚が空です",
			"library.empty.body": "ファイルをドロップするか、取り込みボタンから本を追加してください。",
			"library.import": "取り込み",
			"library.importing": "取り込み中…",
			"library.count.one": "1 冊",
			"library.count.other": "{count} 冊",
			"library.continue": "続きを読む",
			"library.open": "開く",
			"library.remove": "本棚から削除",
			"library.remove.confirm": "「{title}」を本棚から削除しますか？読書位置とすべてのノートも削除されます。ディスク上の元ファイルは削除されません。",
			"library.remove.action": "削除",
			"library.cancel": "キャンセル",
			"library.more": "その他の操作",
			"library.edit": "編集",
			"edit.title": "本を編集",
			"edit.description": "表紙・タイトル・著者を設定します。本の内容は変更しません。",
			"edit.close": "閉じる",
			"edit.cancel": "キャンセル",
			"edit.save": "保存",
			"edit.saving": "保存中…",
			"edit.field.title": "タイトル",
			"edit.field.author": "著者",
			"edit.cover.choose": "表紙画像を選択",
			"edit.cover.upload": "アップロード",
			"edit.cover.replace": "置き換え",
			"edit.cover.remove": "削除",
			"edit.cover.failed": "テキストは保存されましたが、表紙は更新されませんでした：{error}",
			"edit.error.title": "タイトルは必須です。",
			"edit.error.titleLong": "タイトルは {max} 文字までです。",
			"edit.error.authorLong": "著者名は {max} 文字までです。",
			"edit.error.coverLarge": "表紙画像は {max} MB までです。",
			"library.unread": "未読",
			"library.finished": "読了",
			"library.drop": "ドロップして取り込み",
			"library.formats": "対応形式",
			"library.status.all": "すべて",
			"library.status.reading": "読書中",
			"library.status.unread": "未読",
			"library.status.finished": "読了",
			"library.filter.status": "読書状態で絞り込む",
			"library.empty.reading": "読書中の本はありません。",
			"library.empty.unread": "未読の本はありません。",
			"library.empty.finished": "まだ読了した本はありません。",
			"shelf.settings.open": "本棚の設定",
			"shelf.settings.title": "設定",
			"shelf.settings.description": "読書アシストのモデルを選び、書名の表示を調整し、本棚をバックアップ・復元します。",
			"shelf.settings.close": "閉じる",
			"shelf.hideTitles": "書名を隠す",
			"shelf.hideTitles.hint": "オンにすると、表紙の下に書名を表示しません。",
			"shelf.language": "希望する言語",
			"shelf.language.hint": "アシストが翻訳する先の言語。空欄なら DSH の表示言語に従います。",
			"shelf.language.placeholder": "例：日本語",
			"shelf.model": "AI 読書アシストのモデルを選択",
			"shelf.model.loading": "モデル一覧を読み込み中…",
			"shelf.model.unknown": "モデルが設定されていません",
			"shelf.model.search": "モデルを検索…",
			"shelf.model.searchEmpty": "一致するモデルがありません。",
			"shelf.model.empty": "利用できるモデルがまだありません。先にプロバイダーへサインインしてください。",
			"shelf.model.unavailable": "{route}（現在利用できません）",
			"shelf.model.effort": "推論レベル：{effort}",
			"shelf.model.effortLoading": "レベルを読み込み中…",
			"shelf.model.effortFailed": "レベルを読み込めませんでした。",
			"shelf.model.failed": "モデルを保存できませんでした：{error}",
			"shelf.backup": "バックアップと復元",
			"shelf.backup.hint": "読書位置・ノート・読書時間を含みます。復元しても既存の本は上書きされません。",
			"shelf.backup.export": "書き出す",
			"shelf.backup.exporting": "書き出し中…",
			"shelf.backup.import": "読み込む",
			"shelf.backup.importing": "読み込み中…",
			"shelf.backup.done": "書き出しに成功しました",
			"shelf.backup.failed": "バックアップを書き出せませんでした：{error}",
			"shelf.restore.done": "読み込みに成功しました",
			"shelf.restore.rejected": "{count} 冊は復元できませんでした",
			"shelf.restore.failed": "バックアップを読み込めませんでした：{error}",
			"import.added": "「{title}」を追加しました",
			"import.addedMany": "{count} 冊を追加しました",
			"import.duplicate": "「{name}」はすでに本棚にあります。",
			"import.duplicateMany": "このうち {count} 冊はすでに本棚にあります。",
			"import.moreFailed": "さらに {count} 件失敗しました。",
			"import.failed": "「{name}」を取り込めませんでした：{error}",
			"reader.back": "戻る",
			"reader.contents": "目次",
			"reader.toolbar": "読書操作",
			"reader.progress": "この章の進捗",
			"reader.previous": "前のページ",
			"reader.next": "次のページ",
			"reader.chapterOf": "{index} / {count} 章",
			"reader.loading": "読み込み中…",
			"reader.empty": "この章は空です。",
			"reader.by": "{author} 著",
			"reader.unknownAuthor": "著者不明",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "テキスト",
			"reader.error.chapter": "この章を読み込めませんでした。",
			"reader.error.book": "この本を開けませんでした。",
			"focus.label": "AI 読書アシスト",
			"focus.error": "AI 読書アシストはこの章を標示できませんでした：{error}",
			"focus.focusLabel": "集中マーク",
			"focus.focusHint": "じっくり読むべき箇所を破線で示します",
			"focus.translateLabel": "章の翻訳",
			"focus.translateHint": "この章を希望の言語に翻訳します",
			"focus.translateHintLanguage": "この章を「{language}」に翻訳します",
			"translate.view": "訳文の表示",
			"translate.mode.only": "訳文",
			"translate.mode.original": "原文",
			"translate.mode.both": "対照",
			"translate.error": "AI 読書アシストはこの章を翻訳できませんでした：{error}",
			"note.bar.label": "選択範囲の操作",
			"note.bar.underline": "下線",
			"note.bar.wavy": "波線",
			"note.bar.highlight": "マーカー",
			"note.compose.placeholder": "この箇所について…",
			"note.view.title": "ノート",
			"note.field.thought": "自分の考え",
			"note.field.nothing": "まだありません",
			"note.write": "考えを書く",
			"note.editThought": "考えを編集",
			"note.removeMark": "マークを削除",
			"note.close": "閉じる",
			"note.kind.underline": "下線",
			"note.kind.wavy": "波線",
			"note.kind.highlight": "マーカー",
			"note.save": "保存",
			"note.saving": "保存中…",
			"note.cancel": "キャンセル",
			"note.remove": "削除",
			"note.error.missed": "この章で {count} 件のノートを配置できませんでした。",
			"notes.title": "マイノート",
			"notes.description": "本の中でマークした箇所と、書き留めた考え。",
			"notes.open": "マイノート",
			"notes.back": "本棚に戻る",
			"notes.search": "ノートを検索…",
			"notes.filter.kind": "種類",
			"notes.kind.all": "すべて",
			"notes.book.all": "すべての本",
			"notes.empty.title": "ノートはまだありません",
			"notes.empty.body": "読書中に文章を選択すると、下線・波線・マーカーを付けられます。",
			"notes.empty.filtered": "条件に一致するノートはありません。",
			"notes.clear": "条件を解除",
			"notes.locate": "本文を表示",
			"notes.delete": "削除",
			"notes.deleted": "ノートを削除しました",
			"notes.loading": "読み込み中…",
			"notes.chapter": "第 {index} 章",
			"notes.bookRef": "『{title}』",
			"notes.more": "展開",
			"notes.less": "折りたたむ",
			"stats.open": "読書統計",
			"stats.back": "本棚に戻る",
			"stats.title": "読書統計",
			"stats.description": "毎日の読書時間を記録します。",
			"stats.loading": "読み込み中…",
			"stats.empty.title": "まだ記録がありません",
			"stats.empty.body": "本を開いてしばらく読むと、ここに読書時間が表示されます。",
			"stats.period.today": "今日",
			"stats.period.week": "今週",
			"stats.period.month": "今月",
			"stats.period.year": "今年",
			"stats.duration.none": "1 分未満",
			"stats.duration.minutes": "{count} 分",
			"stats.duration.hours": "{hours} 時間 {minutes} 分",
			"stats.duration.hoursExact": "{hours} 時間",
			"stats.heatmap.title": "読書カレンダー",
			"stats.heatmap.less": "少",
			"stats.heatmap.more": "多",
			"stats.day": "{day} · {duration}",
			"font.smaller": "文字を小さく",
			"font.larger": "文字を大きく",
			"mode.scroll": "スクロール",
			"mode.paged": "ページ"
		};
		// src/client/locales/es.ts
		const es = {
			"view.reader": "Cool Reader",
			"library.title": "Estantería",
			"library.description": "La lectura es un refugio que se lleva a todas partes",
			"library.search": "Buscar…",
			"library.progress": "Progreso de lectura",
			"library.search.empty": "Ningún libro coincide con «{query}».",
			"library.empty.title": "Tu estantería está vacía",
			"library.empty.body": "Arrastra un archivo o usa el botón de importar para añadir un libro.",
			"library.import": "Importar",
			"library.importing": "Importando…",
			"library.count.one": "1 libro",
			"library.count.other": "{count} libros",
			"library.continue": "Seguir leyendo",
			"library.open": "Abrir",
			"library.remove": "Quitar de la estantería",
			"library.remove.confirm": "¿Quitar «{title}» de la estantería? También se eliminan su posición de lectura y todas sus notas. El archivo original del disco no se borra.",
			"library.remove.action": "Quitar",
			"library.cancel": "Cancelar",
			"library.more": "Más acciones",
			"library.edit": "Editar",
			"edit.title": "Editar libro",
			"edit.description": "Cambia la portada, el título o el autor. El libro en sí no se modifica.",
			"edit.close": "Cerrar",
			"edit.cancel": "Cancelar",
			"edit.save": "Guardar",
			"edit.saving": "Guardando…",
			"edit.field.title": "Título",
			"edit.field.author": "Autor",
			"edit.cover.choose": "Elegir una imagen de portada",
			"edit.cover.upload": "Subir",
			"edit.cover.replace": "Reemplazar",
			"edit.cover.remove": "Quitar",
			"edit.cover.failed": "El texto se guardó, pero la portada no: {error}",
			"edit.error.title": "Un libro necesita un título.",
			"edit.error.titleLong": "El título puede tener como máximo {max} caracteres.",
			"edit.error.authorLong": "El autor puede tener como máximo {max} caracteres.",
			"edit.error.coverLarge": "La imagen de portada puede ocupar como máximo {max} MB.",
			"library.unread": "Sin empezar",
			"library.finished": "Terminado",
			"library.drop": "Suelta para importar",
			"library.formats": "Compatibles",
			"library.status.all": "Todos",
			"library.status.reading": "Leyendo",
			"library.status.unread": "Sin empezar",
			"library.status.finished": "Terminados",
			"library.filter.status": "Filtrar por estado de lectura",
			"library.empty.reading": "No hay ningún libro en lectura.",
			"library.empty.unread": "No hay libros sin empezar.",
			"library.empty.finished": "Todavía no has terminado ningún libro.",
			"shelf.settings.open": "Ajustes de la estantería",
			"shelf.settings.title": "Ajustes",
			"shelf.settings.description": "Elige el modelo de lectura, ajusta cómo se muestran los títulos y guarda o recupera la estantería.",
			"shelf.settings.close": "Cerrar",
			"shelf.hideTitles": "Ocultar los títulos",
			"shelf.hideTitles.hint": "Al activarlo, no se dibuja ningún título bajo la portada.",
			"shelf.language": "Idioma preferido",
			"shelf.language.hint": "Idioma al que traduce el compañero. Vacío sigue el de la interfaz de DSH.",
			"shelf.language.placeholder": "p. ej. español",
			"shelf.model": "Elegir el modelo del compañero de IA",
			"shelf.model.loading": "Leyendo la lista de modelos…",
			"shelf.model.unknown": "No hay ningún modelo configurado",
			"shelf.model.search": "Buscar modelos…",
			"shelf.model.searchEmpty": "Ningún modelo coincide con la búsqueda.",
			"shelf.model.empty": "Todavía no hay modelos disponibles. Inicia sesión en un proveedor primero.",
			"shelf.model.unavailable": "{route} (no disponible ahora)",
			"shelf.model.effort": "Nivel de razonamiento: {effort}",
			"shelf.model.effortLoading": "Leyendo los niveles…",
			"shelf.model.effortFailed": "No se pudieron leer los niveles.",
			"shelf.model.failed": "No se pudo guardar el modelo: {error}",
			"shelf.backup": "Copia de seguridad",
			"shelf.backup.hint": "Posición, notas y tiempo de lectura. Restaurar no sobrescribe un libro existente.",
			"shelf.backup.export": "Exportar",
			"shelf.backup.exporting": "Exportando…",
			"shelf.backup.import": "Importar",
			"shelf.backup.importing": "Importando…",
			"shelf.backup.done": "Copia exportada.",
			"shelf.backup.failed": "No se pudo exportar la copia: {error}",
			"shelf.restore.done": "Copia importada.",
			"shelf.restore.rejected": "No se pudieron restaurar {count}",
			"shelf.restore.failed": "No se pudo importar la copia: {error}",
			"import.added": "Se añadió «{title}»",
			"import.addedMany": "Se añadieron {count} libros",
			"import.duplicate": "«{name}» ya está en la estantería.",
			"import.duplicateMany": "{count} de estos libros ya están en la estantería.",
			"import.moreFailed": "Y {count} más fallaron.",
			"import.failed": "No se pudo importar «{name}»: {error}",
			"reader.back": "Atrás",
			"reader.contents": "Índice",
			"reader.toolbar": "Controles de lectura",
			"reader.progress": "Progreso de este capítulo",
			"reader.previous": "Página anterior",
			"reader.next": "Página siguiente",
			"reader.chapterOf": "{index} de {count}",
			"reader.loading": "Cargando…",
			"reader.empty": "Este capítulo está vacío.",
			"reader.by": "de {author}",
			"reader.unknownAuthor": "Autor desconocido",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "Texto",
			"reader.error.chapter": "No se pudo leer este capítulo.",
			"reader.error.book": "No se pudo abrir este libro.",
			"focus.label": "Compañero de lectura con IA",
			"focus.error": "El compañero de IA no pudo marcar este capítulo: {error}",
			"focus.focusLabel": "Marcas de concentración",
			"focus.focusHint": "Señala con una línea discontinua los pasajes que merecen una lectura atenta",
			"focus.translateLabel": "Traducción del capítulo",
			"focus.translateHint": "Traduce el capítulo a tu idioma preferido",
			"focus.translateHintLanguage": "Traduce el capítulo a {language}",
			"translate.view": "Vista de la traducción",
			"translate.mode.only": "Traducción",
			"translate.mode.original": "Original",
			"translate.mode.both": "Ambos",
			"translate.error": "El compañero de IA no pudo traducir este capítulo: {error}",
			"note.bar.label": "Acciones de selección",
			"note.bar.underline": "Subrayado",
			"note.bar.wavy": "Línea ondulada",
			"note.bar.highlight": "Resaltado",
			"note.compose.placeholder": "¿Qué te sugiere esto?",
			"note.view.title": "Nota",
			"note.field.thought": "Mi reflexión",
			"note.field.nothing": "Nada todavía",
			"note.write": "Escribir una reflexión",
			"note.editThought": "Editar la reflexión",
			"note.removeMark": "Quitar la marca",
			"note.close": "Cerrar",
			"note.kind.underline": "Subrayado",
			"note.kind.wavy": "Línea ondulada",
			"note.kind.highlight": "Resaltado",
			"note.save": "Guardar",
			"note.saving": "Guardando…",
			"note.cancel": "Cancelar",
			"note.remove": "Eliminar",
			"note.error.missed": "{count} nota(s) no se pudieron situar en este capítulo.",
			"notes.title": "Mis notas",
			"notes.description": "Cada pasaje que has marcado o comentado en tus libros.",
			"notes.open": "Mis notas",
			"notes.back": "Volver a la estantería",
			"notes.search": "Buscar notas…",
			"notes.filter.kind": "Tipo",
			"notes.kind.all": "Todo",
			"notes.book.all": "Todos los libros",
			"notes.empty.title": "Aún no hay notas",
			"notes.empty.body": "Selecciona un pasaje mientras lees para subrayarlo, marcarlo o escribir una reflexión.",
			"notes.empty.filtered": "Ninguna nota coincide con este filtro.",
			"notes.clear": "Borrar filtros",
			"notes.locate": "Ver en el libro",
			"notes.delete": "Eliminar",
			"notes.deleted": "Nota eliminada",
			"notes.loading": "Cargando…",
			"notes.chapter": "Capítulo {index}",
			"notes.bookRef": "«{title}»",
			"notes.more": "Expandir",
			"notes.less": "Contraer",
			"stats.open": "Estadísticas",
			"stats.back": "Volver a la estantería",
			"stats.title": "Estadísticas de lectura",
			"stats.description": "Cuánto tiempo has dedicado a leer, día a día.",
			"stats.loading": "Cargando…",
			"stats.empty.title": "Aún no has leído nada",
			"stats.empty.body": "Abre un libro y lee un rato; tu tiempo aparecerá aquí.",
			"stats.period.today": "Hoy",
			"stats.period.week": "Esta semana",
			"stats.period.month": "Este mes",
			"stats.period.year": "Este año",
			"stats.duration.none": "Menos de un minuto",
			"stats.duration.minutes": "{count} min",
			"stats.duration.hours": "{hours} h {minutes} min",
			"stats.duration.hoursExact": "{hours} h",
			"stats.heatmap.title": "Calendario de lectura",
			"stats.heatmap.less": "Menos",
			"stats.heatmap.more": "Más",
			"stats.day": "{day} · {duration}",
			"font.smaller": "Reducir el tamaño del texto",
			"font.larger": "Aumentar el tamaño del texto",
			"mode.scroll": "Desplazar",
			"mode.paged": "Páginas"
		};
		// src/client/locales/fr.ts
		const fr = {
			"view.reader": "Cool Reader",
			"library.title": "Bibliothèque",
			"library.description": "La lecture est un refuge que l’on emporte partout",
			"library.search": "Rechercher…",
			"library.progress": "Progression de lecture",
			"library.search.empty": "Aucun livre ne correspond à « {query} ».",
			"library.empty.title": "Votre bibliothèque est vide",
			"library.empty.body": "Déposez un fichier ou utilisez le bouton d’importation pour ajouter un livre.",
			"library.import": "Importer",
			"library.importing": "Importation…",
			"library.count.one": "1 livre",
			"library.count.other": "{count} livres",
			"library.continue": "Continuer la lecture",
			"library.open": "Ouvrir",
			"library.remove": "Retirer de la bibliothèque",
			"library.remove.confirm": "Retirer « {title} » de la bibliothèque ? Sa position de lecture et toutes ses notes seront aussi supprimées. Le fichier source sur le disque n’est pas supprimé.",
			"library.remove.action": "Retirer",
			"library.cancel": "Annuler",
			"library.more": "Plus d’actions",
			"library.edit": "Modifier",
			"edit.title": "Modifier le livre",
			"edit.description": "Changez la couverture, le titre ou l’auteur. Le livre lui-même n’est pas modifié.",
			"edit.close": "Fermer",
			"edit.cancel": "Annuler",
			"edit.save": "Enregistrer",
			"edit.saving": "Enregistrement…",
			"edit.field.title": "Titre",
			"edit.field.author": "Auteur",
			"edit.cover.choose": "Choisir une image de couverture",
			"edit.cover.upload": "Téléverser",
			"edit.cover.replace": "Remplacer",
			"edit.cover.remove": "Retirer",
			"edit.cover.failed": "Le texte a été enregistré, mais pas la couverture : {error}",
			"edit.error.title": "Un livre doit avoir un titre.",
			"edit.error.titleLong": "Le titre peut contenir au maximum {max} caractères.",
			"edit.error.authorLong": "L’auteur peut contenir au maximum {max} caractères.",
			"edit.error.coverLarge": "L’image de couverture peut peser au maximum {max} Mo.",
			"library.unread": "Non commencé",
			"library.finished": "Terminé",
			"library.drop": "Déposez pour importer",
			"library.formats": "Formats pris en charge",
			"library.status.all": "Tous",
			"library.status.reading": "En cours",
			"library.status.unread": "Non commencés",
			"library.status.finished": "Terminés",
			"library.filter.status": "Filtrer par état de lecture",
			"library.empty.reading": "Aucun livre en cours de lecture.",
			"library.empty.unread": "Aucun livre non commencé.",
			"library.empty.finished": "Aucun livre terminé pour le moment.",
			"shelf.settings.open": "Réglages de l’étagère",
			"shelf.settings.title": "Réglages",
			"shelf.settings.description": "Choisissez le modèle de lecture, réglez l’affichage des titres et sauvegardez ou restaurez l’étagère.",
			"shelf.settings.close": "Fermer",
			"shelf.hideTitles": "Masquer les titres",
			"shelf.hideTitles.hint": "Activé, aucun titre n’est dessiné sous la couverture.",
			"shelf.language": "Langue préférée",
			"shelf.language.hint": "Langue cible du compagnon. Vide suit celle de l’interface DSH.",
			"shelf.language.placeholder": "ex. français",
			"shelf.model": "Choisir le modèle du compagnon IA",
			"shelf.model.loading": "Lecture de la liste des modèles…",
			"shelf.model.unknown": "Aucun modèle configuré",
			"shelf.model.search": "Rechercher un modèle…",
			"shelf.model.searchEmpty": "Aucun modèle ne correspond à la recherche.",
			"shelf.model.empty": "Aucun modèle n’est encore disponible. Connectez-vous d’abord à un fournisseur.",
			"shelf.model.unavailable": "{route} (indisponible pour le moment)",
			"shelf.model.effort": "Niveau de raisonnement : {effort}",
			"shelf.model.effortLoading": "Lecture des niveaux…",
			"shelf.model.effortFailed": "Les niveaux n’ont pas pu être lus.",
			"shelf.model.failed": "Le modèle n’a pas pu être enregistré : {error}",
			"shelf.backup": "Sauvegarde et restauration",
			"shelf.backup.hint": "Position, notes et temps de lecture. La restauration n’écrase aucun livre existant.",
			"shelf.backup.export": "Exporter",
			"shelf.backup.exporting": "Exportation…",
			"shelf.backup.import": "Importer",
			"shelf.backup.importing": "Importation…",
			"shelf.backup.done": "Sauvegarde exportée.",
			"shelf.backup.failed": "La sauvegarde n’a pas pu être exportée : {error}",
			"shelf.restore.done": "Sauvegarde importée.",
			"shelf.restore.rejected": "{count} n’ont pas pu être restaurés",
			"shelf.restore.failed": "La sauvegarde n’a pas pu être importée : {error}",
			"import.added": "« {title} » a été ajouté",
			"import.addedMany": "{count} livres ont été ajoutés",
			"import.duplicate": "« {name} » est déjà dans la bibliothèque.",
			"import.duplicateMany": "{count} de ces livres sont déjà dans la bibliothèque.",
			"import.moreFailed": "Et {count} autres ont échoué.",
			"import.failed": "Impossible d’importer « {name} » : {error}",
			"reader.back": "Retour",
			"reader.contents": "Sommaire",
			"reader.toolbar": "Commandes de lecture",
			"reader.progress": "Progression dans ce chapitre",
			"reader.previous": "Page précédente",
			"reader.next": "Page suivante",
			"reader.chapterOf": "{index} sur {count}",
			"reader.loading": "Chargement…",
			"reader.empty": "Ce chapitre est vide.",
			"reader.by": "de {author}",
			"reader.unknownAuthor": "Auteur inconnu",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "Texte",
			"reader.error.chapter": "Ce chapitre n’a pas pu être lu.",
			"reader.error.book": "Ce livre n’a pas pu être ouvert.",
			"focus.label": "Compagnon de lecture IA",
			"focus.error": "Le compagnon IA n’a pas pu marquer ce chapitre : {error}",
			"focus.focusLabel": "Marques de concentration",
			"focus.focusHint": "Signaler en pointillés les passages à lire avec attention",
			"focus.translateLabel": "Traduction du chapitre",
			"focus.translateHint": "Traduire le chapitre dans votre langue préférée",
			"focus.translateHintLanguage": "Traduire le chapitre en {language}",
			"translate.view": "Affichage de la traduction",
			"translate.mode.only": "Traduction",
			"translate.mode.original": "Original",
			"translate.mode.both": "Les deux",
			"translate.error": "Le compagnon IA n’a pas pu traduire ce chapitre : {error}",
			"note.bar.label": "Actions sur la sélection",
			"note.bar.underline": "Souligné",
			"note.bar.wavy": "Ligne ondulée",
			"note.bar.highlight": "Surlignage",
			"note.compose.placeholder": "Qu’en pensez-vous ?",
			"note.view.title": "Note",
			"note.field.thought": "Ma réflexion",
			"note.field.nothing": "Rien pour l’instant",
			"note.write": "Écrire une réflexion",
			"note.editThought": "Modifier la réflexion",
			"note.removeMark": "Retirer la marque",
			"note.close": "Fermer",
			"note.kind.underline": "Souligné",
			"note.kind.wavy": "Ligne ondulée",
			"note.kind.highlight": "Surlignage",
			"note.save": "Enregistrer",
			"note.saving": "Enregistrement…",
			"note.cancel": "Annuler",
			"note.remove": "Supprimer",
			"note.error.missed": "{count} note(s) n’ont pas pu être placées dans ce chapitre.",
			"notes.title": "Mes notes",
			"notes.description": "Chaque passage que vous avez marqué ou commenté dans vos livres.",
			"notes.open": "Mes notes",
			"notes.back": "Retour à la bibliothèque",
			"notes.search": "Rechercher des notes…",
			"notes.filter.kind": "Type",
			"notes.kind.all": "Tout",
			"notes.book.all": "Tous les livres",
			"notes.empty.title": "Pas encore de notes",
			"notes.empty.body": "Sélectionnez un passage pendant la lecture pour le souligner, le marquer ou écrire une réflexion.",
			"notes.empty.filtered": "Aucune note ne correspond à ce filtre.",
			"notes.clear": "Effacer les filtres",
			"notes.locate": "Voir dans le livre",
			"notes.delete": "Supprimer",
			"notes.deleted": "Note supprimée",
			"notes.loading": "Chargement…",
			"notes.chapter": "Chapitre {index}",
			"notes.bookRef": "« {title} »",
			"notes.more": "Développer",
			"notes.less": "Réduire",
			"stats.open": "Statistiques",
			"stats.back": "Retour à l’étagère",
			"stats.title": "Statistiques de lecture",
			"stats.description": "Le temps que vous avez consacré à lire, jour après jour.",
			"stats.loading": "Chargement…",
			"stats.empty.title": "Aucune lecture pour l’instant",
			"stats.empty.body": "Ouvrez un livre et lisez un moment ; votre temps apparaîtra ici.",
			"stats.period.today": "Aujourd’hui",
			"stats.period.week": "Cette semaine",
			"stats.period.month": "Ce mois-ci",
			"stats.period.year": "Cette année",
			"stats.duration.none": "Moins d’une minute",
			"stats.duration.minutes": "{count} min",
			"stats.duration.hours": "{hours} h {minutes} min",
			"stats.duration.hoursExact": "{hours} h",
			"stats.heatmap.title": "Calendrier de lecture",
			"stats.heatmap.less": "Moins",
			"stats.heatmap.more": "Plus",
			"stats.day": "{day} · {duration}",
			"font.smaller": "Réduire la taille du texte",
			"font.larger": "Augmenter la taille du texte",
			"mode.scroll": "Défilement",
			"mode.paged": "Pages"
		};
		// src/client/locales/de.ts
		const de = {
			"view.reader": "Cool Reader",
			"library.title": "Bücherregal",
			"library.description": "Lesen ist ein Zufluchtsort, den man überallhin mitnimmt",
			"library.search": "Suchen…",
			"library.progress": "Lesefortschritt",
			"library.search.empty": "Kein Buch entspricht „{query}“.",
			"library.empty.title": "Dein Regal ist leer",
			"library.empty.body": "Zieh eine Datei hinein oder nutze die Schaltfläche „Importieren“, um ein Buch hinzuzufügen.",
			"library.import": "Importieren",
			"library.importing": "Wird importiert…",
			"library.count.one": "1 Buch",
			"library.count.other": "{count} Bücher",
			"library.continue": "Weiterlesen",
			"library.open": "Öffnen",
			"library.remove": "Aus dem Regal entfernen",
			"library.remove.confirm": "„{title}“ aus dem Regal entfernen? Die Leseposition und alle Notizen dazu werden ebenfalls gelöscht. Die Quelldatei auf der Festplatte bleibt erhalten.",
			"library.remove.action": "Entfernen",
			"library.cancel": "Abbrechen",
			"library.more": "Weitere Aktionen",
			"library.edit": "Bearbeiten",
			"edit.title": "Buch bearbeiten",
			"edit.description": "Ändere Cover, Titel oder Autor. Das Buch selbst bleibt unverändert.",
			"edit.close": "Schließen",
			"edit.cancel": "Abbrechen",
			"edit.save": "Speichern",
			"edit.saving": "Wird gespeichert…",
			"edit.field.title": "Titel",
			"edit.field.author": "Autor",
			"edit.cover.choose": "Ein Coverbild auswählen",
			"edit.cover.upload": "Hochladen",
			"edit.cover.replace": "Ersetzen",
			"edit.cover.remove": "Entfernen",
			"edit.cover.failed": "Der Text wurde gespeichert, das Cover aber nicht: {error}",
			"edit.error.title": "Ein Buch braucht einen Titel.",
			"edit.error.titleLong": "Ein Titel darf höchstens {max} Zeichen lang sein.",
			"edit.error.authorLong": "Ein Autor darf höchstens {max} Zeichen lang sein.",
			"edit.error.coverLarge": "Ein Coverbild darf höchstens {max} MB groß sein.",
			"library.unread": "Nicht begonnen",
			"library.finished": "Gelesen",
			"library.drop": "Zum Importieren loslassen",
			"library.formats": "Unterstützt",
			"library.status.all": "Alle",
			"library.status.reading": "Am Lesen",
			"library.status.unread": "Ungelesen",
			"library.status.finished": "Fertig",
			"library.filter.status": "Nach Lesestatus filtern",
			"library.empty.reading": "Gerade wird kein Buch gelesen.",
			"library.empty.unread": "Keine ungelesenen Bücher.",
			"library.empty.finished": "Noch kein Buch fertig gelesen.",
			"shelf.settings.open": "Regal-Einstellungen",
			"shelf.settings.title": "Einstellungen",
			"shelf.settings.description": "Wähle das Lesemodell, stelle die Anzeige der Titel ein und sichere das Regal oder stelle es wieder her.",
			"shelf.settings.close": "Schließen",
			"shelf.hideTitles": "Buchtitel ausblenden",
			"shelf.hideTitles.hint": "Eingeschaltet steht unter dem Cover kein Titel.",
			"shelf.language": "Bevorzugte Sprache",
			"shelf.language.hint": "Zielsprache des Begleiters. Leer folgt der DSH-Oberflächensprache.",
			"shelf.language.placeholder": "z. B. Deutsch",
			"shelf.model": "KI-Lesegefährten-Modell wählen",
			"shelf.model.loading": "Modellliste wird gelesen…",
			"shelf.model.unknown": "Kein Modell konfiguriert",
			"shelf.model.search": "Modelle suchen…",
			"shelf.model.searchEmpty": "Kein Modell passt zur Suche.",
			"shelf.model.empty": "Noch kein Modell verfügbar. Bitte zuerst bei einem Anbieter anmelden.",
			"shelf.model.unavailable": "{route} (derzeit nicht verfügbar)",
			"shelf.model.effort": "Denkaufwand: {effort}",
			"shelf.model.effortLoading": "Stufen werden gelesen…",
			"shelf.model.effortFailed": "Die Stufen konnten nicht gelesen werden.",
			"shelf.model.failed": "Das Modell konnte nicht gespeichert werden: {error}",
			"shelf.backup": "Sicherung und Wiederherstellung",
			"shelf.backup.hint": "Leseposition, Notizen und Lesezeit. Wiederherstellen überschreibt kein vorhandenes Buch.",
			"shelf.backup.export": "Exportieren",
			"shelf.backup.exporting": "Wird exportiert…",
			"shelf.backup.import": "Importieren",
			"shelf.backup.importing": "Wird importiert…",
			"shelf.backup.done": "Sicherung exportiert.",
			"shelf.backup.failed": "Die Sicherung konnte nicht exportiert werden: {error}",
			"shelf.restore.done": "Sicherung importiert.",
			"shelf.restore.rejected": "{count} konnten nicht wiederhergestellt werden",
			"shelf.restore.failed": "Die Sicherung konnte nicht importiert werden: {error}",
			"import.added": "„{title}“ hinzugefügt",
			"import.addedMany": "{count} Bücher hinzugefügt",
			"import.duplicate": "„{name}“ ist bereits im Regal.",
			"import.duplicateMany": "{count} dieser Bücher sind bereits im Regal.",
			"import.moreFailed": "Und {count} weitere sind fehlgeschlagen.",
			"import.failed": "„{name}“ konnte nicht importiert werden: {error}",
			"reader.back": "Zurück",
			"reader.contents": "Inhalt",
			"reader.toolbar": "Lesesteuerung",
			"reader.progress": "Fortschritt in diesem Kapitel",
			"reader.previous": "Vorherige Seite",
			"reader.next": "Nächste Seite",
			"reader.chapterOf": "{index} von {count}",
			"reader.loading": "Wird geladen…",
			"reader.empty": "Dieses Kapitel ist leer.",
			"reader.by": "von {author}",
			"reader.unknownAuthor": "Unbekannter Autor",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "Text",
			"reader.error.chapter": "Dieses Kapitel konnte nicht gelesen werden.",
			"reader.error.book": "Dieses Buch konnte nicht geöffnet werden.",
			"focus.label": "KI-Lesebegleiter",
			"focus.error": "Der KI-Begleiter konnte dieses Kapitel nicht markieren: {error}",
			"focus.focusLabel": "Fokusmarkierungen",
			"focus.focusHint": "Passagen, die Aufmerksamkeit verdienen, gestrichelt markieren",
			"focus.translateLabel": "Kapitelübersetzung",
			"focus.translateHint": "Das Kapitel in Ihre bevorzugte Sprache übersetzen",
			"focus.translateHintLanguage": "Das Kapitel nach {language} übersetzen",
			"translate.view": "Übersetzungsansicht",
			"translate.mode.only": "Übersetzung",
			"translate.mode.original": "Original",
			"translate.mode.both": "Beides",
			"translate.error": "Der KI-Begleiter konnte dieses Kapitel nicht übersetzen: {error}",
			"note.bar.label": "Aktionen für die Auswahl",
			"note.bar.underline": "Unterstreichen",
			"note.bar.wavy": "Wellenlinie",
			"note.bar.highlight": "Markieren",
			"note.compose.placeholder": "Was hältst du davon?",
			"note.view.title": "Notiz",
			"note.field.thought": "Mein Gedanke",
			"note.field.nothing": "Noch nichts",
			"note.write": "Einen Gedanken schreiben",
			"note.editThought": "Gedanken bearbeiten",
			"note.removeMark": "Markierung entfernen",
			"note.close": "Schließen",
			"note.kind.underline": "Unterstrichen",
			"note.kind.wavy": "Wellenlinie",
			"note.kind.highlight": "Markiert",
			"note.save": "Speichern",
			"note.saving": "Wird gespeichert…",
			"note.cancel": "Abbrechen",
			"note.remove": "Löschen",
			"note.error.missed": "{count} Notiz(en) konnten in diesem Kapitel nicht platziert werden.",
			"notes.title": "Meine Notizen",
			"notes.description": "Jede Stelle, die du in deinen Büchern markiert oder kommentiert hast.",
			"notes.open": "Meine Notizen",
			"notes.back": "Zurück zum Regal",
			"notes.search": "Notizen durchsuchen…",
			"notes.filter.kind": "Art",
			"notes.kind.all": "Alle",
			"notes.book.all": "Alle Bücher",
			"notes.empty.title": "Noch keine Notizen",
			"notes.empty.body": "Wähle beim Lesen eine Stelle aus, um sie zu unterstreichen, zu markieren oder einen Gedanken zu schreiben.",
			"notes.empty.filtered": "Keine Notiz entspricht diesem Filter.",
			"notes.clear": "Filter zurücksetzen",
			"notes.locate": "Im Buch zeigen",
			"notes.delete": "Löschen",
			"notes.deleted": "Notiz gelöscht",
			"notes.loading": "Wird geladen…",
			"notes.chapter": "Kapitel {index}",
			"notes.bookRef": "„{title}“",
			"notes.more": "Ausklappen",
			"notes.less": "Einklappen",
			"stats.open": "Lese-Statistik",
			"stats.back": "Zurück zum Regal",
			"stats.title": "Lese-Statistik",
			"stats.description": "Wie viel Zeit du mit Lesen verbracht hast, Tag für Tag.",
			"stats.loading": "Wird geladen…",
			"stats.empty.title": "Noch nichts gelesen",
			"stats.empty.body": "Öffne ein Buch und lies ein wenig; deine Zeit erscheint dann hier.",
			"stats.period.today": "Heute",
			"stats.period.week": "Diese Woche",
			"stats.period.month": "Dieser Monat",
			"stats.period.year": "Dieses Jahr",
			"stats.duration.none": "Unter einer Minute",
			"stats.duration.minutes": "{count} Min.",
			"stats.duration.hours": "{hours} Std. {minutes} Min.",
			"stats.duration.hoursExact": "{hours} Std.",
			"stats.heatmap.title": "Lesekalender",
			"stats.heatmap.less": "Weniger",
			"stats.heatmap.more": "Mehr",
			"stats.day": "{day} · {duration}",
			"font.smaller": "Schrift verkleinern",
			"font.larger": "Schrift vergrößern",
			"mode.scroll": "Scrollen",
			"mode.paged": "Seiten"
		};
		// src/client/locales/ru.ts
		const ru = {
			"view.reader": "Cool Reader",
			"library.title": "Полка",
			"library.description": "Чтение — это убежище, которое всегда с собой",
			"library.search": "Поиск…",
			"library.progress": "Прогресс чтения",
			"library.search.empty": "Нет книг, подходящих под «{query}».",
			"library.empty.title": "Полка пуста",
			"library.empty.body": "Перетащите файл или нажмите «Импорт», чтобы добавить книгу.",
			"library.import": "Импорт",
			"library.importing": "Импорт…",
			"library.count.one": "1 книга",
			"library.count.other": "{count} книг",
			"library.continue": "Продолжить чтение",
			"library.open": "Открыть",
			"library.remove": "Убрать с полки",
			"library.remove.confirm": "Убрать «{title}» с полки? Позиция чтения и все заметки к книге тоже будут удалены. Исходный файл на диске останется.",
			"library.remove.action": "Убрать",
			"library.cancel": "Отмена",
			"library.more": "Другие действия",
			"library.edit": "Изменить",
			"edit.title": "Изменить книгу",
			"edit.description": "Измените обложку, название или автора. Сама книга не затрагивается.",
			"edit.close": "Закрыть",
			"edit.cancel": "Отмена",
			"edit.save": "Сохранить",
			"edit.saving": "Сохранение…",
			"edit.field.title": "Название",
			"edit.field.author": "Автор",
			"edit.cover.choose": "Выбрать изображение обложки",
			"edit.cover.upload": "Загрузить",
			"edit.cover.replace": "Заменить",
			"edit.cover.remove": "Убрать",
			"edit.cover.failed": "Текст сохранён, но обложка — нет: {error}",
			"edit.error.title": "У книги должно быть название.",
			"edit.error.titleLong": "Название может содержать не более {max} символов.",
			"edit.error.authorLong": "Имя автора может содержать не более {max} символов.",
			"edit.error.coverLarge": "Обложка может занимать не более {max} МБ.",
			"library.unread": "Не начата",
			"library.finished": "Прочитана",
			"library.drop": "Отпустите, чтобы импортировать",
			"library.formats": "Поддерживается",
			"library.status.all": "Все",
			"library.status.reading": "Читаю",
			"library.status.unread": "Не начаты",
			"library.status.finished": "Прочитаны",
			"library.filter.status": "Фильтр по состоянию чтения",
			"library.empty.reading": "Сейчас ничего не читается.",
			"library.empty.unread": "Нет непрочитанных книг.",
			"library.empty.finished": "Пока нет прочитанных книг.",
			"shelf.settings.open": "Настройки полки",
			"shelf.settings.title": "Настройки",
			"shelf.settings.description": "Выберите модель для чтения, настройте показ названий и сохраните или восстановите полку.",
			"shelf.settings.close": "Закрыть",
			"shelf.hideTitles": "Скрыть названия книг",
			"shelf.hideTitles.hint": "Если включено, под обложкой название не показывается.",
			"shelf.language": "Предпочитаемый язык",
			"shelf.language.hint": "Язык, на который переводит сопровождение. Пусто — язык интерфейса DSH.",
			"shelf.language.placeholder": "напр. русский",
			"shelf.model": "Выбрать модель ИИ-спутника",
			"shelf.model.loading": "Чтение списка моделей…",
			"shelf.model.unknown": "Модель не настроена",
			"shelf.model.search": "Поиск моделей…",
			"shelf.model.searchEmpty": "Ни одна модель не соответствует запросу.",
			"shelf.model.empty": "Доступных моделей пока нет. Сначала войдите у провайдера.",
			"shelf.model.unavailable": "{route} (сейчас недоступна)",
			"shelf.model.effort": "Уровень рассуждений: {effort}",
			"shelf.model.effortLoading": "Чтение уровней…",
			"shelf.model.effortFailed": "Не удалось прочитать уровни.",
			"shelf.model.failed": "Не удалось сохранить модель: {error}",
			"shelf.backup": "Резервная копия и восстановление",
			"shelf.backup.hint": "Позиция чтения, заметки и время чтения. Восстановление не перезаписывает имеющиеся книги.",
			"shelf.backup.export": "Экспорт",
			"shelf.backup.exporting": "Экспорт…",
			"shelf.backup.import": "Импорт",
			"shelf.backup.importing": "Импорт…",
			"shelf.backup.done": "Копия экспортирована.",
			"shelf.backup.failed": "Не удалось экспортировать копию: {error}",
			"shelf.restore.done": "Копия импортирована.",
			"shelf.restore.rejected": "Не удалось восстановить: {count}",
			"shelf.restore.failed": "Не удалось импортировать копию: {error}",
			"import.added": "Добавлена «{title}»",
			"import.addedMany": "Добавлено книг: {count}",
			"import.duplicate": "«{name}» уже на полке.",
			"import.duplicateMany": "Из них уже на полке: {count}.",
			"import.moreFailed": "И ещё {count} с ошибкой.",
			"import.failed": "Не удалось импортировать «{name}»: {error}",
			"reader.back": "Назад",
			"reader.contents": "Содержание",
			"reader.toolbar": "Управление чтением",
			"reader.progress": "Прогресс в этой главе",
			"reader.previous": "Предыдущая страница",
			"reader.next": "Следующая страница",
			"reader.chapterOf": "{index} из {count}",
			"reader.loading": "Загрузка…",
			"reader.empty": "Эта глава пуста.",
			"reader.by": "автор: {author}",
			"reader.unknownAuthor": "Автор неизвестен",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "Текст",
			"reader.error.chapter": "Не удалось прочитать эту главу.",
			"reader.error.book": "Не удалось открыть эту книгу.",
			"focus.label": "ИИ-сопровождение чтения",
			"focus.error": "ИИ-сопровождение не смогло отметить эту главу: {error}",
			"focus.focusLabel": "Метки фокуса",
			"focus.focusHint": "Отмечать пунктиром фрагменты, требующие внимательного чтения",
			"focus.translateLabel": "Перевод главы",
			"focus.translateHint": "Перевести главу на предпочитаемый язык",
			"focus.translateHintLanguage": "Перевести главу на язык: {language}",
			"translate.view": "Вид перевода",
			"translate.mode.only": "Перевод",
			"translate.mode.original": "Оригинал",
			"translate.mode.both": "Оба",
			"translate.error": "ИИ-сопровождение не смогло перевести эту главу: {error}",
			"note.bar.label": "Действия с выделением",
			"note.bar.underline": "Подчёркивание",
			"note.bar.wavy": "Волнистая линия",
			"note.bar.highlight": "Маркер",
			"note.compose.placeholder": "Что вы об этом думаете?",
			"note.view.title": "Заметка",
			"note.field.thought": "Моя мысль",
			"note.field.nothing": "Пока ничего",
			"note.write": "Написать мысль",
			"note.editThought": "Изменить мысль",
			"note.removeMark": "Убрать пометку",
			"note.close": "Закрыть",
			"note.kind.underline": "Подчёркивание",
			"note.kind.wavy": "Волнистая линия",
			"note.kind.highlight": "Маркер",
			"note.save": "Сохранить",
			"note.saving": "Сохранение…",
			"note.cancel": "Отмена",
			"note.remove": "Удалить",
			"note.error.missed": "Не удалось разместить заметок в этой главе: {count}.",
			"notes.title": "Мои заметки",
			"notes.description": "Все места, которые вы отметили или прокомментировали в книгах.",
			"notes.open": "Мои заметки",
			"notes.back": "Назад к полке",
			"notes.search": "Поиск заметок…",
			"notes.filter.kind": "Тип",
			"notes.kind.all": "Все",
			"notes.book.all": "Все книги",
			"notes.empty.title": "Заметок пока нет",
			"notes.empty.body": "Выделите фрагмент во время чтения, чтобы подчеркнуть его, пометить маркером или написать мысль.",
			"notes.empty.filtered": "Ни одна заметка не подходит под этот фильтр.",
			"notes.clear": "Сбросить фильтры",
			"notes.locate": "Показать в книге",
			"notes.delete": "Удалить",
			"notes.deleted": "Заметка удалена",
			"notes.loading": "Загрузка…",
			"notes.chapter": "Глава {index}",
			"notes.bookRef": "«{title}»",
			"notes.more": "Развернуть",
			"notes.less": "Свернуть",
			"stats.open": "Статистика",
			"stats.back": "Назад к полке",
			"stats.title": "Статистика чтения",
			"stats.description": "Сколько времени вы читали, день за днём.",
			"stats.loading": "Загрузка…",
			"stats.empty.title": "Пока ничего не прочитано",
			"stats.empty.body": "Откройте книгу и почитайте немного — время появится здесь.",
			"stats.period.today": "Сегодня",
			"stats.period.week": "Эта неделя",
			"stats.period.month": "Этот месяц",
			"stats.period.year": "Этот год",
			"stats.duration.none": "Меньше минуты",
			"stats.duration.minutes": "{count} мин",
			"stats.duration.hours": "{hours} ч {minutes} мин",
			"stats.duration.hoursExact": "{hours} ч",
			"stats.heatmap.title": "Календарь чтения",
			"stats.heatmap.less": "Меньше",
			"stats.heatmap.more": "Больше",
			"stats.day": "{day} · {duration}",
			"font.smaller": "Уменьшить шрифт",
			"font.larger": "Увеличить шрифт",
			"mode.scroll": "Прокрутка",
			"mode.paged": "Страницы"
		};
		// src/client/locales/pt.ts
		const pt = {
			"view.reader": "Cool Reader",
			"library.title": "Estante",
			"library.description": "A leitura é um refúgio que se leva para todo lado",
			"library.search": "Pesquisar…",
			"library.progress": "Progresso de leitura",
			"library.search.empty": "Nenhum livro corresponde a “{query}”.",
			"library.empty.title": "Sua estante está vazia",
			"library.empty.body": "Arraste um arquivo ou use o botão de importar para adicionar um livro.",
			"library.import": "Importar",
			"library.importing": "Importando…",
			"library.count.one": "1 livro",
			"library.count.other": "{count} livros",
			"library.continue": "Continuar lendo",
			"library.open": "Abrir",
			"library.remove": "Remover da estante",
			"library.remove.confirm": "Remover “{title}” da estante? A posição de leitura e todas as notas dele também serão removidas. O arquivo original no disco não é apagado.",
			"library.remove.action": "Remover",
			"library.cancel": "Cancelar",
			"library.more": "Mais ações",
			"library.edit": "Editar",
			"edit.title": "Editar livro",
			"edit.description": "Altere a capa, o título ou o autor. O livro em si não é modificado.",
			"edit.close": "Fechar",
			"edit.cancel": "Cancelar",
			"edit.save": "Salvar",
			"edit.saving": "Salvando…",
			"edit.field.title": "Título",
			"edit.field.author": "Autor",
			"edit.cover.choose": "Escolher uma imagem de capa",
			"edit.cover.upload": "Enviar",
			"edit.cover.replace": "Substituir",
			"edit.cover.remove": "Remover",
			"edit.cover.failed": "O texto foi salvo, mas a capa não: {error}",
			"edit.error.title": "Um livro precisa de um título.",
			"edit.error.titleLong": "O título pode ter no máximo {max} caracteres.",
			"edit.error.authorLong": "O autor pode ter no máximo {max} caracteres.",
			"edit.error.coverLarge": "A imagem de capa pode ter no máximo {max} MB.",
			"library.unread": "Não iniciado",
			"library.finished": "Concluído",
			"library.drop": "Solte para importar",
			"library.formats": "Compatíveis",
			"library.status.all": "Todos",
			"library.status.reading": "A ler",
			"library.status.unread": "Por ler",
			"library.status.finished": "Lidos",
			"library.filter.status": "Filtrar por estado de leitura",
			"library.empty.reading": "Não há nenhum livro a ser lido.",
			"library.empty.unread": "Não há livros por ler.",
			"library.empty.finished": "Ainda não terminou nenhum livro.",
			"shelf.settings.open": "Definições da estante",
			"shelf.settings.title": "Definições",
			"shelf.settings.description": "Escolha o modelo de leitura, ajuste como os títulos aparecem e faça ou restaure a cópia de segurança da estante.",
			"shelf.settings.close": "Fechar",
			"shelf.hideTitles": "Ocultar os títulos",
			"shelf.hideTitles.hint": "Ligado, nenhum título é desenhado sob a capa.",
			"shelf.language": "Idioma preferido",
			"shelf.language.hint": "Idioma para o qual o companheiro traduz. Vazio segue o da interface do DSH.",
			"shelf.language.placeholder": "ex. português",
			"shelf.model": "Escolher o modelo do companheiro de IA",
			"shelf.model.loading": "Lendo a lista de modelos…",
			"shelf.model.unknown": "Nenhum modelo configurado",
			"shelf.model.search": "Buscar modelos…",
			"shelf.model.searchEmpty": "Nenhum modelo corresponde à busca.",
			"shelf.model.empty": "Ainda não há modelos disponíveis. Entre em um provedor primeiro.",
			"shelf.model.unavailable": "{route} (indisponível no momento)",
			"shelf.model.effort": "Nível de raciocínio: {effort}",
			"shelf.model.effortLoading": "Lendo os níveis…",
			"shelf.model.effortFailed": "Não foi possível ler os níveis.",
			"shelf.model.failed": "Não foi possível salvar o modelo: {error}",
			"shelf.backup": "Cópia de segurança e reposição",
			"shelf.backup.hint": "Posição, notas e tempo de leitura. Repor nunca substitui um livro existente.",
			"shelf.backup.export": "Exportar",
			"shelf.backup.exporting": "A exportar…",
			"shelf.backup.import": "Importar",
			"shelf.backup.importing": "A importar…",
			"shelf.backup.done": "Cópia exportada.",
			"shelf.backup.failed": "Não foi possível exportar a cópia: {error}",
			"shelf.restore.done": "Cópia importada.",
			"shelf.restore.rejected": "{count} não puderam ser repostos",
			"shelf.restore.failed": "Não foi possível importar a cópia: {error}",
			"import.added": "“{title}” foi adicionado",
			"import.addedMany": "{count} livros foram adicionados",
			"import.duplicate": "“{name}” já está na estante.",
			"import.duplicateMany": "{count} destes livros já estão na estante.",
			"import.moreFailed": "E mais {count} falharam.",
			"import.failed": "Não foi possível importar “{name}”: {error}",
			"reader.back": "Voltar",
			"reader.contents": "Sumário",
			"reader.toolbar": "Controles de leitura",
			"reader.progress": "Progresso neste capítulo",
			"reader.previous": "Página anterior",
			"reader.next": "Próxima página",
			"reader.chapterOf": "{index} de {count}",
			"reader.loading": "Carregando…",
			"reader.empty": "Este capítulo está vazio.",
			"reader.by": "por {author}",
			"reader.unknownAuthor": "Autor desconhecido",
			"reader.format.epub": "EPUB",
			"reader.format.markdown": "Markdown",
			"reader.format.text": "Texto",
			"reader.error.chapter": "Não foi possível ler este capítulo.",
			"reader.error.book": "Não foi possível abrir este livro.",
			"focus.label": "Companheiro de leitura com IA",
			"focus.error": "O companheiro de IA não conseguiu marcar este capítulo: {error}",
			"focus.focusLabel": "Marcas de foco",
			"focus.focusHint": "Assinalar a tracejado as passagens que merecem leitura atenta",
			"focus.translateLabel": "Tradução do capítulo",
			"focus.translateHint": "Traduzir o capítulo para o seu idioma preferido",
			"focus.translateHintLanguage": "Traduzir o capítulo para {language}",
			"translate.view": "Vista da tradução",
			"translate.mode.only": "Tradução",
			"translate.mode.original": "Original",
			"translate.mode.both": "Ambos",
			"translate.error": "O companheiro de IA não conseguiu traduzir este capítulo: {error}",
			"note.bar.label": "Ações da seleção",
			"note.bar.underline": "Sublinhado",
			"note.bar.wavy": "Linha ondulada",
			"note.bar.highlight": "Marca-texto",
			"note.compose.placeholder": "O que você acha disto?",
			"note.view.title": "Nota",
			"note.field.thought": "Meu pensamento",
			"note.field.nothing": "Nada ainda",
			"note.write": "Escrever um pensamento",
			"note.editThought": "Editar o pensamento",
			"note.removeMark": "Remover a marca",
			"note.close": "Fechar",
			"note.kind.underline": "Sublinhado",
			"note.kind.wavy": "Linha ondulada",
			"note.kind.highlight": "Marca-texto",
			"note.save": "Salvar",
			"note.saving": "Salvando…",
			"note.cancel": "Cancelar",
			"note.remove": "Excluir",
			"note.error.missed": "{count} nota(s) não puderam ser posicionadas neste capítulo.",
			"notes.title": "Minhas notas",
			"notes.description": "Cada trecho que você marcou ou comentou nos seus livros.",
			"notes.open": "Minhas notas",
			"notes.back": "Voltar à estante",
			"notes.search": "Pesquisar notas…",
			"notes.filter.kind": "Tipo",
			"notes.kind.all": "Tudo",
			"notes.book.all": "Todos os livros",
			"notes.empty.title": "Ainda não há notas",
			"notes.empty.body": "Selecione um trecho durante a leitura para sublinhá-lo, marcá-lo ou escrever um pensamento.",
			"notes.empty.filtered": "Nenhuma nota corresponde a este filtro.",
			"notes.clear": "Limpar filtros",
			"notes.locate": "Ver no livro",
			"notes.delete": "Excluir",
			"notes.deleted": "Nota excluída",
			"notes.loading": "Carregando…",
			"notes.chapter": "Capítulo {index}",
			"notes.bookRef": "“{title}”",
			"notes.more": "Expandir",
			"notes.less": "Recolher",
			"stats.open": "Estatísticas",
			"stats.back": "Voltar à estante",
			"stats.title": "Estatísticas de leitura",
			"stats.description": "Quanto tempo você dedicou à leitura, dia a dia.",
			"stats.loading": "Carregando…",
			"stats.empty.title": "Nada lido ainda",
			"stats.empty.body": "Abra um livro e leia um pouco; seu tempo aparecerá aqui.",
			"stats.period.today": "Hoje",
			"stats.period.week": "Esta semana",
			"stats.period.month": "Este mês",
			"stats.period.year": "Este ano",
			"stats.duration.none": "Menos de um minuto",
			"stats.duration.minutes": "{count} min",
			"stats.duration.hours": "{hours} h {minutes} min",
			"stats.duration.hoursExact": "{hours} h",
			"stats.heatmap.title": "Calendário de leitura",
			"stats.heatmap.less": "Menos",
			"stats.heatmap.more": "Mais",
			"stats.day": "{day} · {duration}",
			"font.smaller": "Diminuir o tamanho do texto",
			"font.larger": "Aumentar o tamanho do texto",
			"mode.scroll": "Rolagem",
			"mode.paged": "Páginas"
		};
		// src/client/locales.ts
		/**
		* Locale entry point for the Reader panel.
		*
		* One file per language in `locales/`, this module only re-exports them, names
		* the id union, and derives the message key union the rest of the package draws
		* through. Every sentence the plugin shows lives in a dictionary rather than at
		* the point it is drawn, for two reasons. The page is what knows the language
		* to read in — the Host does not — so a refusal reaches it as a code and is
		* worded from the dictionary; and the locale service re-renders the page when
		* the language is switched, which only works if the copy is looked up at render
		* time through the `t` seat rather than captured in a constant.
		*
		* The ids are the shell's own (`zh`, `en`, `ja`, `es`, `fr`, `de`, `ru`, `pt`),
		* so a language picked in Settings reaches this page without a mapping table.
		* `zh` and `en` are the locale service's required baselines; the rest are
		* optional ids, each still checked against this same key union — a key added to
		* one dictionary and forgotten in another is a compile error, which is the
		* point: a missing translation is a build error, not a key name on screen.
		*
		* Count-bearing sentences come in the `.one` / `.other` pair the shipped
		* dictionaries use. The locale service interpolates `{name}` placeholders but
		* does not choose plural forms, so the caller picks the spelling from the count
		* through {@link countKey}; the dictionaries that do not inflect for number
		* spell both variants the same way.
		*/
		/** The dictionary namespace this plugin owns. */
		const NS = "coolReader";
		/** Every dictionary, in the shape the locale service registers. */
		const DICTIONARIES = {
			zh,
			en,
			ja,
			es,
			fr,
			de,
			ru,
			pt
		};
		// ../../packages/icons/src/icon.tsx
		/**
		* Draw an icon's root `<svg>`.
		*
		* Icons own their artwork: their fills, strokes and stroke widths sit on the
		* children, not here. This wrapper owns only the contract every icon shares —
		* the namespace, the square size, the decorative/accessible default — so a
		* plugin-specific glyph can use it too without copying the root attributes.
		*/
		function IconBase({ size = 16, className, title, viewBox, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				width: size,
				height: size,
				viewBox,
				className,
				role: title === void 0 ? void 0 : "img",
				"aria-hidden": title === void 0 ? true : void 0,
				focusable: "false",
				children: [title === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("title", { children: title }), children]
			});
		}
		// ../../packages/icons/src/arrow-left.tsx
		function IconArrowLeft(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m12 19l-7-7l7-7m7 7H5" })
				})
			});
		}
		// ../../packages/icons/src/arrow-right.tsx
		function IconArrowRight(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "M5 12h14m-7-7l7 7l-7 7"
				})
			});
		}
		// ../../packages/icons/src/book-open.tsx
		function IconBookOpen(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "1.5",
					d: "M12 6.25c-1.5-1.35-3.7-2-6.25-2h-2a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h2c2.55 0 4.75.65 6.25 2Zm0 0c1.5-1.35 3.7-2 6.25-2h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2c-2.55 0-4.75.65-6.25 2Z"
				})
			});
		}
		// ../../packages/icons/src/check.tsx
		function IconCheck(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "M20 6L9 17l-5-5"
				})
			});
		}
		// ../../packages/icons/src/chevron-down.tsx
		function IconChevronDown(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "m6 9l6 6l6-6"
				})
			});
		}
		// ../../packages/icons/src/chevron-right.tsx
		function IconChevronRight(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "m9 18l6-6l-6-6"
				})
			});
		}
		// ../../packages/icons/src/download.tsx
		function IconDownload(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 15V3m9 12v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m7 10l5 5l5-5" })]
				})
			});
		}
		// ../../packages/icons/src/edit.tsx
		function IconEdit(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" })]
				})
			});
		}
		// ../../packages/icons/src/image-up.tsx
		function IconImageUp(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21" }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m14 19.5l3-3l3 3M17 22v-5.5" }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "9",
							cy: "9",
							r: "2"
						})
					]
				})
			});
		}
		// ../../packages/icons/src/list.tsx
		function IconList(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
				})
			});
		}
		// ../../packages/icons/src/more-horizontal.tsx
		function IconMoreHorizontal(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "12",
							cy: "12",
							r: "1"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "19",
							cy: "12",
							r: "1"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "5",
							cy: "12",
							r: "1"
						})
					]
				})
			});
		}
		// ../../packages/icons/src/search.tsx
		function IconSearch(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m21 21l-4.34-4.34" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "11",
						cy: "11",
						r: "8"
					})]
				})
			});
		}
		// ../../packages/icons/src/settings.tsx
		function IconSettings(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "12",
						cy: "12",
						r: "3"
					})]
				})
			});
		}
		// ../../packages/icons/src/trash.tsx
		function IconTrash(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
				})
			});
		}
		// ../../packages/icons/src/undo-2.tsx
		function IconUndo2(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 14L4 9l5-5" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" })]
				})
			});
		}
		// ../../packages/icons/src/upload.tsx
		function IconUpload(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					fill: "none",
					stroke: "currentColor",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: "2",
					d: "M12 3v12m5-7l-5-5l-5 5m14 7v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
				})
			});
		}
		// src/client/panel-icon.tsx
		/**
		* The sidebar row's glyph.
		*
		* The shell owns the row — the button, the label, the tooltip, and the hover and
		* selected fills — and hands this slot a `size` and the active flag inside a
		* fixed 16px glyph box. This component draws only the glyph, so it stays a plain
		* icon: the reading state a row could mark (a book in progress) is not a *new*
		* count, and a badge implying unread articles would be a different feature than
		* this one.
		*/
		/**
		* Render the entry's book glyph.
		*
		* @param props - the glyph size the shell asks for.
		* @returns the glyph in the shell's own box.
		*/
		function LibraryPanelIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBookOpen, { size });
		}
		// src/shared/contract.ts
		/**
		* How far through a book the reader is, as a share of its whole.
		*
		* The position is a chapter and a character offset, so the share is a chapter
		* position rather than a character count. It is an indicator — the card draws it
		* as a percentage — and not a claim about how much text is left.
		*
		* @param book - the summary the Host returned.
		* @returns a number in `[0, 1]`, 0 for a book with no position or no chapters.
		*/
		function readFraction(book) {
			const total = typeof book.chapterCount === "number" && book.chapterCount > 0 ? book.chapterCount : 0;
			const progress = book.progress ?? null;
			if (progress === null || total === 0) return 0;
			return Math.min(1, Math.max(0, (progress.chapterIndex + 1) / total));
		}
		/**
		* Which of the shelf's three states a book is in.
		*
		* This is the one place the rule is written: the tabs, the counts and the order
		* all read it, so a book cannot be counted as unread and drawn as finished.
		*
		* "Unread" is `openedAt === null` and not "no position yet": opening a book at
		* its first page writes a position, and a reader who opened a book and closed it
		* again has read it as far as they meant to. A book that was never opened is a
		* question the shelf has not been asked yet, which is a different thing.
		*
		* @param book - the summary the Host returned.
		* @returns `finished` for a book at its last chapter, `unread` for one never
		*   opened, and `reading` for everything else.
		*/
		function statusOf(book) {
			const total = typeof book.chapterCount === "number" && book.chapterCount > 0 ? book.chapterCount : 0;
			const progress = book.progress ?? null;
			if (progress !== null && total > 0 && progress.chapterIndex >= total - 1) return "finished";
			return book.openedAt === null ? "unread" : "reading";
		}
		/** Every route below this prefix is owned by this plugin. */
		const API_PREFIX = "/dsh-cool-reader/api";
		/** Route paths, kept in one place so both halves address the same surface. */
		const API_PATHS = {
			library: `${API_PREFIX}/library`,
			import: `${API_PREFIX}/import`,
			open: `${API_PREFIX}/open`,
			chapter: `${API_PREFIX}/chapter`,
			progress: `${API_PREFIX}/progress`,
			edit: `${API_PREFIX}/edit`,
			remove: `${API_PREFIX}/delete`,
			cover: `${API_PREFIX}/cover`,
			asset: `${API_PREFIX}/asset`,
			notes: `${API_PREFIX}/notes`,
			note: `${API_PREFIX}/note`,
			noteRemove: `${API_PREFIX}/note/delete`,
			session: `${API_PREFIX}/session`,
			stats: `${API_PREFIX}/stats`,
			focus: `${API_PREFIX}/focus`,
			translate: `${API_PREFIX}/translate`,
			model: `${API_PREFIX}/model`,
			modelEfforts: `${API_PREFIX}/model/efforts`,
			backup: `${API_PREFIX}/backup`,
			restore: `${API_PREFIX}/restore`
		};
		/** The suffix a backup is downloaded and picked with. */
		const BACKUP_EXTENSION = ".zip";
		/** Suffixes this version accepts, mapped to the parser each one uses. */
		const FORMAT_OF_SUFFIX = {
			".epub": "epub",
			".md": "markdown",
			".markdown": "markdown",
			".txt": "text"
		};
		/**
		* Largest cover image an edit may upload, in bytes.
		*
		* A jacket at print resolution is a few megabytes; 8 MB is a generous 1600px
		* JPEG and still small enough that a mistaken pick is refused before it is
		* buffered in full rather than after.
		*/
		const MAX_COVER_BYTES = 8388608;
		/**
		* Fold a title into the one line a shelf card draws.
		*
		* Shared rather than written twice so the dialog's instant feedback and the
		* Host's own check cannot disagree about what was saved: a line break pasted
		* from a shop page, a run of spaces, and a title that is only whitespace are
		* the same question on both sides.
		*
		* @param raw - what the field held.
		* @returns the title to store, which may be empty when nothing usable remains.
		*/
		function normalizeTitle(raw) {
			return collapse(raw);
		}
		/**
		* Fold an author into the one line a byline draws.
		*
		* @param raw - what the field held.
		* @returns the byline to store; empty is a book whose author is unknown.
		*/
		function normalizeAuthor(raw) {
			return collapse(raw);
		}
		/**
		* Strip control characters and fold every run of whitespace into one space.
		*
		* Exported because a note's `quote` is folded by the same rule before it is
		* stored: the reader selects across a line break that the chapter's projection
		* turned into a single space, and the two have to agree for the quote to be
		* findable in `Chapter.text` later.
		*/
		function collapseWhitespace(raw) {
			return raw.replace(/[\u0000-\u001f\u007f]/gu, " ").replace(/\s+/gu, " ").trim();
		}
		/** {@link collapseWhitespace}, under the name the metadata fields use. */
		function collapse(raw) {
			return collapseWhitespace(raw);
		}
		/**
		* Longest note body the Host stores, in characters.
		*
		* A thought is a reaction to a passage, not an essay; 20 000 characters is a
		* long review and still small enough that one note cannot bloat the book's
		* record on disk.
		*/
		const MAX_NOTE_CHARS = 2e4;
		// src/client/api.ts
		/**
		* Client half of the package-private bridge to the Host routes.
		*
		* Every JSON route answers JSON and never rejects: a transport failure becomes
		* an `{ ok: false }` result the page draws in its own error state, so the page
		* has exactly one failure shape no matter how the answer went wrong.
		*
		* The import is the one call that does not speak JSON on the way out: a book is
		* sent as its own body, so a 30 MB EPUB is not base64-inflated on the page
		* thread before it reaches the Host.
		*/
		/** Read one JSON answer from a GET route. */
		async function getJson(url) {
			try {
				const response = await fetch(url, {
					credentials: "same-origin",
					cache: "no-store"
				});
				const payload = await response.json().catch(() => null);
				if (payload === null || typeof payload !== "object") return {
					ok: false,
					error: `HTTP ${response.status}`
				};
				return payload;
			} catch (error) {
				return {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/** POST one JSON body and read a JSON answer. */
		async function postJson(url, body, keepalive = false) {
			try {
				const response = await fetch(url, {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(body),
					credentials: "same-origin",
					...keepalive ? { keepalive: true } : {}
				});
				const payload = await response.json().catch(() => null);
				if (payload === null || typeof payload !== "object") return {
					ok: false,
					error: `HTTP ${response.status}`
				};
				return payload;
			} catch (error) {
				return {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/** Read the whole library. */
		function fetchLibrary() {
			return getJson(API_PATHS.library);
		}
		/**
		* Import one file.
		*
		* @param file - the file the reader picked or dropped.
		*/
		async function importFile(file) {
			const url = `${API_PATHS.import}?name=${encodeURIComponent(file.name)}`;
			try {
				const response = await fetch(url, {
					method: "POST",
					headers: { "content-type": "application/octet-stream" },
					body: file,
					credentials: "same-origin"
				});
				const payload = await response.json().catch(() => null);
				if (payload === null || typeof payload !== "object") return {
					name: file.name,
					status: "failed",
					error: `HTTP ${response.status}`
				};
				if (payload.ok !== true) return {
					name: file.name,
					status: "failed",
					error: payload.error
				};
				return payload.results[0] ?? {
					name: file.name,
					status: "failed",
					error: "the import returned no result"
				};
			} catch (error) {
				return {
					name: file.name,
					status: "failed",
					error: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/** Open one book, recording that it was opened. */
		function openBook(bookId) {
			return postJson(API_PATHS.open, { bookId });
		}
		/** Read one chapter. */
		function readChapter(bookId, chapterIndex) {
			return postJson(API_PATHS.chapter, {
				bookId,
				chapterIndex
			});
		}
		/**
		* Ask for one chapter's AI focus marks.
		*
		* The Host serves its stored answer unless `refresh` is set, so a chapter the
		* reader returns to costs no model call. A mark set that was produced by an
		* older prompt is replaced only when the reader asks for it again.
		*
		* @param bookId - the book being read.
		* @param chapterIndex - the chapter to mark.
		* @param refresh - ask the model again instead of taking the stored answer.
		*/
		function fetchFocus(bookId, chapterIndex, refresh = false) {
			return postJson(API_PATHS.focus, {
				bookId,
				chapterIndex,
				refresh
			});
		}
		/**
		* Ask for one chapter's translation.
		*
		* `refresh` skips the Host's cache, which is what the page sets when the reader
		* asked for a chapter that has already been translated to be translated again —
		* after naming a different language, or after a model change they want applied.
		*
		* @param bookId - the book being read.
		* @param chapterIndex - the chapter on screen.
		* @param language - the language to translate into, as the reader named it.
		* @param refresh - whether to bypass the stored record.
		*/
		function fetchTranslation(bookId, chapterIndex, language, refresh = false) {
			return postJson(API_PATHS.translate, {
				bookId,
				chapterIndex,
				language,
				refresh
			});
		}
		/**
		* Read the model settings: the pinned route, DSH's default, and the catalog.
		*
		* Read on every open of the dialog rather than cached: models appear, disappear,
		* and become available as providers are configured, and a list read before a
		* sign-in would offer routes the Host cannot call.
		*/
		function fetchModelSettings() {
			return getJson(API_PATHS.model);
		}
		/**
		* Store the route the AI companion calls.
		*
		* @param model - the route to pin.
		*/
		function saveModelSettings(model) {
			return postJson(API_PATHS.model, { model });
		}
		/**
		* Ask the Host which reasoning levels one route offers.
		*
		* Read per model rather than shipped with the catalog: effort metadata is
		* adapter-owned, and a row's level control is the only thing that needs it.
		*/
		function fetchModelEfforts(provider, model) {
			return postJson(API_PATHS.modelEfforts, {
				provider,
				model
			});
		}
		/** Record a reading position. */
		function saveProgress(bookId, chapterIndex, offset) {
			return postJson(API_PATHS.progress, {
				bookId,
				chapterIndex,
				offset
			});
		}
		/**
		* Change a book's title, author, or both.
		*
		* @param bookId - the book to edit.
		* @param change - the fields to write; an absent one is left as it is.
		*/
		function editBook(bookId, change) {
			return postJson(API_PATHS.edit, {
				bookId,
				...change
			});
		}
		/** Remove a book's cover image. */
		function removeBookCover(bookId) {
			return postJson(API_PATHS.edit, {
				bookId,
				removeCover: true
			});
		}
		/**
		* Replace a book's cover.
		*
		* The image is sent as the body rather than base64 inside JSON, the same way an
		* import is: the bytes are already in the page, and encoding them would grow
		* the request by a third and block the page while it did.
		*
		* An oversized pick is refused here rather than sent and refused by the Host:
		* a request whose body can only be rejected wastes the upload it took.
		*
		* @param bookId - the book whose cover is being replaced.
		* @param file - the image the reader picked.
		*/
		async function uploadCover(bookId, file) {
			if (file.size > 8388608) return {
				ok: false,
				error: `The image is larger than ${Math.round(MAX_COVER_BYTES / 1024 / 1024)} MB.`
			};
			const url = `${API_PATHS.cover}?bookId=${encodeURIComponent(bookId)}`;
			try {
				const response = await fetch(url, {
					method: "POST",
					headers: { "content-type": "application/octet-stream" },
					body: file,
					credentials: "same-origin"
				});
				const payload = await response.json().catch(() => null);
				if (payload === null || typeof payload !== "object") return {
					ok: false,
					error: `HTTP ${response.status}`
				};
				return payload;
			} catch (error) {
				return {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/** Remove one book from the library. */
		function deleteBook(bookId) {
			return postJson(API_PATHS.remove, { bookId });
		}
		/**
		* Read the notes of one book, or of the whole library.
		*
		* @param bookId - the book to limit the answer to; omitted reads every note.
		*/
		function fetchNotes(bookId) {
			return postJson(API_PATHS.notes, bookId === void 0 ? {} : { bookId });
		}
		/**
		* Create or update one note.
		*
		* @param draft - the note to write; an absent `id` creates.
		*/
		function saveNote(draft) {
			return postJson(API_PATHS.note, draft);
		}
		/** Remove one note from one book. */
		function removeNote(bookId, noteId) {
			return postJson(API_PATHS.noteRemove, {
				bookId,
				noteId
			});
		}
		/**
		* Record one reading session.
		*
		* @param draft - the session as the reading view measured it.
		* @param keepalive - whether the page is going away and the request must outlive
		*   it; see {@link postJson}.
		*/
		function saveSession(draft, keepalive = false) {
			return postJson(API_PATHS.session, draft, keepalive);
		}
		/** Read the reading statistics. */
		function fetchStats() {
			return getJson(API_PATHS.stats);
		}
		/**
		* Download the whole library as one archive.
		*
		* The answer is the archive itself rather than JSON, so this is the one call
		* here that reads bytes; a failure still has to reach the page as text, which is
		* why the status is checked before the body is.
		*
		* @returns the archive, with the filename the Host chose when it sent one.
		*/
		async function fetchBackup() {
			try {
				const response = await fetch(API_PATHS.backup, {
					credentials: "same-origin",
					cache: "no-store"
				});
				if (!response.ok) {
					const text = await response.text().catch(() => "");
					return {
						ok: false,
						error: text === "" ? `HTTP ${response.status}` : text
					};
				}
				return {
					ok: true,
					blob: await response.blob(),
					fileName: fileNameOf(response.headers.get("content-disposition")) ?? "cool-reader-backup.zip"
				};
			} catch (error) {
				return {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/** The archive's own filename, when the Host sent one. */
		function fileNameOf(disposition) {
			if (disposition === null) return null;
			const encoded = /filename\*=UTF-8''([^;]+)/iu.exec(disposition)?.[1];
			if (encoded !== void 0) try {
				return decodeURIComponent(encoded);
			} catch {}
			const plain = /filename="?([^";]+)"?/iu.exec(disposition)?.[1];
			return plain === void 0 || plain === "" ? null : plain;
		}
		/**
		* Send one archive back to the Host to be restored.
		*
		* The file is the body rather than base64 inside JSON, the same way an import
		* is: an archive is already compressed, and encoding it would grow the request
		* by a third.
		*
		* @param file - the archive the reader picked.
		*/
		async function restoreBackup(file) {
			try {
				const response = await fetch(API_PATHS.restore, {
					method: "POST",
					headers: { "content-type": "application/octet-stream" },
					body: file,
					credentials: "same-origin"
				});
				const payload = await response.json().catch(() => null);
				if (payload === null || typeof payload !== "object") return {
					ok: false,
					error: `HTTP ${response.status}`
				};
				return payload;
			} catch (error) {
				return {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/**
		* The address of a book's cover image.
		*
		* Both the slot and its version are required, not defaulted: a summary from a
		* Host that predates this shape carries neither, and an `undefined` version
		* would otherwise render as `v=undefined` — an address that answers nothing and
		* draws as a broken image rather than as the book's cloth board.
		*
		* A summary with no `coverKind` at all comes from such a Host, and is answered
		* the old way instead of being treated as "no cover": the bytes are still there
		* under the old name, and the address without a version is the one that Host
		* serves. It renders unversioned, which is the cache behaviour that Host had
		* anyway. Once it is restarted the modern path takes over.
		*
		* @param book - the book, whose `coverKind` says whether there is one and whose
		*   `coverUpdatedAt` versions the address.
		* @param prefer - the slot to address. The default is the one in effect; the
		*   editor asks for the source jacket while previewing a removal.
		* @returns the URL, or null when that slot holds no image.
		*/
		function coverUrl(book, prefer) {
			const kind = prefer === "source" ? "source" : book.coverKind;
			const id = `bookId=${encodeURIComponent(book.id)}`;
			if (kind === "uploaded" || kind === "source") {
				const version = kind === "source" ? book.sourceCoverUpdatedAt : book.coverUpdatedAt;
				if (typeof version !== "string" || version === "") return null;
				const slot = kind === "source" ? "&slot=source" : "";
				return `${API_PATHS.cover}?${id}${slot}&v=${encodeURIComponent(version)}`;
			}
			const legacy = book.hasCover;
			if (kind === void 0 && legacy === true && prefer !== "source") return `${API_PATHS.cover}?${id}`;
			return null;
		}
		// ../../packages/ui/src/styles/inject.ts
		/**
		* Hand one sheet to the shell's styles service.
		*
		* @param css - the sheet's text.
		* @returns its disposer, or null when this build has no service.
		*/
		function insertViaPlatform(css) {
			try {
				const service = typeof styles === "undefined" ? void 0 : styles;
				if (service === void 0 || typeof service.insert !== "function") return null;
				const dispose = service.insert(css);
				return typeof dispose === "function" ? dispose : null;
			} catch {
				return null;
			}
		}
		/**
		* Insert a plugin's stylesheet — the shared one included — as a single tag.
		*
		* The sheet is one tag rather than one per owner: the rule for the shared part
		* and the rule for a plugin's own part are equally owned by that plugin, and a
		* second tag would only be a second thing to leak. Callers hand in their own
		* rules and get the shared frame for free, which is what keeps two plugins from
		* shipping two subtly different empty-state or divider rules.
		*
		* Insert it from `apply()`, inside `ctx.effect`, so the disposer runs when the
		* plugin is unloaded or hot-replaced:
		*
		* ```ts
		* ctx.effect(() => insertPluginStyles(__DSH_CG_PLUGIN_ID__, GIT_CSS), 'dsh-cool-git: styles')
		* ```
		*
		* @param pluginId - the id the loader registered this bundle under; the tag's
		*   ownership record, and the value the shell books it by.
		* @param extraCss - the plugin's own rules, after the shared ones.
		* @returns a disposer removing exactly this sheet.
		*/
		function insertPluginStyles(pluginId, extraCss) {
			const css = extraCss === void 0 || extraCss === "" ? UI_CSS : `${UI_CSS}\n${extraCss}`;
			const platformDispose = insertViaPlatform(css);
			if (platformDispose !== null) return platformDispose;
			const element = document.createElement("style");
			element.setAttribute("data-plugin", pluginId);
			element.setAttribute("data-dsh-cool-ui", pluginId);
			element.textContent = css;
			document.head.appendChild(element);
			return () => {
				element.remove();
			};
		}
		/** The prefix every class in {@link UI_CSS} carries. */
		const UI_PREFIX = "dsh-ui";
		/**
		* The custom properties the scroll panels and {@link UI_CSS} agree on.
		*
		* They are written by `Scrollport` as inline style and read by the rules below.
		* Naming them in one place is what keeps a rule and the component that feeds it
		* from drifting apart after a rename — the same reason the class names go
		* through {@link uiClass}.
		*
		* `gutterX`/`gutterY` are the odd ones out: they are not configuration but a
		* measurement, written on every scroll pass. The edge masks need them because a
		* mask covers the scrollbar as well as the rows, and a faded thumb is a bar the
		* reader cannot see to grab.
		*/
		const PANEL_VARS = {
			/** The thumb's alpha, as a CSS percentage. */
			barAlpha: "--dsh-ui-panel-bar-alpha",
			/** The bar's width. */
			barWidth: "--dsh-ui-panel-bar-width",
			/** How far an edge shade reaches in from the edge. */
			shade: "--dsh-ui-panel-shade",
			/** The measured width of the vertical scrollbar, or `0px`. */
			gutterX: "--dsh-ui-panel-gutter-x",
			/** The measured height of the horizontal scrollbar, or `0px`. */
			gutterY: "--dsh-ui-panel-gutter-y"
		};
		/**
		* Build a shared class name from a suffix.
		*
		* Callers write `uiClass('resize')` rather than `'dsh-ui-resize'`, so the
		* prefix is renamed in one place if it ever has to be.
		*
		* @param suffix - the part after the prefix, without a leading dash.
		* @returns the class name.
		*/
		function uiClass(suffix) {
			return `${UI_PREFIX}-${suffix}`;
		}
		/**
		* The stylesheet rule half of the theme wallpaper's hand-off.
		*
		* `dsh-cool-theme` paints a fixed wallpaper layer behind the shell and marks the
		* document with `ct-bg-on` for as long as that layer is mounted. The theme clears
		* the shell's own canvas surfaces by name, but a plugin page that paints a
		* canvas of its own still covers the image with it. Rebinding the two canvas
		* tokens inside the page's root is what lets the image through, and it names
		* nothing about the page's parts.
		*
		* The scoping is the whole contract: a profile without the theme never matches
		* the selector, so the page draws its own opaque canvas exactly as it did
		* before. Everything raised above the canvas keeps its fill, because only these
		* two tokens are rebound.
		*
		* @param rootClass - the class the page renders on its root.
		* @returns one CSS rule, to append to the plugin's own sheet.
		*/
		function wallpaperCss(rootClass) {
			return `html.ct-bg-on .${rootClass}{--dsw-alias-bg-base:transparent;--dsw-alias-bg-layer-1:transparent}`;
		}
		/**
		* The shared stylesheet.
		*
		* Every rule here is a fact more than one plugin has to state, and every color
		* is a `--dsw-*` theme token, so a rule follows the active light or dark
		* appearance — including third-party theme presets — instead of forcing a
		* palette of its own. Nothing in it paints a surface of its own: the classes are
		* applied inside a plugin's root, and the root keeps owning the canvas.
		*
		* What is here, and why each part is shared rather than copied:
		*
		* 1. The page frame — the one place a plugin gets a full-height column that
		*    paints no fill of its own, so a theme's wallpaper shows through it.
		* 2. The draggable boundary — one gesture, one hit target, one hover cue; three
		*    copies of it meant three chances for the cue to drift from the hit target.
		* 3. The scrollbar treatment — the shell's own tokens, applied the way its
		*    lists apply them.
		* 4. The wallpaper hand-off — `dsh-cool-theme` marks the document with
		*    `ct-bg-on` while it has a wallpaper mounted, and a plugin page that paints
		*    its own canvas has to clear the two tokens it paints with for the image to
		*    show through. The rule is scoped by the plugin's own root class, so a
		*    profile without the theme never matches it.
		* 5. The panel scrollport — the bar and the edge mask, stated once for the two
		*    components that draw them.
		*/
		const UI_CSS = [
			`.${UI_PREFIX}-page{display:flex;flex:1 1 auto;flex-direction:column;box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:transparent;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family,sans-serif);font-size:12.5px;line-height:1.5}`,
			`.${UI_PREFIX}-page *{box-sizing:border-box}`,
			`.${UI_PREFIX}-page[data-surface=canvas]{background:var(--dsw-alias-bg-base)}`,
			`.${UI_PREFIX}-scroll{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable both-edges}`,
			`.${UI_PREFIX}-resize{position:absolute;z-index:2;touch-action:none}`,
			`.${UI_PREFIX}-resize::before{content:"";position:absolute;opacity:0;transition:opacity .12s ease-out}`,
			`.${UI_PREFIX}-resize::after{content:"";position:absolute}`,
			`.${UI_PREFIX}-resize:hover::before,.${UI_PREFIX}-resize[data-dragging]::before{opacity:1}`,
			`.${UI_PREFIX}-resize[data-axis=col]{top:0;right:-1px;bottom:0;width:1px;cursor:col-resize}`,
			`.${UI_PREFIX}-resize[data-axis=col][data-side=start]{right:auto;left:-1px}`,
			`.${UI_PREFIX}-resize[data-axis=col]::after{inset:0 -4px}`,
			`.${UI_PREFIX}-resize[data-axis=col]::before{inset:0;background:linear-gradient(to bottom,transparent,var(--dsw-alias-label-caption) 50%,transparent) center / 1px 100% no-repeat}`,
			`.${UI_PREFIX}-resize[data-axis=row]{right:0;bottom:-1px;left:0;height:1px;cursor:row-resize}`,
			`.${UI_PREFIX}-resize[data-axis=row][data-side=start]{bottom:auto;top:-1px}`,
			`.${UI_PREFIX}-resize[data-axis=row]::after{inset:-4px 0}`,
			`.${UI_PREFIX}-resize[data-axis=row]::before{inset:0;background:linear-gradient(to right,transparent,var(--dsw-alias-label-caption) 50%,transparent) center / 100% 1px no-repeat}`,
			`[data-resizing=col],[data-resizing=col] *{cursor:col-resize}`,
			`[data-resizing=row],[data-resizing=row] *{cursor:row-resize}`,
			`.${UI_PREFIX}-quiet-scroll{--dsh-scrollbar-thumb:transparent;--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}`,
			`.${UI_PREFIX}-quiet-scroll:hover{--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2)}`,
			`.${UI_PREFIX}-quiet-scroll:focus-visible{--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2)}`,
			`html.ct-bg-on .${UI_PREFIX}-page[data-surface=canvas]{--dsw-alias-bg-base:transparent;--dsw-alias-bg-layer-1:transparent}`,
			`.${UI_PREFIX}-panel{position:relative;box-sizing:border-box;min-width:0;min-height:0;--dsh-ui-panel-bar-alpha:100%;--dsh-ui-panel-bar-width:5px;--dsh-scrollbar-width:var(--dsh-ui-panel-bar-width);--dsh-scrollbar-thumb:transparent;--dsh-scrollbar-thumb-hover:color-mix(in srgb,var(--dsw-alias-scrollbar-hover-l2) var(--dsh-ui-panel-bar-alpha),transparent)}`,
			`.${UI_PREFIX}-panel[data-bar=show]{--dsh-scrollbar-thumb:color-mix(in srgb,var(--dsw-alias-scrollbar-bg-l2) var(--dsh-ui-panel-bar-alpha),transparent)}`,
			`.${UI_PREFIX}-panel[data-scroll=none]{overflow:clip}`,
			`.${UI_PREFIX}-panel[data-scroll=both]{overflow:auto}`,
			`.${UI_PREFIX}-panel[data-scroll=x]{overflow-x:auto;overflow-y:clip}`,
			`.${UI_PREFIX}-panel[data-scroll=y]{overflow-x:clip;overflow-y:auto}`,
			`.${UI_PREFIX}-panel[data-shade]{mask-image:linear-gradient(#000,#000),linear-gradient(#000,#000),linear-gradient(#000,#000);mask-size:calc(100% - var(--dsh-ui-panel-gutter-x,0px)) calc(100% - var(--dsh-ui-panel-gutter-y,0px)),var(--dsh-ui-panel-gutter-x,0px) 100%,100% var(--dsh-ui-panel-gutter-y,0px);mask-position:0 0,right 0,0 bottom;mask-repeat:no-repeat}`,
			`.${UI_PREFIX}-panel[data-shade=y][data-shade-start]{mask-image:linear-gradient(to bottom,#0000,#000 var(--dsh-ui-panel-shade,28px)),linear-gradient(#000,#000),linear-gradient(#000,#000)}`,
			`.${UI_PREFIX}-panel[data-shade=y][data-shade-end]{mask-image:linear-gradient(to top,#0000,#000 var(--dsh-ui-panel-shade,28px)),linear-gradient(#000,#000),linear-gradient(#000,#000)}`,
			`.${UI_PREFIX}-panel[data-shade=y][data-shade-start][data-shade-end]{mask-image:linear-gradient(to bottom,#0000,#000 var(--dsh-ui-panel-shade,28px),#000 calc(100% - var(--dsh-ui-panel-shade,28px)),#0000),linear-gradient(#000,#000),linear-gradient(#000,#000)}`,
			`.${UI_PREFIX}-panel[data-shade=x][data-shade-start]{mask-image:linear-gradient(to right,#0000,#000 var(--dsh-ui-panel-shade,28px)),linear-gradient(#000,#000),linear-gradient(#000,#000)}`,
			`.${UI_PREFIX}-panel[data-shade=x][data-shade-end]{mask-image:linear-gradient(to left,#0000,#000 var(--dsh-ui-panel-shade,28px)),linear-gradient(#000,#000),linear-gradient(#000,#000)}`,
			`.${UI_PREFIX}-panel[data-shade=x][data-shade-start][data-shade-end]{mask-image:linear-gradient(to right,#0000,#000 var(--dsh-ui-panel-shade,28px),#000 calc(100% - var(--dsh-ui-panel-shade,28px)),#0000),linear-gradient(#000,#000),linear-gradient(#000,#000)}`,
			`.${UI_PREFIX}-model{display:flex;flex-direction:column;min-width:0;gap:8px}`,
			`.${UI_PREFIX}-model-field{display:flex;flex-direction:column;min-width:0}`,
			`.${UI_PREFIX}-model-trigger{anchor-name:var(--dsh-ui-model-anchor);display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;width:100%;height:36px;padding:0 10px;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:34px;text-align:left;cursor:pointer}`,
			`.${UI_PREFIX}-model-trigger:hover:not(:disabled){border-color:var(--dsw-alias-border-l3)}`,
			`.${UI_PREFIX}-model-trigger:focus-visible{outline:none;border-color:var(--dsw-alias-state-business-primary)}`,
			`.${UI_PREFIX}-model-trigger:disabled{opacity:.6;cursor:default}`,
			`.${UI_PREFIX}-model-value{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
			`.${UI_PREFIX}-model-chevron{flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary);transition:transform .12s ease}`,
			`.${UI_PREFIX}-model-chevron svg{display:block;width:14px;height:14px}`,
			`.${UI_PREFIX}-model-chevron[data-open=true]{transform:rotate(180deg)}`,
			`.${UI_PREFIX}-model-popover{position:fixed;box-sizing:border-box;display:flex;flex-direction:column;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-module-platform);box-shadow:0 12px 32px color-mix(in srgb,var(--dsw-alias-label-primary) 18%,transparent);overflow:hidden}`,
			`.${UI_PREFIX}-model-popover{position-anchor:var(--dsh-ui-model-anchor);left:anchor(left);top:calc(anchor(bottom) + var(--dsh-ui-model-gap,6px));margin:0}`,
			`.${UI_PREFIX}-model-popover[data-side=top]{top:auto;bottom:calc(anchor(top) + var(--dsh-ui-model-gap,6px))}`,
			`.${UI_PREFIX}-model-search{flex:none;display:flex;align-items:center;height:40px;padding:0 12px;border-bottom:.5px solid var(--dsw-alias-border-l4)}`,
			`.${UI_PREFIX}-model-input{box-sizing:border-box;width:100%;height:100%;padding:0;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px}`,
			`.${UI_PREFIX}-model-input::placeholder{color:var(--dsw-alias-label-tertiary)}`,
			`.${UI_PREFIX}-model-listwrap{position:relative;flex:1 1 auto;min-height:0}`,
			`.${UI_PREFIX}-model-list{height:100%;overflow-y:auto;scrollbar-width:none}`,
			`.${UI_PREFIX}-model-list::-webkit-scrollbar{display:none}`,
			`.${UI_PREFIX}-model-thumb{position:absolute;right:2px;z-index:2;width:5px;border-radius:999px;background:var(--dsw-alias-scrollbar-bg-l2);pointer-events:none}`,
			`.${UI_PREFIX}-model-row{display:flex;align-items:center;gap:2px;min-width:0}`,
			`.${UI_PREFIX}-model-row:hover{background:var(--dsw-alias-interactive-bg-hover)}`,
			`.${UI_PREFIX}-model-row[data-selected=true]{background:var(--dsw-alias-interactive-bg-active)}`,
			`.${UI_PREFIX}-model-row-name{display:flex;align-items:center;gap:6px;flex:1 1 auto;min-width:0;padding:7px 4px 7px 8px;border:0;border-radius:var(--dsw-radius-xs,4px);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:20px;text-align:left;cursor:pointer}`,
			`.${UI_PREFIX}-model-row-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
			`.${UI_PREFIX}-model-row-check{flex:none;display:inline-flex;color:var(--dsw-alias-state-business-primary)}`,
			`.${UI_PREFIX}-model-row-check svg{display:block;width:12px;height:12px}`,
			`.${UI_PREFIX}-model-row-effort{align-self:stretch;flex:none;display:inline-flex;align-items:center;gap:4px;padding:0 10px 0 8px;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;cursor:pointer}`,
			`.${UI_PREFIX}-model-row-effort:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}`,
			`.${UI_PREFIX}-model-row-arrow{display:inline-flex;align-items:center;justify-content:center}`,
			`.${UI_PREFIX}-model-row-arrow svg{display:block;width:12px;height:12px}`,
			`.${UI_PREFIX}-model-group-sticky{position:sticky;top:0;z-index:1}`,
			`.${UI_PREFIX}-model-group-head{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:7px 10px 7px 8px;border:0;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;line-height:20px;text-align:left;cursor:pointer}`,
			`.${UI_PREFIX}-model-group-arrow{flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary)}`,
			`.${UI_PREFIX}-model-group-arrow svg{display:block;width:12px;height:12px;transition:transform .12s ease}`,
			`.${UI_PREFIX}-model-group-arrow[data-open=true] svg{transform:rotate(90deg)}`,
			`.${UI_PREFIX}-model-group-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
			`.${UI_PREFIX}-model-effort-control{align-self:stretch}`,
			`.${UI_PREFIX}-model-row-name:focus-visible,.${UI_PREFIX}-model-row-effort:focus-visible,.${UI_PREFIX}-model-group-head:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}`,
			`.${UI_PREFIX}-model-rule{margin:6px 4px;border-top:.5px solid var(--dsw-alias-border-l3)}`,
			`.${UI_PREFIX}-model-empty{margin:8px 8px 10px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}`,
			`.${UI_PREFIX}-model-note{margin:0;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}`
		].join("\n");
		// ../../packages/ui/src/input.tsx
		/**
		* The shell's text field, with the one attribute its `Modal` looks for.
		*
		* `Input` is the shell's own control, so this module wraps rather than restates
		* it: the markup, the icon gutter, the focus ring and the fill all stay the
		* platform's. What it adds is a single, typed spelling of `data-modal-autofocus`.
		*
		* The attribute is how the platform's `Modal` picks the control that takes
		* initial focus (`element.querySelector('[data-modal-autofocus]')`), and it is
		* deliberately not React's `autoFocus`: React's runs before the layer stack has
		* captured the invoking control, so returning focus on close would land in the
		* wrong place. But the shell types `Input`'s props as the native input
		* attributes, and TypeScript does not admit an arbitrary `data-*` key on a
		* component whose props are an intersection — so a caller that wants the
		* attribute has to spell it in a way the type system refuses, and a plugin that
		* worked around that with its own ambient declaration would be describing an API
		* the shell does not publish.
		*
		* A named boolean is the fix: the wrapper turns it into the attribute, the
		* caller stays inside the published props, and the trick is written once.
		*/
		/**
		* Render the shell's text field.
		*
		* @param props - the field's own props and the initial-focus flag.
		* @returns the field, with `data-modal-autofocus` set when asked for.
		*/
		function Input({ modalAutofocus, ...rest }) {
			return (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Input, {
				...modalAutofocus === true ? { "data-modal-autofocus": true } : {},
				...rest
			});
		}
		// ../../packages/ui/src/panel/scrollport.tsx
		/**
		* The one scrollport behind both panel components.
		*
		* Every plugin in this repository draws the same pane twice over, and had begun
		* to draw it differently in each place: a list whose bar arrives with the
		* pointer and leaves a moment after it, and a list whose edges dissolve where
		* the content continues. The two are one element in practice — the same div is
		* the scroller, carries the bar's colour and wears the edge mask — so the
		* mechanism lives here once, and `PanelScroll` / `PanelShadow` are two spellings
		* of it with different defaults.
		*
		* Three decisions are worth stating because each one is a bug the naive version
		* has:
		*
		* 1. **The bar's visibility is written to the DOM, not held in React state.**
		*    A scroll event fires far more often than a page paints, and the answer is
		*    one attribute — `data-bar=show` — that the shared stylesheet turns into the
		*    platform's own thumb colour. A hover that re-rendered the rows is a hover
		*    that costs a frame proportional to the list (see the terminal sidebar's
		*    edge-fade effect, which made the same choice).
		*
		* 2. **The departure delay is a timer, not a CSS transition.** The platform's
		*    bar colour is a variable the global scrollbar rules read, and a variable
		*    does not interpolate: the switch is instant either way. So the delay is
		*    the only interesting part — it is what keeps the bar from blinking out
		*    while the pointer crosses a boundary — and a plain timeout states it.
		*
		* 3. **The edge shade is a mask on the scroller, not a veil painted over it.**
		*    That is the terminal sidebar's lesson: a veil in the pane's own surface
		*    colour only works while the pane *is* a surface. Over the canvas — and over
		*    a theme's wallpaper — it is a coloured band sitting on the list. A mask
		*    dissolves the rows and lets whatever is behind them through. The one thing
		*    it must not dissolve is the scrollbar, which lives inside the element's
		*    own painted box, so the mask is sized to stop short of the measured
		*    gutter.
		*/
		/** The bar's width when the caller does not choose one, in CSS pixels. */
		const BAR_WIDTH = 5;
		/** How long the bar lingers after the pointer leaves, in seconds. */
		const HIDE_DELAY = 1;
		/** How far an edge shade reaches into the pane when the caller does not say. */
		const SHADE_SIZE = 28;
		/** The most a bar may be widened to, so a typo cannot swallow the pane. */
		const BAR_WIDTH_MAX = 32;
		/** Whether a value is a direction this component can draw. */
		function readDirection(value) {
			return value === "none" || value === "x" || value === "y" || value === "both" ? value : "both";
		}
		/**
		* Read a bar opacity.
		*
		* @param value - the caller's number, in 0..1.
		* @returns the value clamped into range, or fully opaque when it is not a number.
		*/
		function readOpacity(value) {
			if (typeof value !== "number" || !Number.isFinite(value)) return 1;
			return Math.min(1, Math.max(0, value));
		}
		/**
		* Read one length in CSS pixels.
		*
		* @param value - the caller's number.
		* @param fallback - the length used when the value is missing or unusable.
		* @returns a positive length, or the fallback.
		*/
		function readLength(value, fallback) {
			if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return fallback;
			return value;
		}
		/**
		* Read the departure delay in seconds.
		*
		* Zero is legal and means the bar leaves with the pointer; a negative or
		* non-finite value falls back to the default rather than turning a timer into an
		* immediate hide through arithmetic nobody meant.
		*
		* @param value - the caller's delay, in seconds.
		* @returns a non-negative delay in seconds.
		*/
		function readDelay(value) {
			if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return HIDE_DELAY;
			return value;
		}
		/** Set a custom property only when it would change, so a scroll frame invalidates as little as possible. */
		function setVariable(element, name, value) {
			if (element.style.getPropertyValue(name) === value) return;
			element.style.setProperty(name, value);
		}
		/** Take every trace of the edge shade back out of the element. */
		function clearShade(element) {
			element.removeAttribute("data-shade-start");
			element.removeAttribute("data-shade-end");
			element.style.removeProperty(PANEL_VARS.gutterX);
			element.style.removeProperty(PANEL_VARS.gutterY);
		}
		/**
		* Read the scroller and publish what the shade rules need.
		*
		* The two attributes say which ends hide content, and the two gutter variables
		* say how wide the scrollbars are, so the mask can stop short of them. Gutter
		* variables are written even when the shade axis cannot scroll, because the
		* other axis's bar may still be present.
		*
		* @param element - the scrollport.
		* @param axis - the axis the shade runs along, or null to remove it.
		* @param direction - which axes the port is allowed to scroll on.
		*/
		function syncShade(element, axis, direction) {
			if (axis === null) {
				clearShade(element);
				return;
			}
			setVariable(element, PANEL_VARS.gutterX, `${element.offsetWidth - element.clientWidth}px`);
			setVariable(element, PANEL_VARS.gutterY, `${element.offsetHeight - element.clientHeight}px`);
			const scrollable = axis === "y" ? direction === "both" || direction === "y" : direction === "both" || direction === "x";
			const start = axis === "y" ? element.scrollTop : element.scrollLeft;
			const view = axis === "y" ? element.clientHeight : element.clientWidth;
			const total = axis === "y" ? element.scrollHeight : element.scrollWidth;
			const overflow = scrollable && total - view > 1;
			element.toggleAttribute("data-shade-start", overflow && start > 1);
			element.toggleAttribute("data-shade-end", overflow && start + view < total - 1);
		}
		/**
		* Show the bar while the pointer, the keyboard or a scroll gesture is using it.
		*
		* The bar is hidden at rest, which is the shell's own treatment for its lists: a
		* pane that keeps a permanent stripe reads as a different kind of surface. What
		* this adds over the shell's `:hover` rule is the delay — the bar stays for
		* `hideDelay` seconds after the last reason to show it goes away, so crossing a
		* boundary on the way to a row does not make it flicker.
		*
		* @param ref - the scrollport.
		* @param hideDelay - seconds to keep the bar after the last activity.
		*/
		function useBarVisibility(ref, hideDelay) {
			const delay = (0, react.useRef)(hideDelay);
			delay.current = hideDelay;
			(0, react.useEffect)(() => {
				const element = ref.current;
				if (element === null) return;
				let timer = null;
				let hovered = false;
				let focused = false;
				const clear = () => {
					if (timer === null) return;
					clearTimeout(timer);
					timer = null;
				};
				const show = () => {
					clear();
					element.setAttribute("data-bar", "show");
				};
				const hide = () => {
					clear();
					element.removeAttribute("data-bar");
				};
				/** Hide the bar once nobody is using it, after the caller's delay. */
				const settle = () => {
					if (hovered || focused) return;
					clear();
					const milliseconds = delay.current * 1e3;
					if (milliseconds <= 0) {
						hide();
						return;
					}
					timer = setTimeout(hide, milliseconds);
				};
				const enter = () => {
					hovered = true;
					show();
				};
				const leave = () => {
					hovered = false;
					settle();
				};
				const focusIn = () => {
					focused = true;
					show();
				};
				const focusOut = (event) => {
					const next = event.relatedTarget;
					if (next instanceof Node && element.contains(next)) return;
					focused = false;
					settle();
				};
				const scroll = () => {
					if (hovered || focused) return;
					show();
					settle();
				};
				element.addEventListener("pointerenter", enter);
				element.addEventListener("pointerleave", leave);
				element.addEventListener("focusin", focusIn);
				element.addEventListener("focusout", focusOut);
				element.addEventListener("scroll", scroll, { passive: true });
				return () => {
					element.removeEventListener("pointerenter", enter);
					element.removeEventListener("pointerleave", leave);
					element.removeEventListener("focusin", focusIn);
					element.removeEventListener("focusout", focusOut);
					element.removeEventListener("scroll", scroll);
					clear();
					element.removeAttribute("data-bar");
				};
			}, [ref]);
		}
		/**
		* Keep the edge shade in step with the scroller.
		*
		* Two sources are needed and neither replaces the other. `scroll` covers the
		* offset in between; `ResizeObserver` covers the box (a window resize, the
		* sidebar's first layout, a scrollbar arriving). A list that grew *without* its
		* box changing is the third case — a row was added, an empty state was replaced
		* — and it arrives as a render, so every commit re-reads too. That is the same
		* arrangement the terminal sidebar's edge fades use, and for the same reason:
		* there is no event for "the content got taller".
		*
		* @param ref - the scrollport.
		* @param axis - the axis the shade runs along, or null for a plain panel.
		* @param direction - which axes the port is allowed to scroll on.
		*/
		function useEdgeShade(ref, axis, direction) {
			const latest = (0, react.useRef)({
				axis,
				direction
			});
			latest.current = {
				axis,
				direction
			};
			(0, react.useEffect)(() => {
				const element = ref.current;
				if (element === null) return;
				let frame = null;
				const run = () => {
					frame = null;
					syncShade(element, latest.current.axis, latest.current.direction);
				};
				const schedule = () => {
					if (frame !== null) return;
					frame = window.requestAnimationFrame(run);
				};
				element.addEventListener("scroll", schedule, { passive: true });
				const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(schedule);
				observer?.observe(element);
				return () => {
					element.removeEventListener("scroll", schedule);
					if (frame !== null) window.cancelAnimationFrame(frame);
					observer?.disconnect();
					clearShade(element);
				};
			}, [ref]);
			(0, react.useLayoutEffect)(() => {
				const element = ref.current;
				if (element !== null) syncShade(element, axis, direction);
			});
		}
		/**
		* Render the shared scrollport.
		*
		* Not part of the package's public surface: a plugin picks the behaviour it
		* wants by naming `PanelScroll` or `PanelShadow`, and the props that only make
		* sense for one of them stay off the other's type.
		*/
		const Scrollport = (0, react.forwardRef)(function Scrollport(props, ref) {
			const { direction, barOpacity, barWidth, hideDelay, shadeAxis = null, shadeSize, className, style, children, ...rest } = props;
			const local = (0, react.useRef)(null);
			useBarVisibility(local, readDelay(hideDelay));
			useEdgeShade(local, shadeAxis, readDirection(direction));
			const attach = (0, react.useCallback)((node) => {
				local.current = node;
				if (typeof ref === "function") ref(node);
				else if (ref !== null) ref.current = node;
			}, [ref]);
			const variables = {
				[PANEL_VARS.barAlpha]: `${readOpacity(barOpacity) * 100}%`,
				[PANEL_VARS.barWidth]: `${Math.min(BAR_WIDTH_MAX, readLength(barWidth, BAR_WIDTH))}px`,
				...shadeAxis === null ? {} : { [PANEL_VARS.shade]: `${readLength(shadeSize, SHADE_SIZE)}px` }
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				...rest,
				ref: attach,
				className: className === void 0 || className === "" ? uiClass("panel") : `${uiClass("panel")} ${className}`,
				style: {
					...style,
					...variables
				},
				"data-scroll": readDirection(direction),
				"data-shade": shadeAxis ?? void 0,
				children
			});
		});
		// ../../packages/ui/src/panel/panel-shadow.tsx
		/**
		* A scroll container that dissolves its own edges where content continues.
		*
		* The reference is the terminal sidebar: a column of rows runs under a fixed
		* header and a fixed footer, and the eye needs one quiet signal that there is
		* more list above or below the fold. The signal is not a border and not a
		* shadow painted on the frame — both would be a line that is either always there
		* or always missing, and a static line over a list that fits is a lie. It is a
		* fade that appears only while the edge really hides something, so a list short
		* enough to fit keeps an unmarked first row.
		*
		* ## Why a mask and not a veil
		*
		* The sidebar's first implementation painted a gradient veil in the pane's own
		* surface colour over the rows. That only works while the pane *is* a surface:
		* plugin pages are transparent windows onto whatever the app has behind them —
		* the canvas colour, or a theme's wallpaper — so a veil is a coloured band
		* sitting on the list instead of dissolving it. A `mask-image` on the scroller
		* removes alpha from the rows themselves, and whatever is behind them shows
		* through, the same way the console is a window.
		*
		* The price of a mask is that it also fades the scrollbar, which lives inside
		* the element's own painted box. So the mask is sized to stop short of the
		* measured gutter, in both axes, which is what `--dsh-ui-panel-gutter-x/y` carry.
		*
		* ## Why one axis
		*
		* An edge shade is read as "this column continues", and a pane with shades on
		* both axes is a frame with four soft corners that says nothing in particular.
		* The axis is therefore a single choice, and `y` is the one most panes want: a
		* horizontal strip that overflows is usually better served by eliding its text
		* than by growing a second scroll gesture.
		*
		* The mask is not interpolatable between two gradients, so the switch is instant
		* rather than a fade-in — again the sidebar's finding, and the reason there is
		* no transition in the rules for it.
		*/
		/**
		* Render a panel whose edges dissolve while the content continues past them.
		*
		* @param props - the shade's axis and reach, the scroll behaviour, and any
		*   attribute a `div` takes.
		* @returns the scrollport element.
		*/
		const PanelShadow = (0, react.forwardRef)(function PanelShadow({ axis = "y", ...rest }, ref) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Scrollport, {
				...rest,
				ref,
				shadeAxis: axis
			});
		});
		// ../../packages/ui/src/model/types.ts
		/**
		* The key one route is stored under, so two providers cannot collide.
		*
		* The two identifiers are joined by NUL because neither a provider id nor a model
		* id can carry one, so the key splits back into exactly the two values the host
		* stored. The effort is deliberately not part of it: a row names a model, and the
		* level is chosen inside that row — two rows for the same model would make the
		* search and the folded groups say the model exists twice.
		*
		* @param route - the route to key.
		* @returns the picker value.
		*/
		function routeKey(route) {
			return `${route.provider}\u0000${route.model}`;
		}
		// ../../packages/ui/src/model/model-picker.tsx
		/**
		* The model picker every plugin with a model setting shares.
		*
		* A route is three answers — provider, model, and the reasoning level it pins —
		* so the platform's `select` cannot hold it, and each plugin that needed one had
		* written its own. This is that picker, stated once: a field showing the
		* effective route, and a popover listing the catalog with a search, provider
		* groups that fold, and a per-row level control.
		*
		* The popover is portaled to `document.body` and positioned with CSS anchor
		* positioning: a dialog's body is a scrollport, and a panel drawn inside it is
		* clipped by that scrollport, while one at the body's level never is. The
		* trigger declares `anchor-name`, the panel names the same anchor through
		* `position-anchor`, and the browser keeps the two together across scrolling and
		* resizing on its own. `useModalLayer` puts the panel on the dialog's own layer
		* stack, so Escape closes the list before the dialog, Tab stays inside the open
		* list, and focus returns to the field when the list closes.
		*
		* The panel is a fixed height rather than a box that hugs its rows: the search
		* sits above a scrolling list, and narrowing the catalog to two matches leaves
		* the surface the same size instead of flickering shorter under the pointer. Its
		* scrolling bar is drawn over the rows rather than given a gutter, so the rows
		* keep the panel's full width whether the catalog overflows or not.
		*
		* The list holds only routes that can be saved. A field with `defaultRoute` and
		* nothing stored names that route, but the list has no row for it: choosing a
		* model is the only thing the list does, and a row that unpicked one would be a
		* second, different action wearing a model's clothes.
		*/
		/** What a row's level control says when the route pins no level. */
		const DEFAULT_EFFORT = "Default";
		/** The level menu's row id for {@link DEFAULT_EFFORT}. */
		const EFFORT_DEFAULT_ID = "dsh-ui-effort-default";
		/** How tall the panel is. See the module comment for why it is fixed. */
		const PICKER_HEIGHT = 370;
		/** The shortest the overlay thumb may get, so a long catalog stays grabbable. */
		const PICKER_THUMB_MIN = 28;
		/** The gap between the field and the panel, and the panel's viewport margin. */
		const PICKER_GAP = 6;
		const PICKER_MARGIN = 12;
		/** The width the panel opens at, and the narrowest a narrow field may shrink it to. */
		const PICKER_WIDTH_INITIAL = 320;
		const PICKER_WIDTH_MIN = 280;
		/** The layer the panel sits on, and how far above the field's own layer it starts. */
		const PICKER_Z_BASE = 1e3;
		const PICKER_Z_STEP = 10;
		/**
		* Name one route the way a row names it.
		*
		* @param route - the route to name.
		* @param groups - the catalog, for display names.
		*/
		function routeLabel(route, groups) {
			const group = groups.find((entry) => entry.provider === route.provider);
			const model = group?.models.find((entry) => entry.id === route.model);
			return `${group?.name ?? route.provider} / ${model?.name ?? route.model}`;
		}
		/**
		* The level one route pins, as the row's control spells it.
		*
		* @param route - the route to read.
		*/
		function effortOf(route) {
			return route?.reasoningEffort ?? DEFAULT_EFFORT;
		}
		/**
		* Render the shared model picker.
		*
		* @param props - the catalog, the stored route, and the callbacks.
		* @returns the field and, while open, its portaled panel.
		*/
		function ModelPicker(props) {
			const { labels, groups, value, defaultRoute = null, onChange, onReadEfforts, disabled = false, id } = props;
			const generatedId = (0, react.useId)();
			const fieldId = id ?? `${generatedId}-field`;
			const pickerId = `${generatedId}-picker`;
			const anchorStyle = { "--dsh-ui-model-anchor": `--dsh-ui-model-${generatedId.replaceAll(":", "")}` };
			const fieldRef = (0, react.useRef)(null);
			const panelRef = (0, react.useRef)(null);
			const listRef = (0, react.useRef)(null);
			const thumbRef = (0, react.useRef)(null);
			/** Model keys whose level list has been asked for, so one row asks once. */
			const effortsAsked = (0, react.useRef)(/* @__PURE__ */ new Set());
			const [open, setOpen] = (0, react.useState)(false);
			const [query, setQuery] = (0, react.useState)("");
			const [collapsed, setCollapsed] = (0, react.useState)([]);
			const [effortOpen, setEffortOpen] = (0, react.useState)(null);
			const [effortLists, setEffortLists] = (0, react.useState)({});
			const [effortFailures, setEffortFailures] = (0, react.useState)([]);
			const [effortLoading, setEffortLoading] = (0, react.useState)([]);
			const [layout, setLayout] = (0, react.useState)({
				width: PICKER_WIDTH_INITIAL,
				zIndex: 1010,
				side: "bottom"
			});
			/**
			* Close the panel and forget what was typed into it.
			*
			* Stable because the layer hook takes it in its own effect dependencies: a
			* fresh function per keystroke would re-register the panel's layer on every
			* render.
			*/
			const close = (0, react.useCallback)(() => {
				setOpen(false);
				setQuery("");
				setEffortOpen(null);
			}, []);
			(0, react.useEffect)(() => {
				effortsAsked.current.clear();
				setEffortLists({});
				setEffortFailures([]);
				setEffortLoading([]);
			}, [groups]);
			/**
			* Place the overlay thumb over the rows.
			*
			* The list hides its native bar because the platform's scrollbars are real
			* width: those pixels came out of the rows' right edge, leaving a provider
			* band short of the panel's edge. The thumb drawn here is the same bar overlaid
			* on the rows' own padding, so the layout is one width whether the catalog
			* overflows or not.
			*
			* The result is written straight to the element rather than kept in state. The
			* thumb is a pure function of the list's geometry, and a state copy would have
			* to be re-measured after the render that write itself causes — a scrollport
			* whose content and viewport shrink by different amounts can then answer with
			* different numbers on each pass, and a layout effect that sets state on every
			* render loops until React gives up.
			*/
			const measureThumb = (0, react.useCallback)(() => {
				const list = listRef.current;
				const thumb = thumbRef.current;
				if (list === null || thumb === null) return;
				const { scrollTop, scrollHeight, clientHeight } = list;
				if (scrollHeight <= clientHeight + 1) {
					if (thumb.style.display !== "none") thumb.style.display = "none";
					return;
				}
				const height = Math.max(PICKER_THUMB_MIN, Math.round(clientHeight / scrollHeight * clientHeight));
				const top = Math.round(scrollTop / (scrollHeight - clientHeight) * (clientHeight - height));
				thumb.style.display = "";
				thumb.style.top = `${top}px`;
				thumb.style.height = `${height}px`;
			}, []);
			(0, react.useLayoutEffect)(() => {
				if (!open) return;
				measureThumb();
				window.addEventListener("resize", measureThumb);
				return () => window.removeEventListener("resize", measureThumb);
			}, [
				open,
				measureThumb,
				query,
				collapsed,
				groups
			]);
			(0, react.useLayoutEffect)(() => {
				if (!open) return;
				const measure = () => {
					const trigger = fieldRef.current;
					if (trigger === null) return;
					const rect = trigger.getBoundingClientRect();
					const width = Math.max(PICKER_WIDTH_MIN, Math.min(rect.width, window.innerWidth - 24));
					const below = window.innerHeight - rect.bottom - PICKER_GAP - PICKER_MARGIN;
					const above = rect.top - PICKER_GAP - PICKER_MARGIN;
					const openUp = below < PICKER_HEIGHT && above > below;
					let layer = 0;
					for (let node = trigger.parentElement; node !== null && node !== document.body; node = node.parentElement) {
						const value = Number(window.getComputedStyle(node).zIndex);
						if (Number.isFinite(value)) layer = Math.max(layer, value);
					}
					const next = {
						width,
						zIndex: Math.max(layer + PICKER_Z_STEP, PICKER_Z_BASE),
						side: openUp ? "top" : "bottom"
					};
					setLayout((current) => current.width === next.width && current.zIndex === next.zIndex && current.side === next.side ? current : next);
				};
				measure();
				const followScroll = (event) => {
					if (event.target instanceof Node && panelRef.current?.contains(event.target) === true) return;
					measure();
				};
				window.addEventListener("resize", measure);
				window.addEventListener("scroll", followScroll, true);
				return () => {
					window.removeEventListener("resize", measure);
					window.removeEventListener("scroll", followScroll, true);
				};
			}, [open]);
			(0, _deepseek_ai_dsh_client_ui_primitives.useModalLayer)(panelRef, open, close);
			/**
			* Close the panel on a click anywhere but the field, the panel, or a menu row.
			*
			* The platform's outside-pointer rule is restated here because the level
			* control's menu is portaled to the body — a list inside the panel's
			* scrollport would be clipped — and that portaled list is outside both the
			* field and the panel by the platform's test. A level's click would then close
			* the panel before the row could record it. Menu rows are the panel's own
			* business, so they count as inside.
			*/
			(0, react.useEffect)(() => {
				if (!open) return;
				const dismiss = (event) => {
					const target = event.target;
					if (!(target instanceof Node)) return;
					if (fieldRef.current?.contains(target) === true) return;
					if (panelRef.current?.contains(target) === true) return;
					if (target instanceof Element && target.closest("[role=\"menu\"]") !== null) return;
					close();
				};
				document.addEventListener("pointerdown", dismiss);
				return () => document.removeEventListener("pointerdown", dismiss);
			}, [close, open]);
			const knownRoutes = new Set(groups.flatMap((group) => group.models.map((model) => routeKey({
				provider: group.provider,
				model: model.id
			}))));
			const staleRoute = value !== null && !knownRoutes.has(routeKey(value)) ? value : null;
			const effective = value ?? defaultRoute;
			const triggerLabel = effective === null ? labels.unknown : `${routeLabel(effective, groups)} / ${effortOf(effective)}`;
			const needle = query.trim().toLowerCase();
			const matches = (text) => text.toLowerCase().includes(needle);
			const visibleGroups = needle === "" ? groups : groups.map((group) => {
				const models = matches(group.name) || matches(group.provider) ? group.models : group.models.filter((model) => matches(model.name) || matches(model.id));
				return {
					...group,
					models
				};
			}).filter((group) => group.models.length > 0);
			const staleVisible = staleRoute !== null && (needle === "" || matches(routeLabel(staleRoute, groups)));
			const choose = (0, react.useCallback)((next) => {
				onChange(next);
				close();
			}, [close, onChange]);
			/** Fold one provider's models away, or bring them back. */
			const toggleGroup = (provider) => {
				setCollapsed((current) => current.includes(provider) ? current.filter((entry) => entry !== provider) : [...current, provider]);
			};
			/**
			* Read one row's level list, once per model.
			*
			* The list is adapter metadata and has to be resolved per model, so it is read
			* when the row's control is opened rather than with the catalog. A failed read
			* is kept beside its row and shown there: it is not the page's failure, and the
			* row must not pretend the model offers no level.
			*/
			const loadEfforts = (route) => {
				if (onReadEfforts === void 0) return;
				const key = routeKey(route);
				if (effortsAsked.current.has(key)) return;
				effortsAsked.current.add(key);
				setEffortLoading((current) => [...current, key]);
				onReadEfforts(route).then((result) => {
					setEffortLoading((current) => current.filter((entry) => entry !== key));
					if (result?.ok === true) {
						const efforts = Array.isArray(result.efforts) ? result.efforts.filter((effort) => typeof effort === "string" && effort !== "") : [];
						setEffortLists((current) => ({
							...current,
							[key]: efforts
						}));
						return;
					}
					setEffortLists((current) => ({
						...current,
						[key]: []
					}));
					setEffortFailures((current) => current.includes(key) ? current : [...current, key]);
				});
			};
			/** Open one row's level control, or close it when it is already open. */
			const toggleEfforts = (route) => {
				const key = routeKey(route);
				if (effortOpen === key) {
					setEffortOpen(null);
					return;
				}
				setEffortOpen(key);
				loadEfforts(route);
			};
			/**
			* Draw one model row and the level control that row owns.
			*
			* The two are separate controls rather than one: naming a model is not naming a
			* level, and a reader who wants `high` should not have to reopen the list after
			* choosing the model. The row shows the level its route currently pins, and the
			* control opens the adapter's levels in the platform's `Menu` — a short list of
			* named levels is what a menu is, and its portal keeps it from being clipped by
			* the panel's scrollport.
			*/
			const renderRouteRow = (route, label, chosen) => {
				const key = routeKey(route);
				const pinned = chosen && value !== null ? value.reasoningEffort ?? null : null;
				const levelOpen = effortOpen === key;
				const efforts = effortLists[key] ?? [];
				const orphan = pinned !== null && !efforts.includes(pinned) ? [pinned] : [];
				const items = [{
					id: EFFORT_DEFAULT_ID,
					label: DEFAULT_EFFORT
				}];
				if (effortLoading.includes(key)) items.push({
					type: "label",
					id: `${key}-loading`,
					text: labels.effortLoading
				});
				else if (effortFailures.includes(key)) items.push({
					type: "label",
					id: `${key}-failed`,
					text: labels.effortFailed
				});
				for (const effort of [...efforts, ...orphan]) items.push({
					id: effort,
					label: effort
				});
				const closeEfforts = () => {
					setEffortOpen((current) => current === key ? null : current);
				};
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ui-model-row",
					"data-selected": chosen,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dsh-ui-model-row-name",
						"aria-pressed": chosen,
						onClick: () => choose(route),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ui-model-row-text",
							children: label
						}), chosen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ui-model-row-check",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheck, {})
						}) : null]
					}), onReadEfforts === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
						open: levelOpen,
						className: "dsh-ui-model-effort-control",
						anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dsh-ui-model-row-effort",
							"aria-haspopup": "menu",
							"aria-expanded": levelOpen,
							"aria-label": labels.effort.replace("{effort}", pinned ?? DEFAULT_EFFORT),
							onClick: () => toggleEfforts(route),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: pinned ?? DEFAULT_EFFORT }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ui-model-row-arrow",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDown, {})
							})]
						}),
						items,
						selectedId: pinned ?? EFFORT_DEFAULT_ID,
						onSelect: (selected) => {
							closeEfforts();
							choose(selected === EFFORT_DEFAULT_ID ? {
								provider: route.provider,
								model: route.model
							} : {
								provider: route.provider,
								model: route.model,
								reasoningEffort: selected
							});
						},
						onClose: closeEfforts,
						align: "end",
						side: "bottom",
						portal: true
					})]
				}, key);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ui-model",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ui-model-field",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							ref: fieldRef,
							id: fieldId,
							type: "button",
							className: "dsh-ui-model-trigger",
							style: anchorStyle,
							"aria-expanded": open,
							"aria-controls": open ? pickerId : void 0,
							"aria-haspopup": "listbox",
							disabled,
							onClick: () => {
								setOpen((current) => !current);
								setQuery("");
								setEffortOpen(null);
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ui-model-value",
								children: triggerLabel
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ui-model-chevron",
								"data-open": open,
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDown, {})
							})]
						})
					}),
					open ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						id: pickerId,
						ref: panelRef,
						className: "dsh-ui-model-popover",
						role: "group",
						"aria-label": labels.label,
						"data-side": layout.side,
						style: {
							...anchorStyle,
							"--dsh-ui-model-gap": `${PICKER_GAP}px`,
							width: layout.width,
							height: PICKER_HEIGHT,
							zIndex: layout.zIndex
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-ui-model-search",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "text",
								className: "dsh-ui-model-input",
								value: query,
								placeholder: labels.search,
								"aria-label": labels.search,
								spellCheck: false,
								onChange: (event) => setQuery(event.target.value)
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ui-model-listwrap",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ui-model-list",
								ref: listRef,
								onScroll: measureThumb,
								children: [
									staleVisible && staleRoute !== null ? renderRouteRow(staleRoute, labels.unavailable.replace("{route}", routeLabel(staleRoute, groups)), true) : null,
									staleVisible ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsh-ui-model-rule",
										role: "presentation"
									}) : null,
									visibleGroups.map((group) => {
										const expanded = needle !== "" || !collapsed.includes(group.provider);
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dsh-ui-model-group",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "dsh-ui-model-group-sticky",
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "dsh-ui-model-group-head",
													"aria-expanded": expanded,
													onClick: () => toggleGroup(group.provider),
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dsh-ui-model-group-name",
														children: group.name
													}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dsh-ui-model-group-arrow",
														"data-open": expanded,
														"aria-hidden": "true",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRight, {})
													})]
												})
											}), expanded ? group.models.map((option) => renderRouteRow({
												provider: group.provider,
												model: option.id
											}, option.name, value !== null && routeKey(value) === routeKey({
												provider: group.provider,
												model: option.id
											}))) : null]
										}, group.provider);
									}),
									!staleVisible && visibleGroups.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dsh-ui-model-empty",
										children: labels.searchEmpty
									}) : null
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								ref: thumbRef,
								className: "dsh-ui-model-thumb",
								"aria-hidden": "true"
							})]
						})]
					}), document.body) : null,
					groups.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ui-model-note",
						children: labels.empty
					}) : null
				]
			});
		}
		// src/client/preferences.ts
		/**
		* The reader's own reading preferences, and where they are remembered.
		*
		* They live in `localStorage` rather than on the Host: they are a property of
		* this reader on this machine, not of a book, and a preference that failed to
		* save should not stop a book from opening.
		*
		* The page colour used to live here too. It is gone with the page surface: the
		* reading view is transparent so a theme wallpaper shows through, which leaves
		* only the values that still describe the text itself.
		*/
		/** Every mode, in the order the bar offers them. */
		const TRANSLATION_MODES = [
			"only",
			"original",
			"both"
		];
		/** Where the reader's preferences are remembered. */
		const PREFERENCES_KEY = "dsh.cool-reader.preferences.v1";
		/** Font sizes the two controls step through, in px. */
		const FONT_SIZES = [
			15,
			16,
			17,
			18,
			20,
			22,
			25
		];
		/** Line heights the control steps through. */
		const LINE_HEIGHTS = [
			1.6,
			1.75,
			1.85,
			2,
			2.15
		];
		/** The defaults a first-time reader gets. */
		const DEFAULT_PREFERENCES = {
			fontSize: 17,
			lineHeight: 1.85,
			hideTitles: false,
			focusReading: false,
			translateReading: false,
			translationLanguage: "",
			translationMode: "both"
		};
		/** Read the stored preferences, falling back to the defaults on anything odd. */
		function readPreferences() {
			try {
				const raw = localStorage.getItem(PREFERENCES_KEY);
				if (raw === null) return { ...DEFAULT_PREFERENCES };
				const parsed = JSON.parse(raw);
				return {
					fontSize: typeof parsed.fontSize === "number" && FONT_SIZES.includes(parsed.fontSize) ? parsed.fontSize : DEFAULT_PREFERENCES.fontSize,
					lineHeight: typeof parsed.lineHeight === "number" && LINE_HEIGHTS.includes(parsed.lineHeight) ? parsed.lineHeight : DEFAULT_PREFERENCES.lineHeight,
					hideTitles: parsed.hideTitles === true,
					focusReading: parsed.focusReading === true,
					translateReading: parsed.translateReading === true,
					translationLanguage: typeof parsed.translationLanguage === "string" ? parsed.translationLanguage.trim().slice(0, 60) : DEFAULT_PREFERENCES.translationLanguage,
					translationMode: TRANSLATION_MODES.includes(parsed.translationMode) ? parsed.translationMode : DEFAULT_PREFERENCES.translationMode
				};
			} catch {
				return { ...DEFAULT_PREFERENCES };
			}
		}
		/**
		* Remember the preferences.
		*
		* Storage is written on every change rather than on unmount, so a closed tab
		* keeps the last choice; a full or disabled storage keeps the preference for
		* this mount and gives it up on reload rather than breaking reading.
		*/
		function writePreferences(preferences) {
			try {
				localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
			} catch {}
		}
		// src/client/resume.ts
		/**
		* Which book the Reader was last showing.
		*
		* The panel is unmounted whenever the reader switches to another page, so this
		* is the one piece of the page's own state that has to be written down: where
		* they were *inside* a book is the Host's record (see `ReadingProgress`), but
		* *which* book was open is a property of this reader on this machine.
		*
		* It lives in `localStorage` for the same reason the preferences do, and under
		* the same rule: a write that fails costs the restore, never a book.
		*/
		/** Where the open book's id is remembered. */
		const OPEN_BOOK_KEY = "dsh.cool-reader.open-book.v1";
		/** The book the Reader was last showing, or null when it was showing the shelf. */
		function readOpenBookId() {
			try {
				const raw = localStorage.getItem(OPEN_BOOK_KEY);
				return raw === null || raw === "" ? null : raw;
			} catch {
				return null;
			}
		}
		/** Remember the book that is open, or null once the shelf is what is showing. */
		function writeOpenBookId(id) {
			try {
				if (id === null) localStorage.removeItem(OPEN_BOOK_KEY);
				else localStorage.setItem(OPEN_BOOK_KEY, id);
			} catch {}
		}
		// src/client/links.ts
		/** Schemes that leave the app rather than addressing its own document. */
		const EXTERNAL_SCHEMES = /* @__PURE__ */ new Set([
			"http:",
			"https:",
			"mailto:"
		]);
		/** Gap left above a fragment's element, in CSS pixels, matching the restore. */
		const FRAGMENT_MARGIN = 8;
		/** The scheme of an absolute address, with its colon, or null for a relative one. */
		function schemeOf(href) {
			const match = /^([a-z][a-z0-9+.-]*):/iu.exec(href);
			return match === null ? null : `${(match[1] ?? "").toLowerCase()}:`;
		}
		/**
		* Scroll the reading pane so the element named by a fragment sits at its top.
		*
		* The ids this looks for are the publisher's own (`filepos573029`), which the
		* sanitizer keeps on every allowed tag. A fragment nothing in the chapter
		* carries is ignored.
		*
		* @param page - the element holding the chapter's markup.
		* @param scroller - the pane that scrolls it.
		* @param fragment - the id, with any `#` removed and still percent-encoded.
		*/
		function scrollToFragment(page, scroller, fragment) {
			let id = fragment;
			try {
				id = decodeURIComponent(fragment);
			} catch {}
			if (id === "") {
				scroller.scrollTop = 0;
				return;
			}
			const element = [...page.querySelectorAll("[id]")].find((node) => node.id === id);
			if (element === void 0) return;
			const base = scroller.getBoundingClientRect();
			scroller.scrollTop += element.getBoundingClientRect().top - base.top - FRAGMENT_MARGIN;
		}
		/** Whether an event's target is a link inside the rendered chapter. */
		function isBookLink(event, page) {
			if (page === null) return false;
			const target = event.target;
			if (!(target instanceof Element)) return false;
			const anchor = target.closest("a");
			return anchor !== null && page.contains(anchor);
		}
		/**
		* Swallow a middle click on a link inside the rendered chapter.
		*
		* A middle click never fires `click`, so {@link followBookLink} cannot see it,
		* and the browser's own answer is a new tab on an address this app does not
		* serve. There is nothing useful to do with one, so it does nothing.
		*/
		function blockBookAuxClick(event, page) {
			if (event.defaultPrevented || !isBookLink(event, page)) return;
			event.preventDefault();
		}
		/**
		* Handle a pointer activation of a link inside the rendered chapter.
		*
		* @param event - the click, from React or from the DOM.
		* @param page - the element holding the chapter's markup.
		* @param scroller - the pane that scrolls it.
		* @param onChapter - loads another chapter, optionally at a fragment.
		*/
		function followBookLink(event, page, scroller, onChapter) {
			if (page === null || event.defaultPrevented || !isBookLink(event, page)) return;
			const anchor = event.target.closest("a");
			event.preventDefault();
			const chapter = Number.parseInt(anchor.getAttribute("data-dsh-chapter") ?? "", 10);
			const href = (anchor.getAttribute("href") ?? "").trim();
			const hash = href.indexOf("#");
			const fragment = href.startsWith("#") ? href.slice(1) : hash >= 0 ? href.slice(hash + 1) : "";
			if (Number.isInteger(chapter)) {
				onChapter(chapter, fragment);
				return;
			}
			if (href === "" || href === "#") {
				if (scroller !== null) scroller.scrollTop = 0;
				return;
			}
			const scheme = schemeOf(href);
			if (scheme === null) {
				if (hash >= 0 && scroller !== null) scrollToFragment(page, scroller, fragment);
				return;
			}
			if (!EXTERNAL_SCHEMES.has(scheme)) return;
			window.open(href, "_blank", "noopener,noreferrer");
		}
		// src/client/styles.ts
		/**
		* Package-owned stylesheet for the Reader panel.
		*
		* Two jobs live here.
		*
		* 1. The library page: the shelf, its search, and the empty states. Every chrome
		*    colour is a `--dsw-*` theme token, so the tab follows the active light or
		*    dark appearance — including third-party theme presets — instead of forcing
		*    a palette of its own.
		*
		* 2. The reading view: one centred measure of prose with no surface under it, and
		*    every control in one capsule floating over the bottom edge. The page paints
		*    nothing, so a theme wallpaper shows through the chapter itself; that is why
		*    there is no page colour to pick any more, and why the controls had to
		*    become a dark capsule — a themed control that inherited the wallpaper's
		*    brightness could not stay legible over a photograph.
		*
		* The capsule's own ink is the one literal colour in this sheet, and it is
		* deliberate: it is a *dark* surface in both appearances, which is what makes it
		* read over any wallpaper. The rest of its values are derived from that ink, so
		* the hover, the divider and the progress track cannot drift from it.
		*/
		/** Class the Reader View renders on its root; the stylesheet's only anchor. */
		const READER_ROOT_CLASS = "dsh-cr-root";
		/** The reading column's own class, where the page typography applies. */
		const PAGE_CLASS = "dsh-cr-page";
		/**
		* CSS rules, one selector per line.
		*
		* The reader's own prefix is `dsh-cr-`; nothing here reuses a shell class name,
		* so a shell restyle cannot silently change this page.
		*/
		const READER_CSS = [
			`.${READER_ROOT_CLASS}{--dsh-cr-mark:var(--dsw-alias-brand-primary);--dsh-cr-focus:var(--dsw-alias-brand-primary);--dsh-cr-highlight:var(--dsw-alias-state-warn-primary);--dsh-cr-cover-radius:7px;--dsh-cr-cover-serif:'Songti SC','Noto Serif SC','Source Han Serif SC',STSong,SimSun,Georgia,serif;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:transparent;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}`,
			"html.ct-bg-on .dsh-cr-root{--dsh-cr-mark:currentColor;--dsh-cr-focus:currentColor}",
			`.${READER_ROOT_CLASS} .dsh-cr-column{box-sizing:border-box;width:100%;max-width:1080px;margin:0 auto;padding:0 clamp(20px,5vw,48px)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:26px 18px;padding:4px 0 56px;align-content:start}`,
			`.${READER_ROOT_CLASS} .dsh-cr-card{display:flex;flex-direction:column;gap:6px;min-width:0;cursor:pointer;border:0;background:none;padding:0;text-align:left;color:inherit;font:inherit}`,
			`.${READER_ROOT_CLASS} .dsh-cr-card:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:4px;border-radius:6px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover{position:relative;box-sizing:border-box;aspect-ratio:2/3;border-radius:var(--dsh-cr-cover-radius);overflow:hidden;background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-shadow-lv1)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover img{width:100%;height:100%;object-fit:cover;display:block}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover-tag{position:absolute;right:6px;bottom:6px;z-index:4;display:inline-flex;pointer-events:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover-tag > *{padding:0 5px;font-size:10px;line-height:15px;white-space:nowrap;font-variant-numeric:tabular-nums;box-shadow:0 0 0 .5px var(--dsw-alias-bg-layer-3)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover-wrap{position:relative}`,
			`.${READER_ROOT_CLASS} .dsh-cr-menu{position:absolute;top:6px;right:6px;z-index:5;display:inline-flex}`,
			`.${READER_ROOT_CLASS} .dsh-cr-more{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:color-mix(in srgb,#000 52%,transparent);color:color-mix(in srgb,#fff 100%,transparent);cursor:pointer;opacity:0;transition:opacity .12s ease-out}`,
			`.${READER_ROOT_CLASS} .dsh-cr-card:hover .dsh-cr-more,.${READER_ROOT_CLASS} .dsh-cr-card:focus-within .dsh-cr-more,.${READER_ROOT_CLASS} .dsh-cr-more[aria-expanded='true']{opacity:1}`,
			`.${READER_ROOT_CLASS} .dsh-cr-more:focus-visible{opacity:1;outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}`,
			"@media (hover:none){",
			`.${READER_ROOT_CLASS} .dsh-cr-more{opacity:1}`,
			"}",
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback]{--dsh-cr-cloth:var(--dsw-alias-label-tertiary);--dsh-cr-board:var(--dsw-alias-bg-module-platform);background:linear-gradient(157deg,color-mix(in srgb,var(--dsh-cr-cloth) 26%,var(--dsh-cr-board)),color-mix(in srgb,var(--dsh-cr-cloth) 34%,var(--dsh-cr-board)))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback]::before{content:"";position:absolute;inset:0 auto 0 0;width:10px;z-index:1;background:color-mix(in srgb,var(--dsh-cr-cloth) 58%,var(--dsh-cr-board));box-shadow:inset -1px 0 0 color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent),inset 1px 0 0 color-mix(in srgb,#fff 16%,transparent)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback]::after{content:"";position:absolute;inset:7px 7px 7px 17px;z-index:2;border-radius:2px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 11%,transparent);pointer-events:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-body{position:absolute;inset:7px 7px 7px 17px;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:11px 9px 15px;text-align:center}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-title{font-family:var(--dsh-cr-cover-serif);font-size:11.5px;line-height:1.55;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-rule{width:13px;height:1px;flex:none;background:color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-cover[data-fallback] .dsh-cr-cover-author{max-width:100%;font-size:9px;line-height:1.25;letter-spacing:.03em;color:color-mix(in srgb,var(--dsw-alias-label-primary) 66%,transparent);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}`,
			`.${READER_ROOT_CLASS} .dsh-cr-card-title{margin-top:8px;font-size:12.5px;line-height:1.45;font-weight:500;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis;word-break:break-word;min-height:calc(1.45em * 2)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-header{box-sizing:border-box;padding:34px 0 18px;flex:0 0 auto}`,
			`[data-platform='darwin'] .${READER_ROOT_CLASS} .dsh-cr-header{padding-top:calc(34px + var(--dsh-frame-top-clearance,0px))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-page-title{margin:0;font-size:30px;line-height:1.2;font-weight:650;letter-spacing:-.02em;color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-page-sub{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toolbar{display:flex;align-items:center;gap:10px;margin-top:20px;flex-wrap:wrap}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toolbar-actions{display:flex;align-items:center;gap:10px;margin-left:auto}`,
			`.${READER_ROOT_CLASS} .dsh-cr-settings-button{width:36px;padding:0;color:var(--dsw-alias-label-secondary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-settings-button:hover:not(:disabled){color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-settings-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-shelf-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:14px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-shelf-count{font-variant-numeric:tabular-nums;opacity:.62}`,
			`.${READER_ROOT_CLASS} .dsh-cr-search{display:flex;align-items:center;flex:1 1 260px;min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-search-field{box-sizing:border-box;display:flex;width:100%;flex:1 1 auto;min-width:0;height:36px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-search-field input::-webkit-search-cancel-button,`,
			`.${READER_ROOT_CLASS} .dsh-cr-search-field input::-webkit-search-decoration{-webkit-appearance:none;appearance:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:40px 24px;text-align:center}`,
			`.${READER_ROOT_CLASS} .dsh-cr-empty-title{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-empty-body{font-size:12.5px;color:var(--dsw-alias-label-caption);max-width:34em;line-height:1.6}`,
			`.${READER_ROOT_CLASS} .dsh-cr-formats{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin-top:6px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-formats-label{font-size:11.5px;letter-spacing:.02em;color:var(--dsw-alias-label-caption)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-drop{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;border:2px dashed var(--dsw-alias-brand-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 82%,transparent);font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);pointer-events:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-result[data-status=failed]{color:var(--dsw-alias-state-error-primary)}`,
			".dsh-cr-edit-dialog{width:min(520px,100%)}",
			".dsh-cr-root.dsh-cr-edit-scope{display:block;width:auto;height:auto;min-height:0;overflow:visible;font-size:inherit;line-height:inherit}",
			".dsh-cr-edit{display:flex;flex-direction:column;gap:18px}",
			".dsh-cr-edit-cover{display:flex;flex-direction:column;align-items:center;gap:10px}",
			".dsh-cr-edit-art{display:block;box-sizing:border-box;width:148px;padding:8px;border:1px dashed var(--dsw-alias-border-l3);border-radius:calc(var(--dsh-cr-cover-radius) + 4px);background:transparent;color:inherit;font:inherit;cursor:pointer;transition:border-color .12s ease-out,background-color .12s ease-out}",
			".dsh-cr-edit-art:hover,.dsh-cr-edit-art:focus-visible,.dsh-cr-edit-art[data-drop]{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent)}",
			".dsh-cr-edit-art:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
			".dsh-cr-edit-art:hover .dsh-cr-cover,.dsh-cr-edit-art:focus-visible .dsh-cr-cover{box-shadow:var(--dsw-shadow-lv2)}",
			".dsh-cr-edit-cover-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}",
			".dsh-cr-edit-fields{display:flex;flex-direction:column;min-width:0}",
			".dsh-cr-edit-label{margin:0 0 6px;font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary)}",
			".dsh-cr-edit-input{margin-bottom:14px}",
			".dsh-cr-edit-hint{margin:-8px 0 12px;font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}",
			".dsh-cr-edit-problem{margin:0 0 12px;padding:8px 10px;border-radius:6px;font-size:12px;line-height:1.55;color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}",
			".dsh-cr-settings-dialog{width:min(600px,100%)}",
			".dsh-cr-settings{display:flex;flex-direction:column}",
			".dsh-cr-settings-section{display:flex;flex-direction:column;gap:6px;min-width:0;padding:16px 0}",
			".dsh-cr-settings-section:first-child{padding-top:0}",
			".dsh-cr-settings-section:last-child{padding-bottom:0}",
			".dsh-cr-settings-section+.dsh-cr-settings-section{border-top:.5px solid var(--dsw-alias-border-l3)}",
			".dsh-cr-settings-row{display:flex;align-items:center;justify-content:space-between;gap:20px;min-width:0}",
			".dsh-cr-settings-controls{display:flex;align-items:center;flex:none;gap:8px}",
			".dsh-cr-settings-copy{display:flex;flex-direction:column;gap:2px;min-width:0}",
			".dsh-cr-settings-label{font-size:13px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-primary)}",
			".dsh-cr-settings-hint{margin:0;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-tertiary)}",
			".dsh-cr-settings-field{box-sizing:border-box;width:200px;flex:none}",
			".dsh-cr-settings-actions{display:flex;align-items:center;flex:none;flex-wrap:wrap;justify-content:flex-end;gap:8px}",
			"@media (max-width:520px){",
			".dsh-cr-settings-row-wrap{flex-wrap:wrap;row-gap:10px}",
			".dsh-cr-settings-row-wrap>.dsh-cr-settings-controls,",
			".dsh-cr-settings-row-wrap>.dsh-cr-settings-actions{flex:1 1 100%}",
			".dsh-cr-settings-field{width:100%}",
			"}",
			".dsh-cr-settings-notice{display:flex;align-items:flex-start;gap:6px;margin:2px 0 0;padding:8px 10px;border-radius:6px;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}",
			".dsh-cr-settings-notice-glyph{flex:none;display:inline-flex;margin-top:1px;color:var(--dsw-alias-state-success-primary)}",
			".dsh-cr-settings-notice[data-tone=success]{color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 62%,var(--dsw-alias-label-primary));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent)}",
			".dsh-cr-settings-notice[data-tone=bad]{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}",
			".dsh-cr-settings-notice[data-tone=bad] .dsh-cr-settings-notice-glyph{color:inherit}",
			`.${READER_ROOT_CLASS} .dsh-cr-reader{container-type:inline-size;--dsh-cr-measure:38em;--dsh-cr-dock-ink:color-mix(in srgb,#fff 88%,transparent);--dsh-cr-dock-ink-strong:color-mix(in srgb,#fff 99%,transparent);--dsh-cr-dock-ink-dim:color-mix(in srgb,#fff 62%,transparent);--dsh-cr-dock-wash:color-mix(in srgb,#fff 13%,transparent);--dsh-cr-dock-wash-strong:color-mix(in srgb,#fff 21%,transparent);--dsh-cr-dock-line:color-mix(in srgb,#fff 16%,transparent);--dsh-cr-dock-track:color-mix(in srgb,#fff 22%,transparent);--dsh-cr-dock-fill:color-mix(in srgb,#0d0e12 80%,transparent);position:relative;display:flex;flex:1 1 auto;flex-direction:column;min-width:0;min-height:0;overflow:hidden}`,
			`.${READER_ROOT_CLASS} .dsh-cr-reading{flex:1 1 auto;min-width:0;min-height:0;scrollbar-gutter:stable both-edges}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS}{box-sizing:border-box;max-width:var(--dsh-cr-measure);margin:0 auto;padding:calc(max(40px,clamp(40px,7vh,88px)) + var(--dsh-frame-top-clearance,0px)) 24px calc(132px + clamp(24px,5vh,56px));font-size:var(--dsh-cr-font-size,17px);line-height:var(--dsh-cr-line-height,1.85);color:var(--dsw-alias-label-primary);background:transparent;text-align:justify;word-break:break-word}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} a{color:var(--dsw-alias-brand-primary)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-chapter-title{margin:0 0 .9em;font-size:1.62em;line-height:1.35;font-weight:650;letter-spacing:-.01em;text-align:start;text-indent:0;color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-book-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .9em;margin:0 0 calc(var(--dsh-cr-font-size,17px) * 1.5);font-size:clamp(11px,.72em,14px);line-height:1.5;letter-spacing:.02em;text-indent:0;text-align:start;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-book-head-title{font-weight:500;overflow-wrap:anywhere}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-book-head-author{overflow-wrap:anywhere}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} p{margin:0 0 calc(var(--dsh-cr-font-size,17px) * .9);text-indent:2em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} h1+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} h2+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} h3+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} blockquote+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} hr+p,.${READER_ROOT_CLASS} .${PAGE_CLASS} figure+p{text-indent:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-chapter-title+* > p:first-child{text-indent:0}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} h1,.${READER_ROOT_CLASS} .${PAGE_CLASS} h2,.${READER_ROOT_CLASS} .${PAGE_CLASS} h3,.${READER_ROOT_CLASS} .${PAGE_CLASS} h4,.${READER_ROOT_CLASS} .${PAGE_CLASS} h5,.${READER_ROOT_CLASS} .${PAGE_CLASS} h6{line-height:1.45;font-weight:600;margin:1.6em 0 .7em;text-indent:0;text-align:start}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} h1{font-size:1.45em;margin-top:.2em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} h2{font-size:1.28em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} h3{font-size:1.14em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} h4,.${READER_ROOT_CLASS} .${PAGE_CLASS} h5,.${READER_ROOT_CLASS} .${PAGE_CLASS} h6{font-size:1em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} blockquote{margin:1.2em 0;padding:0 0 0 1em;border-left:2px solid color-mix(in srgb,var(--dsw-alias-label-primary) 34%,transparent);opacity:.9;text-indent:0}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} blockquote p{text-indent:0}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} pre{margin:1.2em 0;padding:12px 14px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);overflow:auto;font-size:.86em;line-height:1.6;text-align:start}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} code{font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:.92em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} pre code{font-size:1em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} :not(pre)>code{padding:.12em .34em;border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} table{width:100%;margin:1.2em 0;border-collapse:collapse;font-size:.92em;display:block;overflow-x:auto}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} th,.${READER_ROOT_CLASS} .${PAGE_CLASS} td{border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent);padding:6px 10px;text-align:start;vertical-align:top}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} th{font-weight:600;background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} img{max-width:100%;height:auto;display:block;margin:1.4em auto;border-radius:6px}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} figure{margin:1.4em 0;text-indent:0}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} figcaption{margin-top:.5em;font-size:.86em;color:var(--dsw-alias-label-tertiary);text-align:center;text-indent:0}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} ul,.${READER_ROOT_CLASS} .${PAGE_CLASS} ol{margin:0 0 1em;padding-inline-start:1.8em}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} li{margin:.3em 0}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} hr{margin:2em 0;border:0;border-top:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} ruby rt{font-size:.5em;line-height:1}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock{position:absolute;inset-inline:0;bottom:18px;z-index:6;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 16px;max-height:calc(100% - 24px);pointer-events:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-bar{display:flex;align-items:center;gap:2px;box-sizing:border-box;max-width:100%;padding:6px;border-radius:999px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:0 14px 36px color-mix(in srgb,#000 44%,transparent),0 2px 8px color-mix(in srgb,#000 30%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 11%,transparent);color:var(--dsh-cr-dock-ink);pointer-events:auto}`,
			`.${READER_ROOT_CLASS} .dsh-cr-bar-sep{flex:none;width:1px;height:18px;margin:0 4px;background:var(--dsh-cr-dock-line)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:34px;height:34px;padding:0;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;cursor:pointer;transition:background-color .14s ease,color .14s ease,opacity .14s ease}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-btn:hover:not(:disabled){background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-btn:active:not(:disabled){background:var(--dsh-cr-dock-wash-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-btn[aria-expanded='true']{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-btn:disabled{opacity:.38;cursor:default}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-glyph{font-size:13px;line-height:1;font-weight:500;letter-spacing:-.01em;font-variant-numeric:tabular-nums}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock-tip{display:inline-flex;flex:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-wrap{position:relative;display:inline-flex;flex:none;align-items:center}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--dsh-cr-dock-ink-dim);font:inherit;font-size:12.5px;font-weight:600;line-height:1;letter-spacing:.01em;white-space:nowrap;cursor:pointer;transition:background-color .14s ease,color .14s ease}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn:hover{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn[aria-expanded='true']{background:var(--dsh-cr-dock-wash-strong);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-on]{color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 62%,var(--dsh-cr-dock-ink-strong))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-busy] .dsh-cr-ai-text{text-shadow:0 0 10px color-mix(in srgb,var(--dsw-alias-state-business-primary) 90%,transparent),0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary) 70%,transparent);animation:dsh-cr-ai-breathe 2.2s ease-in-out infinite}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-busy]::before{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(70% 120% at 50% 50%,color-mix(in srgb,var(--dsw-alias-state-business-primary) 26%,transparent),transparent 70%);pointer-events:none}`,
			"@keyframes dsh-cr-ai-breathe{0%,100%{filter:brightness(1)}66%{filter:brightness(1.45)}}",
			`.${READER_ROOT_CLASS} .dsh-cr-ai-text{user-select:none;--dsw-alias-label-shimmer:color-mix(in srgb,#fff 78%,var(--dsw-alias-state-business-primary))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-pop{position:absolute;right:0;bottom:0;z-index:2;box-sizing:border-box;display:flex;flex-direction:column;gap:0;width:min(288px,calc(100vw - 40px));padding:4px;border-radius:var(--dsw-radius-md);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);pointer-events:auto}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-row{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:9px 8px;border-radius:var(--dsw-radius-sm)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-row + .dsh-cr-ai-row{border-top:0.5px solid var(--dsw-alias-border-l2);border-radius:0 0 var(--dsw-radius-sm) var(--dsw-radius-sm)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-row-copy{display:flex;flex-direction:column;gap:3px;min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-row-label{font-size:13px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-row-hint{font-size:11.5px;line-height:1.55;font-weight:400;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-row-switch{flex:none;margin-top:1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-trbar{display:flex;align-items:center;gap:2px;box-sizing:border-box;padding:3px;border-radius:999px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:0 10px 26px color-mix(in srgb,#000 40%,transparent),0 1px 4px color-mix(in srgb,#000 26%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);color:var(--dsh-cr-dock-ink);pointer-events:auto}`,
			`.${READER_ROOT_CLASS} .dsh-cr-trbar-btn{padding:5px 12px;border:0;border-radius:999px;background:transparent;color:var(--dsh-cr-dock-ink-dim);font:inherit;font-size:11.5px;line-height:1.3;font-weight:500;white-space:nowrap;cursor:pointer;transition:background-color .14s ease,color .14s ease}`,
			`.${READER_ROOT_CLASS} .dsh-cr-trbar-btn:hover{color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-trbar-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:-1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-trbar-btn[data-current]{background:var(--dsh-cr-dock-wash-strong);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-tr{margin:0 0 calc(var(--dsh-cr-font-size,17px) * .9);text-indent:2em;font-size:inherit;line-height:inherit;color:var(--dsw-alias-label-tertiary);text-align:justify}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} .dsh-cr-tr a{color:inherit}`,
			`.${READER_ROOT_CLASS} .${PAGE_CLASS} [data-cr-emptied]{display:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-progress-group{display:flex;flex:none;align-items:center;gap:2px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-progress{display:flex;flex:none;align-items:center;height:34px;padding:0 8px;color:var(--dsh-cr-dock-ink)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-progress-track{position:relative;width:clamp(72px,13vw,132px);height:4px;border-radius:999px;background:var(--dsh-cr-dock-track);cursor:pointer;touch-action:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-progress-track::before{content:"";position:absolute;inset:-9px 0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-progress-track:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:6px;border-radius:999px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-progress-fill{position:absolute;top:0;left:0;bottom:0;border-radius:inherit;background:var(--dsh-cr-dock-ink-strong);transition:width .12s linear}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc{box-sizing:border-box;display:flex;flex-direction:column;width:min(384px,calc(100vw - 40px));max-width:100%;max-height:min(58vh,480px);overflow:hidden;border-radius:16px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);box-shadow:0 18px 44px color-mix(in srgb,#000 48%,transparent),0 2px 8px color-mix(in srgb,#000 32%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);color:var(--dsh-cr-dock-ink);pointer-events:auto}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-head{flex:none;padding:11px 14px 9px;border-bottom:1px solid var(--dsh-cr-dock-line);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-list{flex:1 1 auto;min-height:0;overscroll-behavior:contain;padding:6px;scrollbar-width:thin}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-entry{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;box-sizing:border-box;width:100%;padding:6px 10px;border:0;border-radius:9px;background:transparent;color:var(--dsh-cr-dock-ink);font:inherit;font-size:12.5px;line-height:1.5;text-align:left;overflow-wrap:anywhere;cursor:pointer}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-entry:hover{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-entry:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:-2px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-entry[data-depth="1"]{padding-left:24px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-entry[data-depth="2"]{padding-left:38px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-toc-entry[data-current]{background:var(--dsh-cr-dock-wash-strong);color:var(--dsh-cr-dock-ink-strong);font-weight:500}`,
			`.${READER_ROOT_CLASS} .dsh-cr-selbar{position:absolute;z-index:8;display:flex;align-items:center;gap:2px;box-sizing:border-box;padding:4px;border-radius:999px;background:var(--dsh-cr-dock-fill);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);box-shadow:0 10px 26px color-mix(in srgb,#000 40%,transparent),0 1px 4px color-mix(in srgb,#000 26%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent);color:var(--dsh-cr-dock-ink)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-selbar-btn{flex:none;padding:5px 11px;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:12.5px;line-height:1.35;white-space:nowrap;cursor:pointer;transition:background-color .12s ease,color .12s ease}`,
			`.${READER_ROOT_CLASS} .dsh-cr-selbar-btn:hover{background:var(--dsh-cr-dock-wash);color:var(--dsh-cr-dock-ink-strong)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-selbar-btn:focus-visible{outline:2px solid var(--dsh-cr-dock-ink-dim);outline-offset:-2px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-selbar-sep{flex:none;width:1px;height:14px;background:var(--dsh-cr-dock-line)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-scrim{position:absolute;inset:0;z-index:8;background:var(--dsw-alias-bg-mask-1);backdrop-filter:blur(1px);-webkit-backdrop-filter:blur(1px);cursor:default}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note{position:absolute;z-index:9;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;max-height:min(60%,420px);padding:14px;border-radius:14px;background:var(--dsw-alias-bg-overlay);box-shadow:var(--dsw-shadow-lv2),0 0 0 1px var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);overflow:auto;overscroll-behavior:contain}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note:focus-visible{outline:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-quote{flex:none;margin:0;padding:0 0 0 10px;border-left:2px solid var(--dsw-alias-border-l2);font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;overflow-wrap:anywhere}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-head{display:flex;align-items:center;gap:8px;flex:none;min-height:28px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-label-name{flex:none;font-size:13px;font-weight:500;line-height:20px;letter-spacing:.02em;color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-empty{flex:none;margin:0;font-size:12px;line-height:1.6;font-style:italic;color:var(--dsw-alias-label-caption)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-body{flex:1 1 auto;min-height:3.4em;margin:0;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary);overflow:auto;overflow-wrap:anywhere;overscroll-behavior:contain}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-field{flex:1 1 auto;min-height:96px;box-sizing:border-box;width:100%;max-height:220px;padding:9px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:1.7;resize:vertical}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-field:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-problem{margin:0;padding:7px 9px;border-radius:6px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex:none;padding-top:2px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-spacer{flex:1 1 auto}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text{padding:0 4px;font-size:12.5px;font-weight:500;line-height:20px;background:transparent}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text[data-tone='brand']{color:var(--dsw-alias-brand-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text[data-tone='plain']{color:var(--dsw-alias-label-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text[data-tone='danger']{color:var(--dsw-alias-state-error-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text:hover:not(:disabled),.${READER_ROOT_CLASS} .dsh-cr-note .dsh-cr-note-text:active:not(:disabled){background:transparent;text-decoration:underline;text-underline-offset:3px}`,
			"::highlight(dsh-cr-underline){text-decoration:underline 1.5px solid;text-decoration-color:var(--dsh-cr-mark,currentColor);text-decoration-skip-ink:none;text-underline-offset:.35em}",
			"::highlight(dsh-cr-wavy){text-decoration:underline 1.5px wavy;text-decoration-color:var(--dsh-cr-mark,currentColor);text-decoration-skip-ink:none;text-underline-offset:.35em}",
			"::highlight(dsh-cr-highlight){background-color:color-mix(in srgb,var(--dsh-cr-highlight,var(--dsw-alias-state-warn-primary)) 24%,transparent);color:inherit}",
			"::highlight(dsh-cr-focus){text-decoration:underline 2px dashed;text-decoration-color:var(--dsh-cr-focus,var(--dsw-alias-brand-primary));text-decoration-skip-ink:none;text-underline-offset:.42em}",
			`.${READER_ROOT_CLASS} .dsh-cr-notes-head{display:flex;align-items:center;margin-bottom:16px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-header-notes{padding-bottom:10px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-kinds{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-kind-count{font-variant-numeric:tabular-nums;opacity:.62}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-book-wrap{flex:0 1 auto;min-width:0;max-width:min(280px,45%)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-book{max-width:100%;min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-book-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-scroll{flex:1 1 auto;min-width:0;min-height:0;scrollbar-gutter:stable both-edges}`,
			`.${READER_ROOT_CLASS} .dsh-cr-notes-list{list-style:none;display:flex;flex-direction:column;gap:10px;margin:0;padding:4px 0 24px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row{box-sizing:border-box;display:flex;flex-direction:column;padding:12px 14px;border-radius:11px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 1px var(--dsw-alias-border-l1)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-quote{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;margin:0;padding-left:10px;border-left:2px solid var(--dsw-alias-border-l2);font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-text{display:block;margin-top:8px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-body{position:relative;margin:0;font-size:13.5px;line-height:1.7;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-body[data-open]{display:block;-webkit-line-clamp:unset;overflow:visible;white-space:pre-wrap}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-body[data-clipped]{padding-right:var(--dsh-cr-more-reserve,5.5em)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-body[data-clipped] .dsh-cr-note-more{position:absolute;right:0;bottom:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-more{margin-left:6px;padding:0 2px;border:0;background:transparent;color:var(--dsw-alias-state-business-primary);font:inherit;font-size:13px;line-height:inherit;white-space:nowrap;cursor:pointer}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-more:hover{text-decoration:underline}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-more:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;border-radius:4px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-foot{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;min-width:0;margin-top:10px;font-size:12px;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-meta{display:flex;flex:1 1 14em;align-items:center;gap:8px;min-width:0;overflow:hidden;white-space:nowrap}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-book{font-weight:500;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:16em}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-chapter{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:18em}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-sep{opacity:.5}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-time{flex:none;font-variant-numeric:tabular-nums}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-ask{font-size:12px;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-actions{display:flex;flex:none;align-items:center;gap:2px;margin-left:auto;white-space:nowrap}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-delete{color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-delete:hover{color:var(--dsw-alias-state-error-primary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note-row-delete:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-scroll{flex:1 1 auto;min-width:0;min-height:0;scrollbar-gutter:stable both-edges}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-periods{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:4px 0 0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-period{box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:11px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 1px var(--dsw-alias-border-l1)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-period-label{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-period-value{font-size:22px;line-height:1.25;font-weight:620;letter-spacing:-.01em;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-chart{box-sizing:border-box;margin-top:10px;padding:14px 16px 16px;border-radius:11px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 0 0 1px var(--dsw-alias-border-l1)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-chart-head{display:flex;align-items:center;gap:12px;margin-bottom:14px;min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-heading{margin:0;font-size:13px;line-height:1.4;font-weight:600;color:var(--dsw-alias-label-secondary);min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-heatmap{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:3px;width:100%}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-week{display:grid;grid-template-rows:repeat(7,1fr);gap:3px;min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-cell{position:relative;display:block;box-sizing:border-box;aspect-ratio:1;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,var(--dsw-alias-bg-layer-1))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='1']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-bg-layer-1))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='2']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-bg-layer-1))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='3']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 66%,var(--dsw-alias-bg-layer-1))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='4']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 92%,var(--dsw-alias-bg-layer-1))}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-cell[data-level='blank']{background:transparent}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-chart-body{width:100%}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-calendar{width:100%}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-legend{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:12px;font-size:11px;line-height:1;color:var(--dsw-alias-label-tertiary)}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-legend .dsh-cr-stats-cell{width:11px;height:11px;aspect-ratio:auto;flex:none}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-legend > span:first-child{margin-right:4px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-stats-legend > span:last-child{margin-left:4px}`,
			"@media (max-width:760px){",
			`.${READER_ROOT_CLASS} .dsh-cr-stats-periods{grid-template-columns:repeat(2,minmax(0,1fr))}`,
			"}",
			"@container (max-width:600px){",
			`.${READER_ROOT_CLASS} .dsh-cr-progress-group{display:none}`,
			"}",
			"@container (max-width:420px){",
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn{padding:0 9px;font-size:12px}`,
			"}",
			"@container (max-width:360px){",
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn{padding:0 7px;font-size:11.5px;letter-spacing:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-bar-sep{margin:0 1px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-dock{padding:0 8px}`,
			"}",
			"@media (max-width:760px){",
			`.${READER_ROOT_CLASS} .${PAGE_CLASS}{padding-left:18px;padding-right:18px}`,
			`.${READER_ROOT_CLASS} .dsh-cr-note{max-height:70%}`,
			"}",
			"@media (prefers-reduced-motion:reduce){",
			`.${READER_ROOT_CLASS} .dsh-cr-progress-fill,.${READER_ROOT_CLASS} .dsh-cr-dock-btn,.${READER_ROOT_CLASS} .dsh-cr-selbar-btn,.${READER_ROOT_CLASS} .dsh-cr-note-more,.${READER_ROOT_CLASS} .dsh-cr-ai-btn,.${READER_ROOT_CLASS} .dsh-cr-trbar-btn{transition:none!important}`,
			`.${READER_ROOT_CLASS} .dsh-cr-ai-btn[data-busy] .dsh-cr-ai-text{animation:none!important;filter:brightness(1.45)}`,
			"}",
			wallpaperCss(READER_ROOT_CLASS)
		].join("\n");
		/**
		* Insert the Reader stylesheet.
		*
		* @returns the disposer that removes the sheet with the plugin.
		*/
		function insertReaderStyles() {
			return insertPluginStyles("dsh-cool-reader", READER_CSS);
		}
		// src/client/text-map.ts
		/**
		* Tags that begin a new block, mirrored from the Host's projection.
		*
		* It is a copy rather than an import because the Host's allowlist lives in a
		* module the browser bundle cannot reach (`sanitize-html`). A mismatch is what
		* {@link buildTextMap}'s self-check catches: the map's text stops equalling the
		* chapter's, and the caller falls back to raw offsets instead of silently
		* misplacing notes.
		*/
		const BLOCK_TAGS = /* @__PURE__ */ new Set([
			"p",
			"div",
			"h1",
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
			"blockquote",
			"pre",
			"ul",
			"ol",
			"li",
			"dl",
			"dt",
			"dd",
			"table",
			"thead",
			"tbody",
			"tfoot",
			"tr",
			"th",
			"td",
			"caption",
			"figure",
			"figcaption",
			"section",
			"article",
			"header",
			"footer",
			"aside",
			"nav",
			"main",
			"br",
			"hr"
		]);
		/** Tags with no closing tag, which therefore never contain anything. */
		const VOID_TAGS = /* @__PURE__ */ new Set([
			"br",
			"hr",
			"img"
		]);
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
		function blocksOfText(text) {
			const blocks = [];
			let start = 0;
			for (;;) {
				const end = text.indexOf("\n", start);
				if (end < 0) {
					if (start < text.length) blocks.push({
						start,
						end: text.length
					});
					return blocks;
				}
				if (end > start) blocks.push({
					start,
					end
				});
				start = end + 1;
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
		function buildTextMap(root) {
			const runs = [];
			const parts = [];
			let length = 0;
			let segments = [];
			/** Fold one block's raw characters into the map and close it. */
			const flush = () => {
				if (segments.length > 0) {
					const folded = foldBlock(segments);
					for (const run of runsOfBlock(folded, length)) runs.push(run);
					const text = folded.map((entry) => entry.char).join("");
					if (text !== "") {
						parts.push(text);
						length += text.length;
						parts.push("\n");
						length += 1;
					}
				}
				segments = [];
			};
			const visit = (node) => {
				if (node.nodeType === Node.TEXT_NODE) {
					const text = node;
					const raw = text.textContent ?? "";
					if (raw !== "") {
						const base = segments[segments.length - 1]?.rawEnd ?? 0;
						segments.push({
							node: text,
							raw,
							rawEnd: base + raw.length
						});
					}
					return;
				}
				if (node.nodeType !== Node.ELEMENT_NODE) return;
				const element = node;
				const name = element.tagName.toLowerCase();
				if (name === "br") {
					flush();
					return;
				}
				if (name === "img") return;
				const block = BLOCK_TAGS.has(name) && !VOID_TAGS.has(name);
				if (block) flush();
				for (const child of element.childNodes) visit(child);
				if (block) flush();
			};
			for (const child of root.childNodes) visit(child);
			flush();
			if (parts.length > 0 && parts[parts.length - 1] === "\n") parts.pop();
			const text = parts.join("");
			return {
				text,
				runs,
				blocks: blocksOfText(text)
			};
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
		function foldBlock(segments) {
			const folded = [];
			let inWhitespace = false;
			for (const segment of segments) for (let i = 0; i < segment.raw.length; i += 1) {
				const char = segment.raw[i] ?? "";
				if (char === " " || char === "	" || char === "\xA0") {
					if (inWhitespace) continue;
					inWhitespace = true;
					folded.push({
						char: " ",
						segment,
						domOffset: i,
						exact: false
					});
					continue;
				}
				inWhitespace = false;
				folded.push({
					char,
					segment,
					domOffset: i,
					exact: true
				});
			}
			const blank = (entry) => entry === void 0 || entry.char === " " || entry.char === "\n" || entry.char === "\r";
			let begin = 0;
			let end = folded.length;
			while (begin < end && blank(folded[begin])) begin += 1;
			while (end > begin && blank(folded[end - 1])) end -= 1;
			return folded.slice(begin, end);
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
		function runsOfBlock(folded, base) {
			const runs = [];
			for (let i = 0; i < folded.length; i += 1) {
				const entry = folded[i];
				if (entry === void 0) continue;
				if (!entry.exact) {
					runs.push({
						node: entry.segment.node,
						start: base + i,
						end: base + i + 1,
						domStart: entry.domOffset
					});
					continue;
				}
				let end = i + 1;
				let previous = entry;
				while (end < folded.length) {
					const next = folded[end];
					if (next === void 0 || !next.exact) break;
					if (next.segment !== previous.segment) break;
					if (next.domOffset !== previous.domOffset + 1) break;
					previous = next;
					end += 1;
				}
				runs.push({
					node: entry.segment.node,
					start: base + i,
					end: base + end,
					domStart: entry.domOffset
				});
				i = end - 1;
			}
			return runs;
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
		function buildRawTextMap(root) {
			const runs = [];
			const parts = [];
			let length = 0;
			const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
			for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
				const text = node;
				const raw = text.textContent ?? "";
				if (raw === "") continue;
				runs.push({
					node: text,
					start: length,
					end: length + raw.length,
					domStart: 0
				});
				parts.push(raw);
				length += raw.length;
			}
			const text = parts.join("");
			return {
				text,
				runs,
				blocks: blocksOfText(text)
			};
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
		function rangeOfOffsets(map, start, end) {
			const first = runAt(map, start, "start");
			if (first === null) return null;
			const last = runAt(map, end, "end");
			if (last === null) return null;
			const range = document.createRange();
			range.setStart(first.run.node, Math.min(first.run.node.length, first.run.domStart + first.inside));
			range.setEnd(last.run.node, Math.min(last.run.node.length, last.run.domStart + last.inside));
			return range;
		}
		/**
		* The run holding one offset, and how far into it the offset falls.
		*
		* @param map - the chapter's map.
		* @param offset - the character offset to place.
		* @param bias - `start` places the offset at the character it names; `end` places
		*   an exclusive end at the character before it.
		*/
		function runAt(map, offset, bias) {
			if (offset < 0) return null;
			const wanted = bias === "end" ? offset - 1 : offset;
			for (const run of map.runs) if (run.start <= wanted && wanted < run.end) return {
				run,
				inside: wanted - run.start + (bias === "end" ? 1 : 0)
			};
			if (bias === "start") {
				const next = map.runs.find((run) => run.start > offset);
				if (next === void 0) return null;
				return {
					run: next,
					inside: 0
				};
			}
			const previous = [...map.runs].reverse().find((run) => run.end <= offset);
			if (previous === void 0) return null;
			return {
				run: previous,
				inside: previous.end - previous.start
			};
		}
		/**
		* The character range of a DOM range, in the chapter's own coordinates.
		*
		* @param map - the chapter's map.
		* @param range - a range over the rendered page.
		* @returns the offsets, or null when the range covers no mapped character —
		*   which is what a selection of the whitespace between two paragraphs is.
		*/
		function offsetsOfRange(map, range) {
			const start = offsetOfPoint(map, range.startContainer, range.startOffset);
			const end = offsetOfPoint(map, range.endContainer, range.endOffset);
			if (start === null || end === null) return null;
			return start <= end ? {
				start,
				end
			} : {
				start: end,
				end: start
			};
		}
		/**
		* The text offset of one point in the page.
		*
		* @param map - the chapter's map.
		* @param node - the point's container.
		* @param offset - the point's offset inside that container.
		*/
		function offsetOfPoint(map, node, offset) {
			if (node.nodeType !== Node.TEXT_NODE) return map.runs.find((run) => node.contains(run.node))?.start ?? null;
			const text = node;
			const exact = map.runs.find((run) => run.node === text);
			if (exact === void 0) return map.runs.find((run) => text.compareDocumentPosition(run.node) & Node.DOCUMENT_POSITION_FOLLOWING)?.start ?? null;
			const bounded = Math.min(text.length, Math.max(0, offset));
			for (const run of map.runs) {
				if (run.node !== text) continue;
				if (bounded < run.domStart) return run.start;
				if (bounded <= run.domStart + (run.end - run.start)) return run.start + (bounded - run.domStart);
			}
			return exact.start;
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
		function boxOfOffset(map, offset) {
			const range = rangeOfOffsets(map, offset, Math.min(map.text.length, offset + 1));
			if (range === null) return null;
			const rect = range.getBoundingClientRect();
			if (rect.width !== 0 || rect.height !== 0) return rect;
			const after = map.text.indexOf("\n", offset);
			if (after < 0) return null;
			const next = rangeOfOffsets(map, after + 1, after + 2);
			return next === null ? null : next.getBoundingClientRect();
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
		function offsetAtViewportTop(map, scroller) {
			const base = scroller.getBoundingClientRect();
			for (const run of map.runs) {
				const length = run.end - run.start;
				if (length <= 0) continue;
				const whole = document.createRange();
				whole.selectNodeContents(run.node);
				const box = whole.getBoundingClientRect();
				if (box.height <= 0 || box.bottom < base.top) continue;
				let low = 0;
				let high = length - 1;
				while (low < high) {
					const mid = low + high >> 1;
					const range = document.createRange();
					range.setStart(run.node, run.domStart);
					range.setEnd(run.node, Math.min(run.node.length, run.domStart + mid + 1));
					if (range.getBoundingClientRect().bottom >= base.top) high = mid;
					else low = mid + 1;
				}
				return run.start + low;
			}
			return map.text.length;
		}
		// src/client/highlights.ts
		/**
		* The registry names one `::highlight()` rule is written for.
		*
		* They are stable strings rather than generated ones: the stylesheet is a
		* constant, so a name that changed per chapter would need a rule per chapter.
		*/
		const HIGHLIGHT_NAME = {
			underline: "dsh-cr-underline",
			wavy: "dsh-cr-wavy",
			highlight: "dsh-cr-highlight"
		};
		/** The kinds, in the order the registry is written. */
		const KINDS$1 = [
			"underline",
			"wavy",
			"highlight"
		];
		/**
		* The registry name the AI companion's marks are painted under.
		*
		* A name of its own rather than one of the note kinds: the two are drawn from
		* different sources — notes from `notes.json`, focus from `focus.json` — and a
		* shared name would make one clear the other.
		*/
		const FOCUS_NAME = "dsh-cr-focus";
		/** Whether this browser can paint a range without wrapping it. */
		function canHighlight() {
			return typeof CSS !== "undefined" && CSS.highlights !== void 0 && typeof Highlight === "function";
		}
		/**
		* Paint one chapter's notes.
		*
		* Every name is cleared first, including the ones no note of this chapter uses:
		* the registry is document-wide, so a chapter that had marks and is replaced by
		* one that does not would otherwise keep drawing the old shapes over the new
		* text by whatever ranges survived.
		*
		* A note whose range cannot be rebuilt — its offset fell outside the chapter,
		* which a re-import of different bytes would cause — is skipped rather than
		* approximated. A line drawn over the wrong sentence is worse than no line, and
		* the notes page still lists the note with its quote.
		*
		* @param map - the chapter's offset map.
		* @param notes - the notes of this book; only the ones in this chapter are drawn.
		* @param chapterIndex - the chapter on screen.
		* @returns how many notes could not be placed, so the caller can say so once.
		*/
		function paintNotes(map, notes, chapterIndex) {
			if (!canHighlight()) return 0;
			clearNotes();
			const byKind = {
				underline: [],
				wavy: [],
				highlight: []
			};
			let missed = 0;
			for (const note of notes) {
				if (note.anchor.chapterIndex !== chapterIndex) continue;
				const range = rangeOfOffsets(map, note.anchor.start, note.anchor.end);
				if (range === null) {
					missed += 1;
					continue;
				}
				byKind[note.kind]?.push(range);
			}
			for (const kind of KINDS$1) {
				const ranges = byKind[kind] ?? [];
				if (ranges.length > 0) CSS.highlights.set(HIGHLIGHT_NAME[kind], new Highlight(...ranges));
			}
			return missed;
		}
		/** Remove every mark this module drew. */
		function clearNotes() {
			if (!canHighlight()) return;
			for (const kind of KINDS$1) CSS.highlights.delete(HIGHLIGHT_NAME[kind]);
		}
		/**
		* Paint the AI companion's marks for one chapter.
		*
		* Called with the same map the notes are drawn against, and after them, so the
		* focus line sits over a passage that is also underlined: the model and the
		* reader can both find the same sentence worth marking, and neither should erase
		* the other. The registry name is cleared first, because a chapter that is
		* replaced by one without marks would otherwise keep drawing the old ranges.
		*
		* @param map - the chapter's offset map.
		* @param spans - the marks, as character offsets into the chapter's text.
		*/
		function paintFocus(map, spans) {
			if (!canHighlight()) return;
			CSS.highlights.delete(FOCUS_NAME);
			if (spans.length === 0) return;
			const ranges = [];
			for (const span of spans) {
				const range = rangeOfOffsets(map, span.start, span.end);
				if (range !== null) ranges.push(range);
			}
			if (ranges.length > 0) CSS.highlights.set(FOCUS_NAME, new Highlight(...ranges));
		}
		/** Remove the AI companion's marks without touching the notes'. */
		function clearFocus() {
			if (!canHighlight()) return;
			CSS.highlights.delete(FOCUS_NAME);
		}
		/**
		* The note under one point of the page, if any.
		*
		* A highlight has no hit target of its own — it is a paint, not an element — so
		* a click is turned back into an offset and looked up in the notes the chapter
		* holds. That is why the caller passes the notes rather than the registry: the
		* answer has to say *which* note, which the registry cannot.
		*
		* @param map - the chapter's offset map.
		* @param notes - the notes of this book.
		* @param chapterIndex - the chapter on screen.
		* @param offset - the character offset the pointer landed on.
		* @returns the note covering that character, or null.
		*/
		function noteAtOffset(map, notes, chapterIndex, offset) {
			if (offset < 0 || offset >= map.text.length) return null;
			let best = null;
			for (const note of notes) {
				if (note.anchor.chapterIndex !== chapterIndex) continue;
				if (offset < note.anchor.start || offset >= note.anchor.end) continue;
				if (best === null || note.anchor.end - note.anchor.start < best.anchor.end - best.anchor.start) best = note;
			}
			return best;
		}
		// src/client/selection.ts
		/**
		* Reading a text selection into the anchor a note stores.
		*
		* The selection is the reader's, but the record is the chapter's: what survives
		* a re-render, a chapter change and a restart is a character range into
		* `Chapter.text`, never a live `Range`. This module is that conversion, and it is
		* the only place a selection is allowed to become one.
		*
		* Two details it has to get right:
		*
		* - The range may start or end in the whitespace between two blocks — a reader
		*   drags across a paragraph break — and `offsetsOfRange` answers null for a
		*   point it cannot place. A selection that cannot be placed is not offered at
		*   all, rather than offered and silently dropped when it is saved.
		* - The bar sits over the *first* line of the selection, not over its bounding
		*   box: a selection that reaches the bottom of the window has a bounding box
		*   whose bottom is off-screen, and a bar placed under it would be invisible.
		*/
		/**
		* Read the current selection, if it is one the bar should offer for.
		*
		* A selection longer than {@link MAX_QUOTE_CHARS} is refused here rather than
		* offered and rejected on save: the cap is the record's, and a reader who
		* selected a whole chapter should learn that before they pick an action, not
		* after they have typed a thought about it.
		*
		* @param page - the element holding the chapter's markup.
		* @param map - the chapter's offset map.
		* @param chapterIndex - the chapter on screen.
		* @returns the anchor and where to draw the bar, or null when there is nothing
		*   to offer: no selection, a selection outside the chapter, a selection of
		*   whitespace only, or one longer than a note may quote.
		*/
		function readSelection(page, map, chapterIndex) {
			const selection = window.getSelection();
			if (selection === null || selection.isCollapsed || selection.rangeCount === 0) return null;
			const range = selection.getRangeAt(0);
			if (!page.contains(range.commonAncestorContainer)) return null;
			const offsets = offsetsOfRange(map, range);
			if (offsets === null) return null;
			const { start, end } = offsets;
			if (end - start > 4e3) return null;
			const quote = collapseWhitespace(map.text.slice(start, end));
			if (quote === "") return null;
			const rects = range.getClientRects();
			const rect = rects.length > 0 ? rects[0] : range.getBoundingClientRect();
			if (rect.width === 0 && rect.height === 0) return null;
			return {
				anchor: {
					chapterIndex,
					start,
					end,
					quote,
					prefix: map.text.slice(Math.max(0, start - 48), start).replace(/\s+/gu, " "),
					suffix: map.text.slice(end, end + 48).replace(/\s+/gu, " ")
				},
				rect
			};
		}
		/**
		* Drop whatever is selected.
		*
		* The bar's buttons act on the selection they were opened for, so the selection
		* is cleared as part of acting: leaving it behind means a later click anywhere in
		* the page would offer the same bar again for a passage already annotated, and
		* keeps the browser's own blue wash over text this page now marks itself.
		*/
		function clearSelection() {
			const selection = window.getSelection();
			if (selection === null) return;
			selection.removeAllRanges();
		}
		// src/client/translation-layer.ts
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
		/** The attribute every inserted paragraph carries, for lookup and for cleanup. */
		const MARK = "data-cr-translation";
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
		function blockElementOf(page, node) {
			let current = node;
			while (current !== null && current !== page) {
				if (current.parentElement === page) return current;
				current = current.parentElement;
			}
			return null;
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
		function textNodesIn(range) {
			const container = range.commonAncestorContainer;
			const root = container.nodeType === Node.ELEMENT_NODE ? container : container.parentNode;
			if (root === null) return [];
			const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
			const nodes = [];
			for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) if (range.intersectsNode(node)) nodes.push(node);
			return nodes;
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
		function replaceBlockTexts(page, map, texts) {
			const original = /* @__PURE__ */ new Map();
			const hidden = [];
			const count = Math.min(texts.length, map.blocks.length);
			for (let index = 0; index < count; index += 1) {
				const block = map.blocks[index];
				const text = texts[index];
				if (block === void 0 || text === void 0) continue;
				const value = text.trim();
				if (value === "") continue;
				const range = rangeOfOffsets(map, block.start, block.end);
				if (range === null) continue;
				const nodes = textNodesIn(range);
				const first = nodes[0];
				if (first === void 0) continue;
				for (const node of nodes) if (!original.has(node)) original.set(node, node.data);
				const from = first === range.startContainer ? range.startOffset : 0;
				const lastIndex = nodes.length - 1;
				first.replaceData(from, Math.max(0, (lastIndex === 0 && first === range.endContainer ? range.endOffset : first.length) - from), lastIndex === 0 ? value : "");
				if (lastIndex === 0) continue;
				for (const node of nodes.slice(1, lastIndex)) node.deleteData(0, node.length);
				const last = nodes[lastIndex];
				if (last !== void 0) {
					const keep = last === range.endContainer ? Math.min(range.endOffset, last.length) : last.length;
					last.deleteData(0, keep);
				}
			}
			for (const element of [...page.querySelectorAll("a, em, i, strong, b, u, s, sub, sup, small, mark, code, span, ruby, rt, rp")]) {
				if (element.children.length > 0 || element.textContent !== "") continue;
				element.dataset.crEmptied = "";
				hidden.push(element);
			}
			return () => {
				for (const [node, data] of original) node.data = data;
				for (const element of hidden) delete element.dataset.crEmptied;
			};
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
		function insertTranslations(page, map, texts) {
			const inserted = [];
			let previousElement = null;
			let previousAnchor = null;
			const count = Math.min(texts.length, map.blocks.length);
			for (let index = 0; index < count; index += 1) {
				const block = map.blocks[index];
				const text = texts[index];
				if (block === void 0 || text === void 0) continue;
				const value = text.trim();
				if (value === "") continue;
				const range = rangeOfOffsets(map, block.start, block.end);
				if (range === null) continue;
				const element = blockElementOf(page, range.startContainer);
				if (element === null) continue;
				const paragraph = document.createElement("p");
				paragraph.className = "dsh-cr-tr";
				paragraph.setAttribute(MARK, "");
				paragraph.textContent = value;
				const anchor = element === previousElement && previousAnchor !== null && previousAnchor.parentNode !== null && previousAnchor !== null ? previousAnchor : element;
				anchor.parentNode?.insertBefore(paragraph, anchor.nextSibling);
				inserted.push(paragraph);
				previousElement = element;
				previousAnchor = paragraph;
			}
			return () => {
				for (const paragraph of inserted) paragraph.remove();
			};
		}
		// src/client/selection-bar.tsx
		/**
		* The bar that appears over a selected passage.
		*
		* It is drawn by the reading view rather than by the page's dock because it
		* belongs to the selection: it is raised where the reader's pointer finished,
		* it goes away when the selection does, and it never exists without one.
		*
		* The buttons are words, not glyphs. Three icons for "underline", "wavy" and
		* "highlighter" would each have to be learned, while the three phrases say what
		* they do — and this bar is the first thing a reader meets in the feature, so it
		* is the wrong place for a legend.
		*
		* Placement is computed against the reading view's own box rather than the
		* window's, because the view is a panel that other chrome sits around: a bar
		* positioned by viewport coordinates would drift by however much that chrome
		* occupies, which on macOS is the title-bar clearance.
		*/
		/** Gap between the selection's first line and the bar, in CSS pixels. */
		const BAR_GAP = 10;
		/** Smallest distance the bar keeps from the reading view's edges. */
		const BAR_MARGIN = 12;
		/** The three marks the bar offers, in the order it draws them. */
		const MARKS = [
			{
				kind: "underline",
				label: "note.bar.underline"
			},
			{
				kind: "wavy",
				label: "note.bar.wavy"
			},
			{
				kind: "highlight",
				label: "note.bar.highlight"
			}
		];
		/**
		* Where to put the bar, in the container's coordinates.
		*
		* @param rect - the selection's first line.
		* @param box - the container's box.
		* @param width - the bar's measured width.
		* @param height - the bar's measured height.
		*/
		function place$1(rect, box, width, height) {
			const centred = rect.left - box.left + rect.width / 2 - width / 2;
			const left = Math.min(Math.max(BAR_MARGIN, centred), Math.max(BAR_MARGIN, box.width - width - BAR_MARGIN));
			const above = rect.top - box.top - height - BAR_GAP;
			return {
				top: above >= BAR_MARGIN ? above : rect.bottom - box.top + BAR_GAP,
				left
			};
		}
		/**
		* Render the selection bar.
		*
		* @param props - the selection, the container, and the mark command.
		*/
		function SelectionBar({ t, rect, container, onMark, onDismiss }) {
			const barRef = (0, react.useRef)(null);
			const [position, setPosition] = (0, react.useState)(null);
			(0, react.useLayoutEffect)(() => {
				const bar = barRef.current;
				if (bar === null || container === null) return;
				const box = container.getBoundingClientRect();
				const self = bar.getBoundingClientRect();
				setPosition(place$1(rect, box, self.width, self.height));
			}, [container, rect]);
			(0, react.useLayoutEffect)(() => {
				const onPointerDown = (event) => {
					const bar = barRef.current;
					if (bar !== null && event.target instanceof Node && bar.contains(event.target)) return;
					onDismiss();
				};
				document.addEventListener("pointerdown", onPointerDown, true);
				return () => document.removeEventListener("pointerdown", onPointerDown, true);
			}, [onDismiss]);
			(0, react.useLayoutEffect)(() => {
				const onKeyDown = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					onDismiss();
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [onDismiss]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: barRef,
				className: "dsh-cr-selbar",
				role: "toolbar",
				"aria-label": t("note.bar.label"),
				style: position === null ? { visibility: "hidden" } : {
					top: position.top,
					left: position.left
				},
				onPointerDown: (event) => event.stopPropagation(),
				onMouseDown: (event) => event.preventDefault(),
				children: MARKS.map(({ kind, label }, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react.Fragment, { children: [index === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-cr-selbar-sep",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-cr-selbar-btn",
					"data-kind": kind,
					onClick: () => onMark(kind),
					children: t(label)
				})] }, kind))
			});
		}
		// src/client/note-sheet.tsx
		/**
		* The small sheet that holds the passage a mark was made on, what the reader
		* wrote about it, and the three things that can be done to it.
		*
		* Clicking a marked passage opens it. The sheet reads top to bottom in the order
		* a reader would: the quotation, then the label with the one action that changes
		* the note, then the thought itself — either as text or as the field being
		* edited — and finally the two ways out, deleting the mark or closing the card.
		*
		* Saving the field writes the words and keeps the mark; deleting the mark
		* removes the record and the words with it. Those are the only two writes, and
		* both belong to the reading view, which owns the notes this card is drawn from.
		*
		* It is deliberately not the shell's `Modal`. That dialog portals to the body,
		* centres over the whole window and traps focus — all of which is right for
		* "edit this book" and wrong here, where the sheet has to sit beside the passage
		* being annotated so the reader can still see the words they are writing about.
		* It does keep the two behaviours a dialog owes a keyboard user: Escape closes
		* it, and closing returns focus to whatever opened it.
		*/
		/** How far the sheet keeps from the reading view's edges, in CSS pixels. */
		const SHEET_MARGIN = 16;
		/** The widest the sheet gets, in CSS pixels; it shrinks to the pane below this. */
		const SHEET_WIDTH = 340;
		/** Gap left between the sheet and the passage it belongs to. */
		const SHEET_GAP = 12;
		/**
		* Render the note sheet.
		*
		* @param props - the note, the passage, and the two writes.
		*/
		function NoteSheet({ t, note, container, anchorRect, onClose, onSave, onRemove }) {
			/** Whether the field is open, which is the state the header's action switches. */
			const [writing, setWriting] = (0, react.useState)(false);
			const [text, setText] = (0, react.useState)(note.text);
			const [busy, setBusy] = (0, react.useState)(false);
			const [problem, setProblem] = (0, react.useState)(null);
			const sheetRef = (0, react.useRef)(null);
			const fieldRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (writing) fieldRef.current?.focus();
				else sheetRef.current?.focus();
			}, [writing]);
			(0, react.useEffect)(() => {
				const onKeyDown = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					onClose();
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [onClose]);
			(0, react.useEffect)(() => {
				const scroller = container?.querySelector(".dsh-cr-reading") ?? null;
				if (scroller === null) return;
				const previousX = scroller.style.overflowX;
				const previousY = scroller.style.overflowY;
				scroller.style.overflowX = "hidden";
				scroller.style.overflowY = "hidden";
				return () => {
					scroller.style.overflowX = previousX;
					scroller.style.overflowY = previousY;
				};
			}, [container]);
			const submit = async () => {
				if (busy || text.trim() === "") return;
				setBusy(true);
				setProblem(null);
				const failure = await onSave(text);
				setBusy(false);
				if (failure !== null) {
					setProblem(failure);
					return;
				}
				setWriting(false);
			};
			const drop = async () => {
				if (busy) return;
				setBusy(true);
				setProblem(null);
				const failure = await onRemove();
				setBusy(false);
				if (failure === null) return;
				setProblem(failure);
			};
			const box = container?.getBoundingClientRect() ?? null;
			const style = box === null ? {
				left: SHEET_MARGIN,
				top: SHEET_MARGIN
			} : place(box, anchorRect);
			const written = note.text !== "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: sheetRef,
				className: "dsh-cr-note",
				role: "dialog",
				"aria-label": t("note.view.title"),
				tabIndex: -1,
				style,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("blockquote", {
						className: "dsh-cr-note-quote",
						children: note.anchor.quote
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-note-head",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-cr-note-label-name",
								children: t("note.field.thought")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-cr-note-spacer" }),
							writing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								className: "dsh-cr-note-text",
								"data-tone": "plain",
								onClick: () => {
									setText(note.text);
									setWriting(false);
								},
								disabled: busy,
								children: t("note.cancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								className: "dsh-cr-note-text",
								"data-tone": "brand",
								onClick: () => void submit(),
								disabled: busy || text.trim() === "",
								children: busy ? t("note.saving") : t("note.save")
							})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								className: "dsh-cr-note-text",
								"data-tone": "brand",
								onClick: () => {
									setText(note.text);
									setWriting(true);
								},
								disabled: busy,
								children: written ? t("note.editThought") : t("note.write")
							})
						]
					}),
					writing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						ref: fieldRef,
						className: "dsh-cr-note-field",
						value: text,
						placeholder: t("note.compose.placeholder"),
						maxLength: MAX_NOTE_CHARS,
						spellCheck: false,
						onChange: (event) => setText(event.target.value),
						onKeyDown: (event) => {
							if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
								event.preventDefault();
								submit();
							}
						}
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: written ? "dsh-cr-note-body" : "dsh-cr-note-empty",
						children: written ? note.text : t("note.field.nothing")
					}),
					problem === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-cr-note-problem",
						children: problem
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-note-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "ghost",
							size: "sm",
							className: "dsh-cr-note-text",
							"data-tone": "danger",
							onClick: () => void drop(),
							disabled: busy,
							children: t("note.removeMark")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							onClick: onClose,
							disabled: busy,
							children: t("note.close")
						})]
					})
				]
			});
		}
		/**
		* Where to put the sheet, in the container's coordinates.
		*
		* The card is clamped to the pane rather than allowed to leave it: the passage
		* can sit near either edge, and a card positioned from it alone would hang off
		* the reading view — half of it over the shell's chrome and half outside the
		* window.
		*
		* @param box - the reading view's box.
		* @param rect - the passage's first line.
		*/
		function place(box, rect) {
			const width = Math.min(SHEET_WIDTH, Math.max(220, box.width - 32));
			if (box.width >= 720) {
				const beside = rect.left - box.left + rect.width + SHEET_GAP + width <= box.width - SHEET_MARGIN ? rect.left - box.left + rect.width + SHEET_GAP : Math.max(SHEET_MARGIN, rect.left - box.left - width - SHEET_GAP);
				const top = Math.max(SHEET_MARGIN, rect.top - box.top);
				return {
					left: beside,
					top: Math.min(top, box.height - SHEET_MARGIN - 120),
					width
				};
			}
			const below = rect.bottom - box.top + SHEET_GAP;
			return {
				left: Math.max(SHEET_MARGIN, Math.min(rect.left - box.left, box.width - width - SHEET_MARGIN)),
				top: Math.min(below, Math.max(SHEET_MARGIN, box.height - 260)),
				width
			};
		}
		// src/client/session.ts
		/**
		* The reading timer: how long a reader actually spent in a book.
		*
		* The Host stores the reading position, and a position cannot answer "how long
		* did I read this week" — it is overwritten on every page turn and says nothing
		* about the time between two of them. So time is measured here, where the page
		* is, and appended to the book's history as a session.
		*
		* What counts as reading is the whole design question, and three rules answer
		* it:
		*
		* 1. **Visible.** A book left open in a background tab is not being read. The
		*    timer stops the moment the document is hidden and resumes on the way back,
		*    so switching tabs mid-chapter is not counted as time with the book.
		* 2. **Active.** A reader who walks away leaves a page that still reports
		*    `visible`, and a timer that trusted visibility alone would credit a whole
		*    afternoon of housework to a chapter. The timer only counts intervals that
		*    follow an interaction within {@link IDLE_MS}, and a gap longer than that is
		*    dropped rather than capped: the reader was not there.
		* 3. **Reported as its own session.** A stretch is flushed every
		*    {@link FLUSH_MS} and on every hide or page close, so a crash or a killed tab
		*    loses at most the last minute. The Host folds consecutive reports into one
		*    row, which is what keeps the store a record of reading rather than a log of
		*    the reporting interval.
		*
		* The day a session belongs to is computed from this machine's clock, never from
		* the Host's: "what did I read on Tuesday" is a question about the reader's own
		* calendar, and a reader east of the Host would otherwise lose their evenings to
		* the previous day.
		*/
		/**
		* How often a running session is written, in milliseconds.
		*
		* One minute: the most a crash or a killed tab can lose, and few enough reports
		* that a long reading session is a handful of writes rather than a stream.
		*/
		const FLUSH_MS = 6e4;
		/**
		* How long after the last interaction the reader is still assumed to be reading,
		* in milliseconds.
		*
		* Measured against a page of prose: a reader on a long paragraph may touch
		* nothing for a couple of minutes while their eyes move, so the window cannot be
		* seconds. Past this the likeliest explanation is that they left, and crediting
		* the interval would inflate every statistic the page draws.
		*/
		const IDLE_MS = 12e4;
		/**
		* How often the accumulated time is sampled, in milliseconds.
		*
		* The interval is not the precision of the measurement; it is how often the
		* active window is checked. A tick that lands inside an idle gap contributes
		* nothing, so the sampling only has to be frequent enough that a reader who
		* leaves mid-interval is noticed within a few seconds.
		*/
		const TICK_MS = 5e3;
		/**
		* The most time one tick may credit, in milliseconds.
		*
		* Twice {@link TICK_MS}: an ordinary tick covers one interval, and one that was
		* late by another interval is still the same reading. Anything longer is a clock
		* that stopped, and crediting that gap would invent reading that never happened.
		*/
		const MAX_TICK_CREDIT_MS = TICK_MS * 2;
		/** The events that mean the reader is present and interacting. */
		const ACTIVITY_EVENTS = [
			"pointerdown",
			"pointermove",
			"keydown",
			"wheel",
			"touchstart"
		];
		/**
		* The reader's own calendar day, `YYYY-MM-DD`.
		*
		* Not `toISOString().slice(0, 10)`: that is the UTC date, and a reader in
		* Asia/Shanghai reading at 01:00 would have the session filed under the previous
		* day — the one error a calendar view cannot recover from, since the reading
		* itself was correctly recorded, only against the wrong square.
		*
		* @param at - the instant to name the day of.
		*/
		function localDay(at) {
			return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;
		}
		/**
		* Time one visit to a book.
		*
		* The returned function stops the timer and reports what it has not yet
		* reported. It is idempotent: the reading view calls it from a cleanup and the
		* page calls it again on `pagehide`, and the second call must not send a session
		* made of nothing.
		*
		* @param bookId - the book being read.
		* @param chapterOf - the chapter on screen at the moment of a report.
		* @returns the stop function.
		*/
		function trackReading(bookId, chapterOf) {
			/** Milliseconds counted since the session currently being reported began. */
			let activeMs = 0;
			/** When the session currently being reported began. */
			let startedAt = /* @__PURE__ */ new Date();
			/** The last moment the reader did something, in epoch milliseconds. */
			let lastActivity = Date.now();
			/** The last tick, or the last time the timer was resumed. */
			let lastTick = Date.now();
			let running = true;
			const markActive = () => {
				lastActivity = Date.now();
			};
			/** Whether the interval that just ended is one the reader was there for. */
			const counting = () => document.visibilityState === "visible" && Date.now() - lastActivity <= IDLE_MS;
			/**
			* Account for the time since the last tick.
			*
			* `lastTick` advances whether or not the interval counted, which is what makes
			* an idle gap cost nothing: a reader coming back is credited from the tick that
			* saw them, never from the moment they left.
			*
			* @returns whether the tick arrived at the cadence it was scheduled at.
			*/
			const tick = () => {
				const now = Date.now();
				const elapsed = now - lastTick;
				if (elapsed > IDLE_MS) {
					lastTick = now;
					return false;
				}
				if (counting()) activeMs += Math.min(elapsed, MAX_TICK_CREDIT_MS);
				lastTick = now;
				return true;
			};
			/**
			* Report the time counted so far, and begin a new session.
			*
			* A session with no counted time is not sent at all: the page reports what it
			* measured, and an empty report is a request whose only possible answer is a
			* no-op.
			*
			* @param beacon - whether to send it in a form that survives the page going
			*   away, which `fetch` only does when asked to keep the request alive.
			* @param until - when the session ended, for a flush that is closing a stretch
			*   the clock can no longer measure. Defaults to now.
			*/
			const flush = (beacon, until) => {
				const endedAt = until ?? /* @__PURE__ */ new Date();
				if (activeMs <= 0) {
					startedAt = endedAt;
					return;
				}
				const draft = {
					bookId,
					day: localDay(startedAt),
					startedAt: startedAt.toISOString(),
					endedAt: endedAt.toISOString(),
					activeMs: Math.round(activeMs),
					chapterIndex: chapterOf()
				};
				activeMs = 0;
				startedAt = endedAt;
				saveSession(draft, beacon);
			};
			const interval = setInterval(() => {
				const trustedUntil = new Date(lastTick);
				if (!tick()) {
					flush(false, trustedUntil);
					startedAt = /* @__PURE__ */ new Date();
					lastActivity = Date.now();
					return;
				}
				if (Date.now() - startedAt.getTime() >= FLUSH_MS) flush(false);
			}, TICK_MS);
			for (const name of ACTIVITY_EVENTS) window.addEventListener(name, markActive, { passive: true });
			/**
			* A hidden page stops being read, but its time so far is real and is reported
			* before the clock stops. Restarting on the way back begins a new session
			* rather than a continuation: the gap while away is not reading.
			*/
			const onVisibility = () => {
				if (document.visibilityState === "hidden") {
					tick();
					flush(true);
					running = false;
					return;
				}
				lastTick = Date.now();
				lastActivity = Date.now();
				running = true;
			};
			/** The page is going away; report the tail in a request the browser keeps. */
			const onPageHide = () => {
				flush(true);
			};
			document.addEventListener("visibilitychange", onVisibility);
			window.addEventListener("pagehide", onPageHide);
			return () => {
				if (!running) {
					document.removeEventListener("visibilitychange", onVisibility);
					window.removeEventListener("pagehide", onPageHide);
					clearInterval(interval);
					for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, markActive);
					return;
				}
				flush(false);
				running = false;
				clearInterval(interval);
				document.removeEventListener("visibilitychange", onVisibility);
				window.removeEventListener("pagehide", onPageHide);
				for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, markActive);
			};
		}
		// src/client/reading.tsx
		/**
		* The reading view: one book, one chapter at a time.
		*
		* A chapter arrives as HTML the Host already sanitized, so this view's only job
		* is to draw it inside the reader's own typography and remember where the reader
		* is. The book's own stylesheet was dropped at import; everything visible here
		* comes from this plugin's stylesheet.
		*
		* The page carries no surface of its own: the chapter is one centred measure
		* over the panel's transparent canvas, so a theme wallpaper shows through it.
		* Every control therefore lives in the dock — the dark capsule floating over the
		* bottom edge — rather than in a header or a contents rail, and the contents
		* themselves are a popover raised from that dock.
		*
		* Position is stored as a character offset into the chapter's text, never as a
		* scroll pixel or a page number: those change with font size, window width and
		* mode, and a book that forgets where its reader was whenever a window is
		* resized is worse than one that starts at the current chapter.
		*
		* Images in a chapter arrive as stored asset names; they are rewritten to the
		* asset route as the chapter is drawn.
		*
		* The prose scrolls through an edge fade rather than being cut off. That is
		* `@dsh-cool/ui`'s `PanelShadow`: a mask on the scroller, so the rows lose alpha
		* and the wallpaper behind them shows through, and it appears only while the
		* fold really hides a line. A painted gradient in the page's own colour could
		* not do that here — the page has no colour to paint with.
		*/
		/** How long the reader must be still before a position is reported. */
		const PROGRESS_DEBOUNCE_MS = 700;
		/**
		* How long the pointer rests on a dock button before its name appears, in ms.
		*
		* Long enough that crossing the bar on the way to a chapter does not flash five
		* bubbles, short enough that a reader who stops to ask gets an answer.
		*/
		const TOOLTIP_DELAY_MS = 500;
		/** The bubble's width cap, in px: these labels are two to four characters. */
		const TOOLTIP_MAX_WIDTH = 240;
		/**
		* How far the contents list's edge fade reaches, in CSS pixels.
		*
		* One row of the list, so the dissolve reads as "there is another chapter above"
		* rather than as a band laid over the titles.
		*/
		const TOC_SHADE_SIZE = 26;
		/** The contents list's scrollbar alpha, matching the reading pane's quiet bar. */
		const TOC_BAR_OPACITY = .5;
		/**
		* The reading scrollbar's alpha.
		*
		* Held below the shell's opaque default: a bar that sits beside a line of prose
		* is a stripe the eye keeps finding, so it is there for the pointer and quiet.
		*/
		const READING_BAR_OPACITY = .55;
		/**
		* How long a selection must be quiet before the bar is drawn for it, in
		* milliseconds.
		*
		* A safety net only: the normal path is the gesture's own end event. This is for
		* a selection that no end event can report — set programmatically, or made by a
		* drag whose release landed outside the window. Long enough that a burst of
		* `selectionchange` events reads once, short enough that the bar still feels
		* like an answer to the gesture.
		*/
		const SELECTION_SETTLE_MS = 120;
		/**
		* The gap between the companion's popover and the dock capsule it opens above,
		* in CSS pixels.
		*
		* One dock gap, so the panel reads as belonging to the capsule rather than
		* floating near it. Set here rather than in the stylesheet because the same
		* number is also the margin kept at the top of the pane when a short window
		* forces the panel down, and the two must agree.
		*/
		const COMPANION_PANEL_GAP = 8;
		/**
		* The offset map of the page as it stands right now.
		*
		* The layout effect that keeps {@link ReadingView}'s `mapRef` current runs when
		* the chapter renders, but the page's DOM is replaced whenever React re-assigns
		* `dangerouslySetInnerHTML` — and a translation arriving is a render. A map read
		* from the ref at that point describes nodes that are no longer on the page, so
		* the translation effects build their own instead.
		*
		* The ref's map is still used when it matches: the text comparison is cheap and
		* a rebuild walks every node, which is what the ref exists to avoid in the
		* first place.
		*
		* @param page - the element holding the chapter's markup.
		* @param chapter - the chapter it should hold.
		*/
		function currentMap(page, chapter) {
			const existing = mapCache.get(page);
			if (existing !== void 0 && existing.chapter === chapter.index && existing.margin === countTranslations(page)) return existing.map;
			const map = buildMapOf(page, chapter);
			mapCache.set(page, {
				chapter: chapter.index,
				margin: countTranslations(page),
				map
			});
			return map;
		}
		/** How many translation paragraphs this plugin has inserted into a page. */
		function countTranslations(page) {
			return page.querySelectorAll("[data-cr-translation]").length;
		}
		/**
		* Build an offset map for a page, keeping this plugin's own insertions out of it.
		*
		* The only thing this plugin inserts into a page is a translation paragraph, and
		* those are siblings of the paragraphs they belong to — so they sit *inside* the
		* element a map walks. Folding their text into the map would make it disagree
		* with `Chapter.text` and send the chapter down the raw-offset fallback, whose
		* text has no line breaks and therefore no divisible blocks; a second run of the
		* insertion would then find one block instead of twenty-nine.
		*
		* The clone exists only to be measured. Its runs name the clone's text nodes,
		* so they are discarded: what is taken from it is the block *ranges*, which are
		* character offsets and identical in the real page.
		*
		* @param page - the element holding the chapter's markup.
		* @param chapter - the chapter it holds.
		*/
		function buildMapOf(page, chapter) {
			if (!(countTranslations(page) > 0)) {
				const folded = buildTextMap(page);
				return folded.text === chapter.text ? folded : buildRawTextMap(page);
			}
			const copy = page.cloneNode(true);
			for (const element of [...copy.querySelectorAll("[data-cr-translation]")]) element.remove();
			const folded = buildTextMap(copy);
			const pristine = folded.text === chapter.text ? folded : buildRawTextMap(copy);
			const real = buildTextMap(page);
			return {
				text: pristine.text,
				runs: real.runs,
				blocks: pristine.blocks
			};
		}
		/** The last map built for a page element, keyed by that element. */
		const mapCache = /* @__PURE__ */ new WeakMap();
		/**
		* Rewrite a stored image name to the address this package serves it on.
		*
		* The Host stored each image under its own content hash, so a chapter's markup
		* carries a bare file name. This is the one place that name becomes a URL.
		*/
		function resolveImages(html, bookId) {
			return html.replace(/(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']+)\2/giu, (whole, prefix, quote, src) => {
				if (/^(?:https?:|data:|\/)/iu.test(src)) return whole;
				return `${prefix}${quote}${`/dsh-cool-reader/api/asset?bookId=${encodeURIComponent(bookId)}&name=${encodeURIComponent(src)}`}${quote}`;
			});
		}
		/**
		* The reading view.
		*
		* @param props - the book, its outline, and the reader's preferences.
		*/
		function ReadingView(props) {
			const { t, book, outline, preferences, onPreferences, onBack, focus } = props;
			const [chapter, setChapter] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(true);
			const [progress, setProgress] = (0, react.useState)(0);
			const [tocOpen, setTocOpen] = (0, react.useState)(false);
			/** Whether the AI companion's popover is up. It lives here because the panel is a
			* child of the dock, not of the bar the button sits in. */
			const [companionOpen, setCompanionOpen] = (0, react.useState)(false);
			/**
			* Every note of this book.
			*
			* The whole book's notes rather than this chapter's, because a click anywhere
			* in the prose has to answer "is this passage marked", and a chapter change
			* then costs no request: the marks are painted from what is already here.
			*
			* It is loaded once on mount and kept current by the writes this view makes.
			* A note made in the notes page while this view is open is the one case it
			* cannot see, and that page is not reachable without leaving this one.
			*/
			const [notes, setNotes] = (0, react.useState)([]);
			/** The passage the selection bar is drawn for, or null when nothing is selected. */
			const [selection, setSelection] = (0, react.useState)(null);
			/** The note whose sheet is open, and where the passage it marks sits. */
			const [sheet, setSheet] = (0, react.useState)(null);
			/** One line of feedback, shown as a toast. */
			const [notice, setNotice] = (0, react.useState)(null);
			/**
			* The AI companion's marks for the chapter on screen.
			*
			* Keyed to the chapter they were located in rather than replaced blindly, so a
			* slow answer that arrives after the reader has turned the page is dropped
			* instead of drawn over the new chapter's text.
			*/
			const [focusMarks, setFocusMarks] = (0, react.useState)(null);
			/** Whether the marks are still being found for the chapter on screen. */
			const [focusPhase, setFocusPhase] = (0, react.useState)("idle");
			/**
			* The translation of the chapter on screen, keyed to the chapter it belongs to.
			*
			* `null` is both "not asked for" and "asked for, still running": the phase below
			* distinguishes them, and the page draws the original until a translation for
			* *this* chapter arrives. A translation whose chapter index no longer matches is
			* dropped rather than drawn, for the same reason the focus marks are.
			*/
			const [translated, setTranslated] = (0, react.useState)(null);
			/**
			* Whether a translation is still being fetched for the chapter on screen.
			*
			* Separate from the marks' phase because the two answer at very different
			* speeds, and the control reports whichever is busy — see `companionPhase`.
			*/
			const [translationPhase, setTranslationPhase] = (0, react.useState)("idle");
			preferences.translationMode === "only" && preferences.translateReading && translated !== null && chapter !== null && (translated.chapterIndex, chapter.index);
			const scrollerRef = (0, react.useRef)(null);
			const pageRef = (0, react.useRef)(null);
			const dockRef = (0, react.useRef)(null);
			/** The AI companion's button, which the popover aligns to. */
			const companionRef = (0, react.useRef)(null);
			/** The dock's capsule, so the popover opens above whatever rows are up. */
			const barRef = (0, react.useRef)(null);
			/**
			* The reading view's own box.
			*
			* The bar and the sheet are positioned against it rather than against the
			* window: this page is a panel with the shell's chrome around it, and a
			* viewport coordinate would be off by however much that chrome occupies.
			*/
			const readerRef = (0, react.useRef)(null);
			/**
			* The offset map of the chapter on screen.
			*
			* Built once per rendered chapter rather than on every read: it walks every
			* text node, and a selection fires on every keystroke of a shift-select. A
			* ref rather than state because the map is read inside event handlers and
			* effects that must see the current one without re-subscribing.
			*/
			const mapRef = (0, react.useRef)(null);
			/** The chapter a restored offset still has to be applied to. */
			const pendingRestore = (0, react.useRef)(book.progress === null ? null : {
				index: book.progress.chapterIndex,
				offset: book.progress.offset
			});
			/**
			* The passage a jump from the notes page still has to scroll to.
			*
			* A `focus` outranks the stored progress: the reader asked for a particular
			* note, not for where they left off.
			*/
			const pendingFocus = (0, react.useRef)(focus ?? null);
			/**
			* The element a link into another chapter still has to scroll to.
			*
			* A link carries both the chapter and the id inside it (`ch7.xhtml#fig3`),
			* and the id can only be looked up once that chapter is on screen — so the
			* fragment waits here the way an offset does.
			*/
			const pendingFragment = (0, react.useRef)(null);
			const progressTimer = (0, react.useRef)(null);
			const measureFrame = (0, react.useRef)(null);
			/**
			* The character the viewport top was on before a font change reflowed the page.
			*
			* It is captured in the change's own event handler rather than in an effect:
			* by the time an effect runs the page has already been re-laid out, and the
			* scroll position it left behind no longer names the same character.
			*/
			const anchorAfterReflow = (0, react.useRef)(null);
			const firstChapter = Number.isInteger(book.progress?.chapterIndex) ? book.progress?.chapterIndex ?? 0 : 0;
			const load = (0, react.useCallback)(async (index, restoreOffset) => {
				setLoading(true);
				setError(null);
				const answer = await readChapter(book.id, index);
				if (answer.ok !== true) {
					pendingFragment.current = null;
					setError(answer.error);
					setLoading(false);
					return;
				}
				if (restoreOffset !== void 0) pendingRestore.current = {
					index,
					offset: restoreOffset
				};
				setChapter({
					index,
					title: answer.chapter.title,
					html: answer.chapter.html,
					text: answer.chapter.text,
					count: answer.chapterCount,
					previous: answer.previous,
					next: answer.next
				});
				setLoading(false);
			}, [book.id]);
			(0, react.useEffect)(() => {
				const restore = pendingRestore.current;
				const target = focus !== null && focus !== void 0 ? focus.chapterIndex : firstChapter;
				load(target, restore !== null && restore.index === target ? restore.offset : void 0);
			}, [book.id, firstChapter]);
			(0, react.useEffect)(() => {
				let live = true;
				fetchNotes(book.id).then((answer) => {
					if (!live || answer.ok !== true) return;
					setNotes(answer.notes);
				});
				return () => {
					live = false;
				};
			}, [book.id]);
			/**
			* Rebuild the offset map for the chapter that was just rendered.
			*
			* The map is built from the page rather than from `chapter.text` because the
			* page is what a selection is taken in; its text is then compared against the
			* chapter's, and a mismatch means this version's folding rule has drifted from
			* the Host's. That is not a reason to stop reading — it is a reason to fall
			* back to raw offsets, which place by position rather than by meaning, and to
			* say so once instead of misplacing every note silently.
			*/
			const mapWarning = (0, react.useRef)(false);
			(0, react.useLayoutEffect)(() => {
				const page = pageRef.current;
				if (chapter === null || page === null) {
					mapRef.current = null;
					return;
				}
				const folded = buildTextMap(page);
				if (folded.text === chapter.text) {
					mapRef.current = folded;
					return;
				}
				if (!mapWarning.current) {
					mapWarning.current = true;
					console.warn("[dsh-cool-reader] chapter projection mismatch; falling back to raw offsets", {
						chapter: chapter.index,
						expected: chapter.text.length,
						built: folded.text.length
					});
				}
				mapRef.current = buildRawTextMap(page);
			}, [chapter]);
			/**
			* Repaint the chapter's marks.
			*
			* It runs after the map is rebuilt, so a note is drawn against the same
			* offsets its selection was read in. A note that cannot be placed is counted
			* rather than dropped quietly: a passage that no longer exists in the chapter
			* means the book's stored text and its markup disagree, and the reader is the
			* only one who can decide what to do about that.
			*/
			(0, react.useEffect)(() => {
				const map = mapRef.current;
				if (chapter === null || map === null) return;
				const missed = paintNotes(map, notes, chapter.index);
				if (missed > 0) setNotice({
					id: Date.now(),
					text: t("note.error.missed").replace("{count}", String(missed))
				});
				return () => clearNotes();
			}, [
				chapter,
				notes,
				t
			]);
			/**
			* Ask for one chapter's marks, and remember the in-flight call.
			*
			* `fetchFocus` rejects on nothing — every failure comes back as `{ok:false}` —
			* so the only thing to remember is the promise, which a page turn cancels by
			* ignoring. A duplicate request for a chapter already being fetched is
			* returned rather than sent: the prefetch for chapter n+1 and the page turn
			* into it would otherwise be two model calls for the same text.
			*/
			const focusCalls = (0, react.useRef)(/* @__PURE__ */ new Map());
			(0, react.useEffect)(() => {
				focusCalls.current.clear();
			}, [book.id, preferences.focusReading]);
			const requestFocus = (0, react.useCallback)((index) => {
				const pending = focusCalls.current.get(index);
				if (pending !== void 0) return pending;
				const call = fetchFocus(book.id, index).finally(() => {
					focusCalls.current.delete(index);
				});
				focusCalls.current.set(index, call);
				return call;
			}, [book.id]);
			/**
			* Ask for the chapter's focus marks whenever the switch is on.
			*
			* The chapter is analysed as soon as it is on screen rather than as it is
			* scrolled into view: the answer is a property of the chapter, the reader
			* asked for the whole of it, and a line that appeared halfway down a
			* paragraph the reader had already passed would be a mark they never saw.
			*
			* The answer is applied only to the chapter it was asked for. A model call
			* takes seconds, and a reader turning pages while it runs must not have the
			* previous chapter's marks drawn over the new one.
			*/
			(0, react.useEffect)(() => {
				if (!preferences.focusReading || chapter === null) {
					setFocusMarks(null);
					setFocusPhase("idle");
					return;
				}
				const index = chapter.index;
				let live = true;
				setFocusPhase("working");
				requestFocus(index).then((answer) => {
					if (!live) return;
					if (answer.ok !== true) {
						setFocusPhase("idle");
						setNotice({
							id: Date.now(),
							text: t("focus.error").replace("{error}", answer.error)
						});
						setFocusMarks(null);
						return;
					}
					setFocusMarks({
						chapterIndex: index,
						spans: answer.focus.spans
					});
					setFocusPhase("idle");
					if (index + 1 < chapter.count && focusCalls.current.size === 0) requestFocus(index + 1).catch(() => void 0);
				});
				return () => {
					live = false;
				};
			}, [
				book.id,
				chapter,
				preferences.focusReading,
				requestFocus,
				t
			]);
			/** Paint the focus marks, on the map the notes were painted against. */
			(0, react.useEffect)(() => {
				const map = mapRef.current;
				if (map === null || focusMarks === null || chapter === null || focusMarks.chapterIndex !== chapter.index) {
					clearFocus();
					return;
				}
				paintFocus(map, focusMarks.spans);
			}, [chapter, focusMarks]);
			/**
			* Draw the paired translations, in `both` mode.
			*
			* Runs after the map is built and after the marks are painted, and inserts
			* paragraphs beside the chapter's own — see `translation-layer.ts` for why the
			* insertion is DOM rather than React. Every path out of this effect removes
			* what it inserted, so switching the mode back to `original`, changing the
			* chapter, or receiving a new translation cannot leave a stale paragraph
			* under a paragraph that has moved.
			*
			* `only` and `original` both insert nothing: the first rewrites the chapter's
			* own text nodes in place (see the next effect), and the second is the book as
			* imported.
			*/
			(0, react.useEffect)(() => {
				const page = pageRef.current;
				if (page === null || translated === null || chapter === null) return;
				if (!preferences.translateReading) return;
				if (preferences.translationMode !== "both") return;
				if (translated.chapterIndex !== chapter.index) return;
				return insertTranslations(page, currentMap(page, chapter), translated.blocks);
			}, [
				chapter,
				translated,
				preferences.translateReading,
				preferences.translationMode
			]);
			/**
			* Draw the translation *instead of* the chapter's words, in `only` mode.
			*
			* The chapter keeps its own markup: the pictures, their captions and the
			* rules between sections stay where the book put them, and only the text
			* nodes are rewritten. That distinction is the whole point — a chapter rebuilt
			* from the translated strings has no block for a picture, because a picture
			* contributes no characters to `Chapter.text` and so has no entry in the
			* translation at all.
			*
			* The effect restores the original words on the way out, which is what makes
			* switching back to `original` or `both` show the book again: React owns the
			* markup as one `innerHTML` string, and it has not changed, so React will not
			* re-render the subtree to undo this.
			*/
			(0, react.useEffect)(() => {
				const page = pageRef.current;
				if (page === null || translated === null || chapter === null) return;
				if (!preferences.translateReading) return;
				if (preferences.translationMode !== "only") return;
				if (translated.chapterIndex !== chapter.index) return;
				return replaceBlockTexts(page, currentMap(page, chapter), translated.blocks);
			}, [
				chapter,
				translated,
				preferences.translateReading,
				preferences.translationMode
			]);
			/**
			* The language this reader's translations are written in.
			*
			* The reader's own name when they typed one, and otherwise the language the
			* reading interface is in. The interface's language is read off
			* `<html lang>`, which the shell's locale service keeps current — `zh` becomes
			* `zh-CN` there — because the `t` seat answers translated strings and cannot
			* say which language it answered in. Resolved here rather than stored, so a
			* reader who switches DSH's language gets the next chapter in the new one.
			*/
			const translationLanguage = (0, react.useMemo)(() => {
				const named = (preferences.translationLanguage ?? "").trim();
				if (named !== "") return named;
				const tag = typeof document === "undefined" ? "" : document.documentElement.lang;
				return tag === "" ? "en" : tag;
			}, [preferences.translationLanguage]);
			/**
			* The same language as a name, for the popover's copy.
			*
			* The tag the translation is requested by is `zh-CN`, which is exactly right
			* for the Host and unreadable on screen. `Intl.DisplayNames` is CLDR's own
			* answer to "what is this language called, in the language the reader is
			* reading in", so the popover says 简体中文 to a Chinese reader and Japanese to
			* one reading in English. A tag the engine has no name for — or an engine
			* without `Intl.DisplayNames` — keeps the tag rather than showing nothing,
			* because a technical name is still true and a blank is not.
			*/
			const translationLanguageName = (0, react.useMemo)(() => {
				const tag = translationLanguage;
				if (typeof Intl.DisplayNames !== "function") return tag;
				try {
					const ui = typeof document === "undefined" ? "en" : document.documentElement.lang || "en";
					return new Intl.DisplayNames([ui], { type: "language" }).of(tag) ?? tag;
				} catch {
					return tag;
				}
			}, [translationLanguage]);
			(0, react.useEffect)(() => {
				setTranslated(null);
				setTranslationPhase("idle");
			}, [
				book.id,
				chapter?.index,
				translationLanguage
			]);
			/**
			* Ask for the chapter's translation whenever the switch is on.
			*
			* The two features share one phase in the control — it says "a model is
			* working" — but they run on separate effects: a translation is far slower
			* than the marks, and waiting for the slower one to finish before drawing the
			* dashes would hide an answer the reader had already received.
			*/
			(0, react.useEffect)(() => {
				if (!preferences.translateReading || chapter === null) {
					setTranslationPhase("idle");
					return;
				}
				const index = chapter.index;
				const language = translationLanguage;
				let live = true;
				setTranslationPhase("working");
				fetchTranslation(book.id, index, language).then((answer) => {
					if (!live) return;
					if (answer.ok !== true) {
						setTranslationPhase("idle");
						setNotice({
							id: Date.now(),
							text: t("translate.error").replace("{error}", answer.error)
						});
						return;
					}
					setTranslated({
						chapterIndex: index,
						blocks: answer.translation.blocks
					});
					setTranslationPhase("idle");
				});
				return () => {
					live = false;
				};
			}, [
				book.id,
				chapter,
				preferences.translateReading,
				translationLanguage,
				t
			]);
			/**
			* What the control's text says, when the two features disagree.
			*
			* `working` if either is running: the shimmer is the product's word for "a
			* model is working", and it is true while any call this control caused is
			* still in flight. Neither finishing early nor the other failing turns it off
			* while the other is still running.
			*/
			const companionPhase = focusPhase === "working" || translationPhase === "working" ? "working" : "idle";
			/**
			* Read how far into the chapter the viewport currently sits.
			*
			* A chapter shorter than its pane has nothing to scroll, so it counts as fully
			* seen rather than as zero: the reader is looking at all of it either way.
			*/
			const measureProgress = (0, react.useCallback)(() => {
				const scroller = scrollerRef.current;
				if (scroller === null) return;
				const span = scroller.scrollHeight - scroller.clientHeight;
				setProgress(span <= 0 ? 1 : Math.min(1, Math.max(0, scroller.scrollTop / span)));
			}, []);
			/** Coalesce the many scroll events of one gesture into one measurement. */
			const scheduleMeasure = (0, react.useCallback)(() => {
				if (measureFrame.current !== null) return;
				measureFrame.current = requestAnimationFrame(() => {
					measureFrame.current = null;
					measureProgress();
				});
			}, [measureProgress]);
			/**
			* Re-apply the restore once the chapter's images have taken their space.
			*
			* A chapter's pictures arrive from the asset route after the markup renders, so
			* the first measurement happens against images that are still 0px tall: the
			* character the reader left on sits higher in the flow than it will, and the
			* restore lands above it. Every image that finishes loading above the fold
			* pushes the text down again, so the position is re-applied against the
			* measured height — once per image, and only while a restore still owns the
			* scroll port.
			*
			* It stops as soon as the reader scrolls: from then on the position on screen
			* is theirs, not the stored one.
			*/
			const pendingImageRestore = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (chapter === null) return;
				const scroller = scrollerRef.current;
				const page = pageRef.current;
				if (scroller === null || page === null) return;
				const pending = pendingImageRestore.current;
				if (pending === null || pending.index !== chapter.index) return;
				/** Put the remembered character back under the top edge. */
				const settle = () => {
					const target = pendingImageRestore.current;
					const map = mapRef.current;
					if (target === null || map === null) return;
					const rect = boxOfOffset(map, target.offset);
					if (rect === null) return;
					scroller.scrollTop += rect.top - scroller.getBoundingClientRect().top - 8;
				};
				const images = [...page.querySelectorAll("img")].filter((image) => !image.complete);
				const onSettled = () => settle();
				for (const image of images) {
					image.addEventListener("load", onSettled);
					image.addEventListener("error", onSettled);
				}
				const release = () => {
					pendingImageRestore.current = null;
				};
				scroller.addEventListener("wheel", release, { passive: true });
				scroller.addEventListener("touchstart", release, { passive: true });
				scroller.addEventListener("keydown", release);
				return () => {
					for (const image of images) {
						image.removeEventListener("load", onSettled);
						image.removeEventListener("error", onSettled);
					}
					scroller.removeEventListener("wheel", release);
					scroller.removeEventListener("touchstart", release);
					scroller.removeEventListener("keydown", release);
				};
			}, [chapter]);
			/**
			* Restore the saved character offset, then report positions as they change.
			*
			* The offset is turned into a scroll position through the chapter's offset
			* map, which is the same correspondence an annotation is placed with: offsets
			* in, DOM ranges out.
			*/
			(0, react.useLayoutEffect)(() => {
				if (chapter === null) return;
				const scroller = scrollerRef.current;
				const page = pageRef.current;
				const map = mapRef.current;
				const coming = pendingFocus.current;
				if (coming !== null && coming.chapterIndex === chapter.index && scroller !== null && map !== null) {
					pendingFocus.current = null;
					pendingFragment.current = null;
					pendingRestore.current = null;
					const rect = boxOfOffset(map, coming.start);
					if (rect !== null) {
						const base = scroller.getBoundingClientRect();
						scroller.scrollTop += rect.top - base.top - scroller.clientHeight / 3;
					}
				} else if (pendingFragment.current !== null && pendingFragment.current.index === chapter.index) {
					const fragment = pendingFragment.current;
					pendingFragment.current = null;
					pendingRestore.current = null;
					pendingImageRestore.current = null;
					if (scroller !== null && page !== null) scrollToFragment(page, scroller, fragment.id);
				} else {
					const pending = pendingRestore.current;
					if (pending !== null && pending.index === chapter.index) {
						pendingRestore.current = null;
						if (scroller !== null && map !== null && pending.offset > 0) {
							const rect = boxOfOffset(map, pending.offset);
							if (rect !== null) {
								const base = scroller.getBoundingClientRect();
								scroller.scrollTop += rect.top - base.top - 8;
							}
							pendingImageRestore.current = {
								index: pending.index,
								offset: pending.offset
							};
						} else if (scroller !== null) scroller.scrollTop = 0;
					}
				}
				const frame = requestAnimationFrame(() => measureProgress());
				return () => cancelAnimationFrame(frame);
			}, [chapter, measureProgress]);
			/** Turn the current scroll position into a character offset. */
			const reportPosition = (0, react.useCallback)(() => {
				if (chapter === null) return;
				const scroller = scrollerRef.current;
				const map = mapRef.current;
				if (scroller === null || map === null) return;
				const offset = offsetAtViewportTop(map, scroller);
				saveProgress(book.id, chapter.index, offset);
			}, [book.id, chapter]);
			const onScroll = (0, react.useCallback)(() => {
				if (chapter === null) return;
				setSelection(null);
				scheduleMeasure();
				if (progressTimer.current !== null) clearTimeout(progressTimer.current);
				progressTimer.current = setTimeout(() => {
					progressTimer.current = null;
					reportPosition();
				}, PROGRESS_DEBOUNCE_MS);
			}, [
				chapter,
				reportPosition,
				scheduleMeasure
			]);
			/**
			* The newest `reportPosition`, for the unmount flush below.
			*
			* Kept in a ref so that flush can be declared once. A cleanup depending on the
			* reporting callback would also run on every chapter change, reporting a
			* position for the chapter that is already leaving the screen.
			*/
			const reportRef = (0, react.useRef)(reportPosition);
			(0, react.useLayoutEffect)(() => {
				reportRef.current = reportPosition;
			});
			(0, react.useLayoutEffect)(() => () => {
				if (progressTimer.current !== null) {
					clearTimeout(progressTimer.current);
					progressTimer.current = null;
					reportRef.current();
				}
			}, []);
			(0, react.useEffect)(() => () => {
				if (measureFrame.current !== null) cancelAnimationFrame(measureFrame.current);
			}, []);
			const chapterIndexRef = (0, react.useRef)(0);
			(0, react.useLayoutEffect)(() => {
				if (chapter !== null) chapterIndexRef.current = chapter.index;
			});
			(0, react.useEffect)(() => trackReading(book.id, () => chapterIndexRef.current), [book.id]);
			(0, react.useLayoutEffect)(() => {
				const offset = anchorAfterReflow.current;
				anchorAfterReflow.current = null;
				if (offset === null) return;
				const scroller = scrollerRef.current;
				const map = mapRef.current;
				if (scroller === null || map === null) return;
				const rect = boxOfOffset(map, offset);
				if (rect === null) return;
				scroller.scrollTop += rect.top - scroller.getBoundingClientRect().top;
			}, [preferences.fontSize, preferences.lineHeight]);
			(0, react.useEffect)(() => {
				const frame = requestAnimationFrame(() => measureProgress());
				return () => cancelAnimationFrame(frame);
			}, [
				measureProgress,
				preferences.fontSize,
				preferences.lineHeight
			]);
			(0, react.useEffect)(() => {
				const scroller = scrollerRef.current;
				if (scroller === null) return;
				const observer = new ResizeObserver(() => scheduleMeasure());
				observer.observe(scroller);
				return () => observer.disconnect();
			}, [scheduleMeasure]);
			const contentsRef = (0, react.useRef)(null);
			const restoreFocus = (0, react.useRef)(false);
			const tocWasOpen = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				const wasOpen = tocWasOpen.current;
				tocWasOpen.current = tocOpen;
				if (!wasOpen || tocOpen) return;
				if (restoreFocus.current) contentsRef.current?.focus();
				restoreFocus.current = false;
			}, [tocOpen]);
			(0, _deepseek_ai_dsh_client_ui_primitives.useDismissOnOutsidePointer)(dockRef, tocOpen, () => {
				restoreFocus.current = false;
				setTocOpen(false);
			});
			(0, react.useEffect)(() => {
				if (!tocOpen) return;
				const onKeyDown = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					restoreFocus.current = true;
					setTocOpen(false);
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [tocOpen]);
			const goto = (0, react.useCallback)((index) => {
				setTocOpen(false);
				if (chapter !== null && index === chapter.index) return;
				pendingRestore.current = {
					index,
					offset: 0
				};
				load(index);
			}, [chapter, load]);
			/**
			* Follow a chapter link from inside a chapter's prose.
			*
			* A link into the chapter already on screen only scrolls: reloading it would
			* throw away the reader's place for a jump of a few paragraphs.
			*/
			const followChapterLink = (0, react.useCallback)((index, fragment) => {
				if (chapter !== null && index === chapter.index) {
					const scroller = scrollerRef.current;
					const page = pageRef.current;
					if (scroller !== null && page !== null) scrollToFragment(page, scroller, fragment);
					return;
				}
				pendingFragment.current = {
					index,
					id: fragment
				};
				pendingRestore.current = null;
				load(index);
			}, [chapter, load]);
			const selectChapter = (0, react.useCallback)((index) => {
				restoreFocus.current = tocOpen;
				goto(index);
			}, [goto, tocOpen]);
			const seekTo = (0, react.useCallback)((fraction) => {
				const scroller = scrollerRef.current;
				if (scroller === null) return;
				const span = scroller.scrollHeight - scroller.clientHeight;
				if (span <= 0) return;
				scroller.scrollTop = Math.min(1, Math.max(0, fraction)) * span;
			}, []);
			const html = (0, react.useMemo)(() => chapter === null ? "" : resolveImages(chapter.html, book.id), [book.id, chapter]);
			/**
			* Change the text size, keeping the reader on the character they were on.
			*
			* The character is captured here, before React re-renders: the effect that
			* puts it back runs after the page has been re-laid out, and by then the pixel
			* offset has already stopped naming the same place.
			*/
			const stepFont = (0, react.useCallback)((nextSize) => {
				const scroller = scrollerRef.current;
				const map = mapRef.current;
				if (scroller !== null && map !== null) anchorAfterReflow.current = offsetAtViewportTop(map, scroller);
				onPreferences({
					...preferences,
					fontSize: nextSize
				});
			}, [onPreferences, preferences]);
			/**
			* Show the bar over a fresh selection, once the gesture that made it is over.
			*
			* `selectionchange` fires *throughout* a drag, so reading it there drew the
			* bar over a half-finished range and then moved it on every subsequent frame:
			* the control appeared while the reader was still dragging, wobbled along the
			* passage, and only settled at the end. The bar is a decision about a passage,
			* and a passage is not decided until the pointer is released.
			*
			* So the read waits for the gesture's own end — `pointerup` for a mouse or a
			* touch, `keyup` for shift-arrow — and `selectionchange` only records that
			* something is selected. A range that never got a matching end event (a
			* programmatic selection, a gesture that ended outside the window) is still
			* picked up by the `selectionchange` fallback after a short quiet period,
			* so no selection can leave the bar permanently unshown.
			*
			* The read is deferred by a frame in every path for the same reason as before:
			* the range reported before the frame is the one from the previous layout, and
			* measuring there puts the bar on the wrong line.
			*/
			const selectionFrame = (0, react.useRef)(null);
			/** Trailing read for a selection whose end event never arrived. */
			const selectionSettle = (0, react.useRef)(null);
			/** Whether a gesture is under way: a drag, a shift-select, a long press. */
			const gestureOpen = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				/**
				* Whether a pointer press landed on the selection bar itself.
				*
				* The bar's buttons act on the passage the bar was drawn for, so a press
				* there is not the start of a new selection and must not clear the one it is
				* about to read. This listener is on the document in the capture phase, so it
				* runs *before* the bar's own `stopPropagation` can help — measured, which is
				* why the check is here rather than left to the bar. The class name is the
				* one handle the two modules share; `SelectionBar` owns the markup.
				*
				* @param target - the event's target.
				*/
				const insideBar = (target) => target instanceof Element && target.closest(".dsh-cr-selbar") !== null;
				/**
				* Measure the current range and draw the bar for it.
				*/
				const measure = () => {
					if (selectionFrame.current !== null) return;
					selectionFrame.current = requestAnimationFrame(() => {
						selectionFrame.current = null;
						selectionSettle.current = null;
						if (sheet !== null) return;
						const page = pageRef.current;
						const map = mapRef.current;
						if (page === null || map === null || chapter === null) return;
						setSelection(readSelection(page, map, chapter.index));
					});
				};
				const clearSettle = () => {
					if (selectionSettle.current === null) return;
					clearTimeout(selectionSettle.current);
					selectionSettle.current = null;
				};
				const onSelectionChange = () => {
					if (gestureOpen.current) return;
					clearSettle();
					selectionSettle.current = setTimeout(measure, SELECTION_SETTLE_MS);
				};
				const onPointerDown = (event) => {
					if (insideBar(event.target)) return;
					gestureOpen.current = true;
					clearSettle();
					setSelection(null);
				};
				const onPointerEnd = (event) => {
					if (insideBar(event.target)) return;
					const wasOpen = gestureOpen.current;
					gestureOpen.current = false;
					clearSettle();
					if (wasOpen) measure();
				};
				const onKeyDown = (event) => {
					if (!event.shiftKey) return;
					if (gestureOpen.current) return;
					gestureOpen.current = true;
					clearSettle();
					setSelection(null);
				};
				const onKeyUp = () => {
					if (!gestureOpen.current) return;
					gestureOpen.current = false;
					clearSettle();
					measure();
				};
				document.addEventListener("selectionchange", onSelectionChange);
				document.addEventListener("pointerdown", onPointerDown, true);
				document.addEventListener("pointerup", onPointerEnd, true);
				document.addEventListener("pointercancel", onPointerEnd, true);
				document.addEventListener("keydown", onKeyDown, true);
				document.addEventListener("keyup", onKeyUp, true);
				return () => {
					document.removeEventListener("selectionchange", onSelectionChange);
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("pointerup", onPointerEnd, true);
					document.removeEventListener("pointercancel", onPointerEnd, true);
					document.removeEventListener("keydown", onKeyDown, true);
					document.removeEventListener("keyup", onKeyUp, true);
					clearSettle();
					gestureOpen.current = false;
					if (selectionFrame.current !== null) {
						cancelAnimationFrame(selectionFrame.current);
						selectionFrame.current = null;
					}
				};
			}, [chapter, sheet]);
			const dismissSelection = (0, react.useCallback)(() => setSelection(null), []);
			/**
			* Mark the selected passage, without writing anything about it.
			*
			* The mark is the whole record for a reader who wants to mark a line and move
			* on; a thought about it is added later from the sheet the mark opens.
			*
			* A passage carries one mark, so the Host folds this write into any note the
			* passage already had: the answer names the records it absorbed, and they have
			* to leave this page's list with it or a mark that is no longer in the store
			* would still be drawn and still open a sheet.
			*
			* A successful write says nothing: the mark appearing under the words *is* the
			* confirmation, and a toast over the passage the reader just marked covers the
			* thing they were looking at. Only a refusal has no other way to be noticed.
			*/
			const markSelection = (0, react.useCallback)(async (kind) => {
				const picked = selection;
				if (picked === null) return;
				setSelection(null);
				clearSelection();
				const answer = await saveNote({
					bookId: book.id,
					kind,
					anchor: picked.anchor,
					text: ""
				});
				if (answer.ok !== true) {
					setNotice({
						id: Date.now(),
						text: answer.error
					});
					return;
				}
				setNotes((current) => replaceNote(withoutNotes(current, answer.dropped), answer.note));
			}, [book.id, selection]);
			/**
			* Save what the sheet holds.
			*
			* A note keeps the mark it was made with: the words are what changed, so the
			* rule under the passage or the wash behind it stays where the reader put it.
			*
			* The card itself reports the write — the field closes and the new body is
			* drawn in its place — so nothing else announces it.
			*
			* @returns the failure to show in the card, or null when it was written.
			*/
			const saveSheet = (0, react.useCallback)(async (text) => {
				if (sheet === null) return null;
				const note = sheet.note;
				const answer = await saveNote({
					bookId: book.id,
					kind: note.kind,
					anchor: note.anchor,
					text,
					id: note.id
				});
				if (answer.ok !== true) return answer.error;
				setNotes((current) => replaceNote(withoutNotes(current, answer.dropped), answer.note));
				setSheet({
					note: answer.note,
					rect: sheet.rect
				});
				return null;
			}, [book.id, sheet]);
			/**
			* Delete the note the sheet is showing.
			*
			* @returns the failure to show, or null when it was removed.
			*/
			const removeSheet = (0, react.useCallback)(async () => {
				if (sheet === null) return null;
				const answer = await removeNote(book.id, sheet.note.id);
				if (answer.ok !== true) return answer.error;
				setNotes((current) => current.filter((candidate) => candidate.id !== sheet.note.id));
				setSheet(null);
				clearSelection();
				return null;
			}, [book.id, sheet]);
			/**
			* The note under one point of the page, or null.
			*
			* A highlight is a paint rather than an element, so the pointer has nothing to
			* land on: the character under it is worked out from its position and looked
			* up in the notes this chapter holds. That answer is what both the click and
			* the cursor use, which is why it is one function rather than two.
			*
			* @param x - the pointer's viewport x.
			* @param y - the pointer's viewport y.
			*/
			const noteAtPoint = (0, react.useCallback)((x, y) => {
				const page = pageRef.current;
				const map = mapRef.current;
				if (page === null || map === null || chapter === null) return null;
				const point = caretPoint(map, page, x, y);
				if (point === null) return null;
				return noteAtOffset(map, notes, chapter.index, point);
			}, [chapter, notes]);
			/**
			* Show that a lined passage is a control.
			*
			* A line that can be clicked and a line that cannot look identical, and the
			* reader has no other way to find out which is which — the only affordance a
			* highlight could offer is the cursor. Moving it onto the note's own text is
			* also what tells the reader the line belongs to a note rather than to the
			* book's own styling.
			*/
			const onPointerMove = (0, react.useCallback)((event) => {
				if (event.buttons !== 0) return;
				const over = noteAtPoint(event.clientX, event.clientY);
				const target = pageRef.current;
				if (target !== null) target.style.cursor = over === null ? "" : "pointer";
			}, [noteAtPoint]);
			const onPointerLeave = (0, react.useCallback)(() => {
				const page = pageRef.current;
				if (page !== null) page.style.cursor = "";
			}, []);
			/**
			* Open the note under the pointer, if the click landed on one.
			*
			* A link is left alone — the handler that owns links runs first and calls
			* `preventDefault` — and a press that the browser turned into a selection is
			* the start of a drag rather than a request to read a note.
			*/
			const openNoteAt = (0, react.useCallback)((event) => {
				if (event.defaultPrevented) return;
				const selection = window.getSelection();
				if (selection !== null && !selection.isCollapsed) return;
				const map = mapRef.current;
				if (map === null) return;
				const hit = noteAtPoint(event.clientX, event.clientY);
				if (hit === null) return;
				const rect = boxOfOffset(map, hit.anchor.start);
				if (rect === null) return;
				setSheet({
					note: hit,
					rect
				});
			}, [noteAtPoint]);
			/**
			* Whether the mode bar is on screen.
			*
			* Only while a translation of this chapter is on the page: the bar chooses how
			* something is shown, and a bar over the book with no translation behind it
			* would offer three answers to a question nobody asked. `original` keeps it up
			* — that is the mode a reader switches back *to* — so the condition is "this
			* chapter has a translation", not "a translation is being drawn".
			*/
			const translateBar = preferences.translateReading && translated !== null && chapter !== null && translated.chapterIndex === chapter.index && !companionOpen;
			const style = {
				"--dsh-cr-font-size": `${preferences.fontSize}px`,
				"--dsh-cr-line-height": String(preferences.lineHeight)
			};
			const fontIndex = FONT_SIZES.indexOf(preferences.fontSize);
			const fontSizeIndex = fontIndex < 0 ? 2 : fontIndex;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-reader",
				ref: readerRef,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelShadow, {
						className: "dsh-cr-reading",
						ref: scrollerRef,
						axis: "y",
						direction: "y",
						shadeSize: 40,
						barOpacity: READING_BAR_OPACITY,
						onScroll,
						children: loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: PAGE_CLASS,
							style,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: {
									textIndent: 0,
									opacity: .6
								},
								children: t("reader.loading")
							})
						}) : error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PAGE_CLASS,
							style,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: { textIndent: 0 },
								children: t("reader.error.chapter")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: {
									textIndent: 0,
									opacity: .7,
									fontSize: ".86em"
								},
								children: error
							})]
						}) : chapter === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PAGE_CLASS,
							style,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BookHead, {
									t,
									book
								}),
								chapter.title === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
									className: "dsh-cr-chapter-title",
									children: chapter.title
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									ref: pageRef,
									onClick: (event) => {
										followBookLink(event, pageRef.current, scrollerRef.current, followChapterLink);
										openNoteAt(event);
									},
									onAuxClick: (event) => blockBookAuxClick(event, pageRef.current),
									onPointerMove,
									onPointerLeave,
									dangerouslySetInnerHTML: { __html: html }
								})
							]
						})
					}),
					selection === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectionBar, {
						t,
						rect: selection.rect,
						container: readerRef.current,
						onMark: (kind) => void markSelection(kind),
						onDismiss: dismissSelection
					}),
					sheet === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-scrim",
						"aria-hidden": "true",
						onPointerDown: () => {
							setSheet(null);
							clearSelection();
						}
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(NoteSheet, {
						t,
						note: sheet.note,
						container: readerRef.current,
						anchorRect: sheet.rect,
						onClose: () => {
							setSheet(null);
							clearSelection();
						},
						onSave: saveSheet,
						onRemove: removeSheet
					}, sheet.note.id)] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-dock",
						ref: dockRef,
						children: [
							translateBar ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-cr-trbar",
								role: "group",
								"aria-label": t("translate.view"),
								children: TRANSLATION_MODES.map((mode) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dsh-cr-trbar-btn",
									"data-current": preferences.translationMode === mode ? "" : void 0,
									"aria-pressed": preferences.translationMode === mode,
									onClick: () => onPreferences({
										...preferences,
										translationMode: mode
									}),
									children: t(MODE_LABEL[mode])
								}, mode))
							}) : null,
							tocOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TocPanel, {
								t,
								outline,
								current: chapter === null ? null : chapter.index,
								onSelect: selectChapter
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-bar",
								role: "toolbar",
								"aria-label": t("reader.toolbar"),
								ref: barRef,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockButton, {
										label: t("reader.back"),
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconUndo2, { size: 16 }),
										onClick: onBack
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarSeparator, {}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockButton, {
										label: t("reader.contents"),
										buttonRef: contentsRef,
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconList, { size: 16 }),
										expanded: tocOpen,
										disabled: outline.filter((entry) => Number.isInteger(entry?.chapterIndex)).length <= 1,
										onClick: () => setTocOpen((open) => !open)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsh-cr-progress-group",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarSeparator, {}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChapterProgress, {
												t,
												value: progress,
												title: chapterTitle(t, chapter, progress),
												onSeek: seekTo
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarSeparator, {})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockButton, {
										label: t("font.smaller"),
										glyph: "A−",
										disabled: fontSizeIndex <= 0,
										onClick: () => stepFont(FONT_SIZES[Math.max(0, fontSizeIndex - 1)] ?? preferences.fontSize)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockButton, {
										label: t("font.larger"),
										glyph: "A+",
										disabled: fontSizeIndex >= FONT_SIZES.length - 1,
										onClick: () => stepFont(FONT_SIZES[Math.min(FONT_SIZES.length - 1, fontSizeIndex + 1)] ?? preferences.fontSize)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarSeparator, {}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockButton, {
										label: t("reader.previous"),
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconArrowLeft, { size: 16 }),
										disabled: chapter === null || chapter.index <= 0,
										onClick: () => {
											if (chapter !== null) goto(chapter.index - 1);
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockButton, {
										label: t("reader.next"),
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconArrowRight, { size: 16 }),
										disabled: chapter === null || chapter.index + 1 >= chapter.count,
										onClick: () => {
											if (chapter !== null) goto(chapter.index + 1);
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarSeparator, { className: "dsh-cr-bar-sep-ai" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompanionControl, {
										t,
										focus: preferences.focusReading,
										translate: preferences.translateReading,
										phase: companionPhase,
										open: companionOpen,
										buttonRef: companionRef,
										onToggle: () => setCompanionOpen((wasOpen) => !wasOpen)
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompanionPanel, {
								t,
								focus: preferences.focusReading,
								translate: preferences.translateReading,
								language: translationLanguageName,
								open: companionOpen,
								triggerRef: companionRef,
								onFocus: (next) => onPreferences({
									...preferences,
									focusReading: next
								}),
								onTranslate: (next) => onPreferences({
									...preferences,
									translateReading: next
								}),
								onClose: () => setCompanionOpen(false)
							})
						]
					}),
					notice === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: notice.text,
						onDone: () => {
							setNotice((current) => current?.id === notice.id ? null : current);
						}
					}, notice.id)
				]
			});
		}
		/**
		* Which book is open, set as the first line of the page.
		*
		* The panel remembers the open book across page switches (see `resume.ts`), so a
		* visit can land in the middle of the library's books rather than on the shelf,
		* and a chapter title alone does not say which one this is.
		*
		* It is a line of the page rather than a bar, so it scrolls away with the prose
		* and adds no chrome above the measure — and it is a paragraph rather than a
		* heading, so it adds no level to the outline a screen reader walks.
		*/
		function BookHead(props) {
			const { t, book } = props;
			const author = book.author.trim() === "" ? t("reader.unknownAuthor") : t("reader.by").replace("{author}", book.author);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
				className: "dsh-cr-book-head",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-cr-book-head-title",
					children: book.title
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-cr-book-head-author",
					children: author
				})]
			});
		}
		/** The chapter a progress tooltip says the reader is in, and how far. */
		function chapterTitle(t, chapter, progress) {
			const percent = `${Math.round(progress * 100)}%`;
			if (chapter === null) return percent;
			return `${t("reader.chapterOf").replace("{index}", String(chapter.index + 1)).replace("{count}", String(chapter.count))} · ${percent}`;
		}
		/** The dictionary key each translation mode is drawn under. */
		const MODE_LABEL = {
			only: "translate.mode.only",
			original: "translate.mode.original",
			both: "translate.mode.both"
		};
		/** A hairline between two groups of dock controls. */
		function BarSeparator(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: props.className === void 0 ? "dsh-cr-bar-sep" : `dsh-cr-bar-sep ${props.className}`,
				"aria-hidden": "true"
			});
		}
		/**
		* One action in the dock, with its name above it on hover or focus.
		*
		* Most actions draw a glyph from `@dsh-cool/icons`. The two font steps do not:
		* they set text, because "smaller" and "larger" in this control mean a *size*,
		* and the letters that already say so — A− and A+ — read at a glance where a
		* pair of plus and minus signs would have to be told apart from the page
		* navigation beside them.
		*
		* The bubble hangs off a wrapper span rather than the button: a disabled button
		* emits no pointer events of its own, so a bubble anchored to one would never
		* appear on the two controls that most need explaining — the end of the book and
		* the end of the font sizes.
		*/
		function DockButton(props) {
			const { label, onClick, icon, glyph, disabled = false, expanded, buttonRef } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
				label,
				side: "top",
				delayMs: TOOLTIP_DELAY_MS,
				portal: true,
				maxWidth: TOOLTIP_MAX_WIDTH,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-cr-dock-tip",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						ref: buttonRef,
						className: "dsh-cr-dock-btn",
						"aria-label": label,
						"aria-expanded": expanded,
						disabled,
						onClick,
						children: glyph === void 0 ? icon : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-cr-dock-glyph",
							"aria-hidden": "true",
							children: glyph
						})
					})
				})
			});
		}
		/**
		* The AI reading companion: its name, and the two switches behind it.
		*
		* A button that says what it is and opens a small popover holding both
		* features. The button's text is the name, so the reader never has to hover to
		* learn what the control is, and there is deliberately no tooltip: the popover
		* is one press away and says everything the bubble used to.
		*
		* ## The three states of the text
		*
		*   - **off**: both switches are off, and the name is painted in the bar's dim
		*     ink. Nothing is running, and nothing competes with the marks that are.
		*   - **working**: a model call is in flight, and the name runs the shell's own
		*     shimmer — the same sweep the transcript's reasoning rows use while a model
		*     thinks. That is the whole reason the effect is worth having: it is the
		*     product's existing word for "a model is working", not a second animation.
		*   - **on**: a switch is on and nothing is running, so the name is painted in
		*     the theme's accent. A cached chapter answers with no call, so it never
		*     leaves this state; a chapter the model still has to read puts the text
		*     back into `working` until the answer is on the page.
		*
		* The shimmer is `@dsh-cool/ui`'s `TextShimmer`, which is the shell's own
		* component: it keeps the text selectable and announces it once, drawing the
		* sweep over an inert duplicate. Reimplementing the sweep here would have been a
		* second speed and a second mask to keep in step with the transcript's.
		*
		* The switches themselves live in {@link CompanionPanel}, which has to be a
		* sibling of the bar rather than a child of it — see that component for why.
		*/
		function CompanionControl(props) {
			const { t, focus, translate, phase, open, buttonRef, onToggle } = props;
			const on = focus || translate;
			const busy = phase === "working";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				ref: buttonRef,
				className: "dsh-cr-ai-btn",
				"data-on": on || void 0,
				"data-busy": busy || void 0,
				"aria-expanded": open,
				"aria-haspopup": "dialog",
				"aria-busy": busy || void 0,
				onClick: onToggle,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.TextShimmer, {
					active: busy,
					className: "dsh-cr-ai-text",
					children: t("focus.label")
				})
			});
		}
		/**
		* The companion's popover: two switches over the dock.
		*
		* ## Why it is not drawn inside the bar
		*
		* The bar carries a `backdrop-filter`, and a filtered element is a *backdrop
		* root*: a blur inside it samples the bar itself, which is nearly empty, and
		* never the page behind. A translucent panel drawn there therefore stops being
		* glass and becomes plain 70% white — the prose shows through it at full
		* contrast, and two rows of labels over a line of text are unreadable. That was
		* the bug this shape fixes.
		*
		* So the panel is a sibling of the bar inside the dock, which carries no filter
		* of its own. Its blur then samples the page the way every menu in DSH does, and
		* `MenuSurface`'s material looks like the material.
		*
		* ## Where it sits
		*
		* Attached to the trigger: the panel's trailing edge lines up with the button's
		* and its bottom edge sits a few pixels above the button's top. The panel is a
		* popover, so it covers whatever row happens to be above the capsule — the
		* translation mode bar, when a chapter is translated. Clearing that bar instead
		* pushed the panel a whole row further up the page, where it stopped reading as
		* "this button's menu" and started reading as a card floating in the prose.
		*
		* The bar therefore stands down while the panel is open (see `ReadingView`'s
		* `translateBar`): a menu sized for two sentences is narrower than the three
		* pills above it, so an uncovered bar showed past both of the panel's edges.
		*
		* Escape and an outside press both close it, and Escape puts the keyboard back
		* on the trigger: the panel unmounts, and focus left on a removed node falls to
		* the page body, where the next Tab restarts from the top of the document.
		*/
		function CompanionPanel(props) {
			const { t, focus, translate, language, open, triggerRef, onFocus, onTranslate, onClose } = props;
			const panelRef = (0, react.useRef)(null);
			const [box, setBox] = (0, react.useState)(null);
			(0, _deepseek_ai_dsh_client_ui_primitives.useDismissOnOutsidePointer)(triggerRef, open, onClose, panelRef);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onKeyDown = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					onClose();
					triggerRef.current?.focus();
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [
				open,
				onClose,
				triggerRef
			]);
			(0, react.useLayoutEffect)(() => {
				if (!open) {
					setBox(null);
					return;
				}
				const place = () => {
					const trigger = triggerRef.current;
					const dock = trigger === null ? null : trigger.closest(".dsh-cr-dock");
					if (trigger === null || dock === null) return;
					const triggerBox = trigger.getBoundingClientRect();
					const dockBox = dock.getBoundingClientRect();
					const capsule = trigger.closest(".dsh-cr-bar");
					const ceilingBox = capsule === null ? trigger.getBoundingClientRect() : capsule.getBoundingClientRect();
					let bottom = dockBox.bottom - ceilingBox.top + COMPANION_PANEL_GAP;
					const height = panelRef.current?.offsetHeight ?? 0;
					const ceiling = (dock.parentElement?.getBoundingClientRect().top ?? 0) + COMPANION_PANEL_GAP;
					if (height > 0 && dockBox.bottom - bottom - height < ceiling) bottom = Math.max(0, dockBox.bottom - ceiling - height);
					setBox({
						right: Math.round(dockBox.right - triggerBox.right),
						bottom: Math.round(bottom)
					});
				};
				place();
				window.addEventListener("resize", place);
				const dock = triggerRef.current?.closest(".dsh-cr-dock");
				const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
				if (dock !== void 0 && dock !== null) observer?.observe(dock);
				if (panelRef.current !== null) observer?.observe(panelRef.current);
				return () => {
					window.removeEventListener("resize", place);
					observer?.disconnect();
				};
			}, [open, triggerRef]);
			if (!open || box === null) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.MenuSurface, {
				ref: panelRef,
				className: "dsh-cr-ai-pop",
				role: "dialog",
				"aria-label": t("focus.label"),
				style: {
					right: box.right,
					bottom: box.bottom
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompanionRow, {
					label: t("focus.focusLabel"),
					hint: t("focus.focusHint"),
					checked: focus,
					onChange: onFocus
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompanionRow, {
					label: t("focus.translateLabel"),
					hint: language === "" ? t("focus.translateHint") : t("focus.translateHintLanguage").replace("{language}", language),
					checked: translate,
					onChange: onTranslate
				})]
			});
		}
		/**
		* One switch in the companion's popover.
		*
		* The row is the shell's field shape — a title, a hint under it, and the switch
		* on the trailing edge — restated here rather than taken from
		* `SettingsValueField`, which is a text field. The hint is the sentence that
		* says what the switch does, so it carries the shell's own secondary label
		* colour instead of a colour invented for this panel.
		*/
		function CompanionRow(props) {
			const { label, hint, checked, onChange } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-ai-row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-ai-row-copy",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-cr-ai-row-label",
						children: label
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-cr-ai-row-hint",
						children: hint
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
					checked,
					label,
					className: "dsh-cr-ai-row-switch",
					onChange
				})]
			});
		}
		/**
		* How far into the chapter the viewport is, and a way to move it.
		*
		* The track is a slider rather than a read-only bar so a reader can jump inside
		* a long chapter without scrolling to it: a pointer press seeks and drags, and
		* the arrow keys step the same way.
		*
		* No number is printed beside the track. The fill already answers "how far in"
		* at a glance, and a caption that changes on every scroll reads as a readout
		* competing with the prose rather than as a control. The percentage survives
		* where it is asked for rather than always on: in the track's tooltip, and as the
		* slider's `aria-valuetext` for a reader who cannot see the fill at all.
		*/
		function ChapterProgress(props) {
			const { t, value, title, onSeek } = props;
			const trackRef = (0, react.useRef)(null);
			const percent = Math.round(value * 100);
			const fractionAt = (clientX) => {
				const track = trackRef.current;
				if (track === null) return 0;
				const rect = track.getBoundingClientRect();
				if (rect.width <= 0) return 0;
				return (clientX - rect.left) / rect.width;
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-progress",
				title,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: trackRef,
					className: "dsh-cr-progress-track",
					role: "slider",
					tabIndex: 0,
					"aria-label": t("reader.progress"),
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-valuenow": percent,
					"aria-valuetext": `${percent}%`,
					onPointerDown: (event) => {
						event.currentTarget.setPointerCapture(event.pointerId);
						onSeek(fractionAt(event.clientX));
					},
					onPointerMove: (event) => {
						if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
						onSeek(fractionAt(event.clientX));
					},
					onPointerUp: (event) => {
						if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
					},
					onKeyDown: (event) => {
						const next = event.key === "ArrowLeft" || event.key === "ArrowDown" ? value - .05 : event.key === "ArrowRight" || event.key === "ArrowUp" ? value + .05 : event.key === "Home" ? 0 : event.key === "End" ? 1 : null;
						if (next === null) return;
						event.preventDefault();
						onSeek(next);
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-cr-progress-fill",
						style: { width: `${percent}%` }
					})
				})
			});
		}
		/**
		* The book's contents, raised from the dock as a dark popover.
		*
		* A hundred-chapter book is the case this list is built for, and it is what the
		* first version got wrong in three ways: it opened at the first chapter rather
		* than at the one being read, its rows were cut off against the capsule's edge
		* with no sign that the list continued, and each title was forced onto one line,
		* which elided exactly the part of a Chinese chapter title that distinguishes it
		* from its neighbours. So the list opens centred on the current chapter, scrolls
		* through the shared edge fade, and lets a title run to a second line.
		*
		* A row carries the title and nothing else. An ordinal was printed beside each
		* one at first, and it read as a column of numbers competing with a book that
		* already numbers its own chapters; what a reader scans this list for is words.
		*/
		function TocPanel(props) {
			const { t, outline, current, onSelect } = props;
			const listRef = (0, react.useRef)(null);
			const entries = (0, react.useMemo)(() => outline.filter((entry) => Number.isInteger(entry?.chapterIndex)), [outline]);
			(0, react.useLayoutEffect)(() => {
				const list = listRef.current;
				if (list === null) return;
				const rows = list.querySelectorAll(".dsh-cr-toc-entry");
				const currentRow = current === null ? null : list.querySelector("[data-current]");
				const target = currentRow ?? rows[0];
				if (target === void 0 || target === null) return;
				if (currentRow !== null) list.scrollTop = Math.max(0, currentRow.offsetTop - (list.clientHeight - currentRow.offsetHeight) / 2);
				target.focus({ preventScroll: true });
			}, [current, entries.length]);
			const onListKeyDown = (event) => {
				if (![
					"ArrowDown",
					"ArrowUp",
					"Home",
					"End"
				].includes(event.key)) return;
				const rows = [...listRef.current?.querySelectorAll(".dsh-cr-toc-entry") ?? []];
				if (rows.length === 0) return;
				const at = rows.indexOf(document.activeElement);
				const next = event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 : event.key === "ArrowDown" ? Math.min(rows.length - 1, (at < 0 ? -1 : at) + 1) : Math.max(0, at < 0 ? 0 : at - 1);
				event.preventDefault();
				rows[next]?.focus();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("nav", {
				className: "dsh-cr-toc",
				"aria-label": t("reader.contents"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-toc-head",
					children: t("reader.contents")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelShadow, {
					className: "dsh-cr-toc-list",
					ref: listRef,
					axis: "y",
					direction: "y",
					shadeSize: TOC_SHADE_SIZE,
					barOpacity: TOC_BAR_OPACITY,
					onKeyDown: onListKeyDown,
					children: entries.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-cr-toc-entry",
						"data-depth": String(Math.min(2, entry.depth)),
						"data-current": current === entry.chapterIndex ? "" : void 0,
						title: entry.title,
						"aria-current": current === entry.chapterIndex ? "true" : void 0,
						onClick: () => onSelect(entry.chapterIndex),
						children: entry.title === "" ? `#${entry.chapterIndex + 1}` : entry.title
					}, `${entry.chapterIndex}-${entry.title}`))
				})]
			});
		}
		/**
		* The character offset under a screen point, if it lands on chapter text.
		*
		* `caretRangeFromPoint` answers for the viewport, so the point is used as given;
		* a click on the page's padding reports a range whose container is the page
		* element rather than a text node, which `offsetOfPoint` still places at the
		* first character the element holds — which is what makes a click just left of
		* the first word open the note on it rather than do nothing.
		*
		* @param map - the chapter's offset map.
		* @param page - the element holding the chapter's markup.
		* @param x - the click's viewport x.
		* @param y - the click's viewport y.
		*/
		function caretPoint(map, page, x, y) {
			const range = document.caretRangeFromPoint(x, y);
			if (range === null) return null;
			if (!page.contains(range.startContainer)) return null;
			return offsetOfPoint(map, range.startContainer, range.startOffset);
		}
		/**
		* Take the notes a write folded into another one out of a list.
		*
		* The Host merges a mark written over a passage that already carries one, and
		* answers with the ids it absorbed. Those records are gone from the store, so a
		* page that kept them would draw a mark nothing can open and offer a delete that
		* cannot be performed.
		*
		* @param notes - the notes on screen.
		* @param dropped - the ids the write absorbed, if the answer named any.
		*/
		function withoutNotes(notes, dropped) {
			if (dropped === void 0 || dropped.length === 0) return notes;
			return notes.filter((note) => !dropped.includes(note.id));
		}
		/**
		* Put one written note into a list, replacing the record it updates.
		*
		* @param notes - the notes on screen.
		* @param written - the note the Host just wrote.
		*/
		function replaceNote(notes, written) {
			const at = notes.findIndex((note) => note.id === written.id);
			if (at < 0) return [...notes, written];
			const next = [...notes];
			next[at] = written;
			return next;
		}
		// src/client/cover.tsx
		/**
		* The colours a book with no artwork can be bound in.
		*
		* These are hexes rather than `--dsw-*` tokens, and the difference is the
		* category: a binding is per-book data — it belongs to this book the way its
		* title does — while a token is a decision the appearance makes. Mixing each
		* one into `--dsw-alias-bg-module-platform` in the stylesheet is what makes the
		* board follow a light/dark switch; the hue itself must not, or the same book
		* would be rebound every time the theme changed.
		*
		* A curated set rather than a hue wheel: at the low saturation a cover needs,
		* generated hues walk through muddy olive and grey-red pairs that look like
		* mistakes. The six hues the shell's static palette offers are all vivid, and
		* at a cover's mix they washed out to near-white — measured on a shelf, they
		* were indistinguishable from the empty state. Eight muted tones read as cloth,
		* and every one was picked to sit under a theme-token mix.
		*
		* The order is the shelf's, not a rainbow's: adjacent entries are separated in
		* both hue and lightness, so two books that hash to neighbouring entries still
		* tell apart.
		*/
		const COVER_CLOTHS = [
			"#3f5b76",
			"#47695c",
			"#8a5348",
			"#96703f",
			"#6f6478",
			"#4d6a70",
			"#7d8163",
			"#545a66"
		];
		/**
		* Pick a book's cloth from its id.
		*
		* A hash rather than a position: the shelf re-sorts as books are imported and
		* removed, and a colour keyed to the index would change on an unrelated import.
		* The id is the content hash, so one book keeps its binding for life — and a
		* reader renaming it does not re-bind it, which is the point.
		*
		* @param id - the book's stable id.
		* @returns one entry of {@link COVER_CLOTHS}.
		*/
		function clothOf(id) {
			let hash = 0;
			for (const char of id) hash = hash * 31 + char.codePointAt(0) >>> 0;
			return COVER_CLOTHS[hash % COVER_CLOTHS.length];
		}
		/**
		* Draw one book's cover from the summary the Host returned.
		*
		* The precedence — the reader's upload, then the book's own jacket, then the
		* cloth board — is the Host's answer in `coverKind`, not a decision taken here.
		* The page draws whichever image that says, and draws the board only when the
		* answer is that there is none to draw.
		*
		* @param props.book - the book, whose cover kind and version address its image.
		* @param props.badge - an overlay drawn on the artwork, such as the progress
		*   capsule.
		* @param props.title - overrides the book's title, for a draft being edited.
		* @param props.author - overrides the book's byline, for the same reason.
		* @param props.prefer - asks for a slot other than the one in effect; the
		*   editor uses it to preview the jacket a removal would fall back to.
		* @returns the artwork, or the cloth board when there is none to draw.
		*/
		function BookCover(props) {
			const { book, badge = null, title, author, prefer } = props;
			const source = coverUrl(book, prefer);
			if (source !== null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-cover",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
					src: source,
					alt: "",
					loading: "lazy"
				}), badge]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClothCover, {
				id: book.id,
				title: title ?? book.title,
				author: author ?? book.author,
				badge
			});
		}
		/**
		* The cover drawn for a book with no artwork: a bound cloth board.
		*
		* Everything inside is decorative — the card's own title below already names
		* the book — so the block is hidden from assistive technology and the byline is
		* dropped rather than announced twice.
		*
		* @param props.id - the book's id, which picks the cloth.
		* @param props.title - the title set on the board.
		* @param props.author - the byline; omitted when empty.
		* @param props.badge - an overlay drawn on the board.
		*/
		function ClothCover(props) {
			const { id, title, author, badge = null } = props;
			const byline = author.trim();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-cover",
				"data-fallback": "",
				style: { "--dsh-cr-cloth": clothOf(id) },
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-cover-body",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-cr-cover-title",
						children: title
					}), byline === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-cr-cover-rule" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-cr-cover-author",
						title: byline,
						children: byline
					})] })]
				}), badge]
			});
		}
		// src/client/editor.tsx
		/**
		* The dialog that changes what one book is called, who it is by, and what it
		* looks like on the shelf.
		*
		* It is the shell's own `Modal`, so the portal, the mask, the focus trap,
		* Escape and returning focus to the menu row that opened it are the platform's.
		* What this module decides is the three fields, the instant check the fields
		* carry, and the order the Host is asked in.
		*
		* The cover is uploadable without leaving the card: the artwork on the left is
		* a button and a drop target at once, and a picked image is previewed locally
		* before anything is sent. That preview is the reason the draft is drawn through
		* `ClothCover` as well as `BookCover` — a book with no stored cover still has to
		* show the title being typed, and a book whose cover is being replaced has to
		* show the new one immediately.
		*
		* Saving is two requests, and the order is deliberate: the text is written
		* first, then the image. A failed upload therefore leaves the words saved and
		* says so, which is recoverable; the reverse would report "save failed" for a
		* change that had already landed and invite the reader to type it all again.
		*/
		/**
		* Edit one book.
		*
		* @param props - the book, the translator, and the two commands.
		* @returns the modal, which is open for as long as it is mounted.
		*/
		function BookEditor({ t, book, onClose, onSaved }) {
			const [title, setTitle] = (0, react.useState)(book.title);
			const [author, setAuthor] = (0, react.useState)(book.author);
			const [cover, setCover] = (0, react.useState)({ kind: "stored" });
			const [busy, setBusy] = (0, react.useState)(false);
			/** The one line above the fields a partial save or a refusal needs. */
			const [problem, setProblem] = (0, react.useState)(null);
			/** Whether a dragged file is over the cover frame, which brightens it. */
			const [dragging, setDragging] = (0, react.useState)(false);
			const fileRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => () => {
				if (cover.kind === "picked") URL.revokeObjectURL(cover.previewUrl);
			}, [cover]);
			const nextTitle = normalizeTitle(title);
			const nextAuthor = normalizeAuthor(author);
			const titleProblem = nextTitle === "" ? t("edit.error.title") : null;
			const titleTooLong = [...nextTitle].length > 200;
			const authorTooLong = [...nextAuthor].length > 120;
			const coverTooLarge = cover.kind === "picked" && cover.file.size > 8388608;
			const removable = cover.kind === "picked" || cover.kind === "stored" && book.coverKind === "uploaded";
			const changed = nextTitle !== book.title || nextAuthor !== book.author || cover.kind !== "stored";
			const canSave = !busy && !titleProblem && !titleTooLong && !authorTooLong && !coverTooLarge && changed;
			const pickCover = (file) => {
				if (file === void 0) return;
				setCover({
					kind: "picked",
					file,
					previewUrl: URL.createObjectURL(file)
				});
				setProblem(null);
			};
			const save = async () => {
				setBusy(true);
				setProblem(null);
				let saved = book;
				const text = {};
				if (nextTitle !== book.title) text.title = nextTitle;
				if (nextAuthor !== book.author) text.author = nextAuthor;
				if (text.title !== void 0 || text.author !== void 0) {
					const answer = await editBook(book.id, text);
					if (answer.ok !== true) {
						setBusy(false);
						setProblem(answer.error);
						return;
					}
					saved = answer.book;
				}
				if (cover.kind === "picked") {
					const answer = await uploadCover(saved.id, cover.file);
					if (answer.ok !== true) {
						setBusy(false);
						setProblem(t("edit.cover.failed").replace("{error}", answer.error));
						onSaved(saved);
						return;
					}
					saved = answer.book;
				} else if (cover.kind === "removed" && saved.coverKind !== "none") {
					const answer = await removeBookCover(saved.id);
					if (answer.ok !== true) {
						setBusy(false);
						setProblem(answer.error);
						return;
					}
					saved = answer.book;
				}
				setBusy(false);
				onSaved(saved);
				onClose();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				onClose,
				title: t("edit.title"),
				description: t("edit.description"),
				closeLabel: t("edit.close"),
				className: "dsh-cr-edit-dialog",
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					onClick: onClose,
					disabled: busy,
					children: t("edit.cancel")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					onClick: () => void save(),
					disabled: !canSave,
					children: busy ? t("edit.saving") : t("edit.save")
				})] }),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: `${READER_ROOT_CLASS} dsh-cr-edit-scope`,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-edit",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-cr-edit-cover",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-cr-edit-art",
								"data-drop": dragging ? "" : void 0,
								onClick: () => fileRef.current?.click(),
								onDragOver: (event) => {
									if (!Array.from(event.dataTransfer.types).includes("Files")) return;
									event.preventDefault();
									setDragging(true);
								},
								onDragLeave: () => setDragging(false),
								onDrop: (event) => {
									event.preventDefault();
									setDragging(false);
									pickCover(event.dataTransfer.files[0]);
								},
								"aria-label": t("edit.cover.choose"),
								children: cover.kind === "picked" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-cr-cover",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
										src: cover.previewUrl,
										alt: ""
									})
								}) : cover.kind === "removed" ? book.coverKind === "uploaded" && book.sourceCoverUpdatedAt !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BookCover, {
									book,
									prefer: "source",
									title: nextTitle === "" ? book.title : nextTitle,
									author: nextAuthor
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClothCover, {
									id: book.id,
									title: nextTitle === "" ? book.title : nextTitle,
									author: nextAuthor
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BookCover, {
									book,
									title: nextTitle === "" ? book.title : nextTitle,
									author: nextAuthor
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-edit-cover-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconImageUp, { size: 14 }),
									onClick: () => fileRef.current?.click(),
									children: cover.kind === "stored" && book.coverKind !== "none" ? t("edit.cover.replace") : t("edit.cover.upload")
								}), removable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrash, { size: 14 }),
									onClick: () => {
										setCover(cover.kind === "picked" ? { kind: "stored" } : { kind: "removed" });
										setProblem(null);
									},
									children: t("edit.cover.remove")
								}) : null]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-cr-edit-fields",
							children: [
								problem === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-cr-edit-problem",
									role: "alert",
									children: problem
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: "dsh-cr-edit-label",
									htmlFor: "dsh-cr-edit-title",
									children: t("edit.field.title")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									id: "dsh-cr-edit-title",
									className: "dsh-cr-edit-input",
									value: title,
									modalAutofocus: true,
									spellCheck: false,
									autoComplete: "off",
									maxLength: 200,
									onChange: (event) => setTitle(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Enter" && canSave) {
											event.preventDefault();
											save();
										}
									}
								}),
								titleProblem === null && !titleTooLong ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-cr-edit-hint",
									role: "alert",
									children: titleProblem ?? t("edit.error.titleLong").replace("{max}", String(200))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: "dsh-cr-edit-label",
									htmlFor: "dsh-cr-edit-author",
									children: t("edit.field.author")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									id: "dsh-cr-edit-author",
									className: "dsh-cr-edit-input",
									value: author,
									spellCheck: false,
									autoComplete: "off",
									maxLength: 120,
									onChange: (event) => setAuthor(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Enter" && canSave) {
											event.preventDefault();
											save();
										}
									}
								}),
								authorTooLong ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-cr-edit-hint",
									role: "alert",
									children: t("edit.error.authorLong").replace("{max}", String(120))
								}) : null,
								coverTooLarge ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-cr-edit-hint",
									role: "alert",
									children: t("edit.error.coverLarge").replace("{max}", String(Math.round(MAX_COVER_BYTES / 1024 / 1024)))
								}) : null
							]
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/png,image/jpeg,image/gif,image/webp,image/bmp",
						hidden: true,
						onChange: (event) => {
							pickCover(event.target.files?.[0]);
							event.target.value = "";
						}
					})]
				})
			});
		}
		// src/client/notes-page.tsx
		/**
		* The notes page: every passage the reader has marked or written down, across
		* every book on the shelf.
		*
		* It is a view of the Reader panel rather than a panel of its own, because it is
		* reached from the shelf and returns to it. A second sidebar row would put two
		* entries for one plugin beside each other, and the page it opened would have to
		* rebuild the same library read.
		*
		* Filtering happens here rather than on the Host. A personal library's notes are
		* a few hundred rows at most, the page already holds them all after one request,
		* and a filter that never waits on a round trip is what makes switching between
		* "thoughts" and "all books" feel like a view rather than a query.
		*/
		/**
		* The four pills, in drawing order.
		*
		* The order is the reading one, not the data's: "all" first, then the three
		* marks, so the row itself explains what the page contains and the first pill is
		* the way back to everything.
		*/
		const KINDS = [
			{
				value: "all",
				label: "notes.kind.all"
			},
			{
				value: "underline",
				label: "note.kind.underline"
			},
			{
				value: "wavy",
				label: "note.kind.wavy"
			},
			{
				value: "highlight",
				label: "note.kind.highlight"
			}
		];
		/**
		* How far the list dissolves at an edge it continues past, in CSS pixels.
		*
		* A row's top padding plus its head line: deep enough that the card leaving the
		* fold dissolves from its title down instead of being sliced, and shallow enough
		* that a note in the middle of the pane is never hazy.
		*/
		const NOTES_SHADE_SIZE = 28;
		/**
		* Render the notes page.
		*
		* @param props - the translate seat and the two commands.
		*/
		function NotesView({ t, onBack, onLocate }) {
			const [state, setState] = (0, react.useState)({
				loading: true,
				error: null,
				notes: []
			});
			const [kind, setKind] = (0, react.useState)("all");
			const [query, setQuery] = (0, react.useState)("");
			const [bookId, setBookId] = (0, react.useState)("all");
			const [bookMenuOpen, setBookMenuOpen] = (0, react.useState)(false);
			/** The note waiting on a confirmation, held by id so the list can stay live. */
			const [confirming, setConfirming] = (0, react.useState)(null);
			const refresh = (0, react.useCallback)(async () => {
				const answer = await fetchNotes();
				if (answer.ok === true) setState({
					loading: false,
					error: null,
					notes: answer.notes
				});
				else setState({
					loading: false,
					error: answer.error,
					notes: []
				});
			}, []);
			(0, react.useEffect)(() => {
				refresh();
			}, [refresh]);
			/**
			* The books these notes belong to, in the order the notes name them.
			*
			* Derived from the notes rather than from the shelf: a filter that offers a
			* book with no notes in it is a row that can only come back empty.
			*/
			const books = (0, react.useMemo)(() => {
				const seen = /* @__PURE__ */ new Map();
				for (const note of state.notes) if (!seen.has(note.bookId)) seen.set(note.bookId, note.bookTitle);
				return [...seen.entries()].map(([id, title]) => ({
					id,
					title
				}));
			}, [state.notes]);
			const needle = query.trim().toLowerCase();
			/**
			* The notes the two menu filters admit, before the kind filter.
			*
			* The pills count this set rather than the whole library, so a count always
			* answers "how many would I see if I picked this" — a pill that reads 3 while
			* the current book holds none is a filter whose result is an empty page.
			*/
			const scoped = (0, react.useMemo)(() => state.notes.filter((note) => (bookId === "all" || note.bookId === bookId) && (needle === "" || note.anchor.quote.toLowerCase().includes(needle) || note.text.toLowerCase().includes(needle))), [
				bookId,
				needle,
				state.notes
			]);
			const counts = (0, react.useMemo)(() => {
				const total = {
					all: scoped.length,
					underline: 0,
					wavy: 0,
					highlight: 0
				};
				for (const note of scoped) total[note.kind] += 1;
				return total;
			}, [scoped]);
			const shown = (0, react.useMemo)(() => kind === "all" ? scoped : scoped.filter((note) => note.kind === kind), [kind, scoped]);
			(0, react.useEffect)(() => {
				if (bookId !== "all" && !books.some((book) => book.id === bookId)) setBookId("all");
			}, [bookId, books]);
			const drop = (0, react.useCallback)(async (note) => {
				const answer = await removeNote(note.bookId, note.id);
				setConfirming(null);
				if (answer.ok !== true) {
					await refresh();
					return;
				}
				setState((current) => ({
					...current,
					notes: current.notes.filter((entry) => entry.id !== note.id)
				}));
			}, [refresh]);
			const currentBook = books.find((book) => book.id === bookId);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("header", {
				className: state.notes.length === 0 ? "dsh-cr-header" : "dsh-cr-header dsh-cr-header-notes",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-column",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-notes-head",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconArrowLeft, { size: 14 }),
								onClick: onBack,
								children: t("notes.back")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
							className: "dsh-cr-page-title",
							children: t("notes.title")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-cr-page-sub",
							children: t("notes.description")
						}),
						state.notes.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-cr-toolbar",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-cr-search",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									className: "dsh-cr-search-field",
									type: "search",
									value: query,
									placeholder: t("notes.search"),
									"aria-label": t("notes.search"),
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSearch, { size: 14 }),
									spellCheck: false,
									autoComplete: "off",
									onChange: (event) => setQuery(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Escape" && query !== "") {
											event.preventDefault();
											setQuery("");
										}
									}
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
								open: bookMenuOpen,
								className: "dsh-cr-notes-book-wrap",
								anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									className: "dsh-cr-notes-book",
									"aria-haspopup": "menu",
									"aria-expanded": bookMenuOpen,
									onClick: () => setBookMenuOpen((open) => !open),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-notes-book-title",
										children: currentBook === void 0 ? t("notes.book.all") : currentBook.title
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDown, { size: 14 })]
								}),
								items: [{
									id: "all",
									label: t("notes.book.all")
								}, ...books.map((book) => ({
									id: book.id,
									label: book.title
								}))],
								selectedId: bookId,
								onSelect: (id) => {
									setBookMenuOpen(false);
									setBookId(id);
								},
								onClose: () => setBookMenuOpen(false),
								align: "end",
								side: "bottom"
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-notes-kinds",
							role: "group",
							"aria-label": t("notes.filter.kind"),
							children: KINDS.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Pill, {
								active: kind === entry.value,
								"aria-pressed": kind === entry.value,
								onClick: () => setKind(entry.value),
								children: [t(entry.label), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-notes-kind-count",
									children: counts[entry.value]
								})]
							}, entry.value))
						})] })
					]
				})
			}), state.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: t("notes.loading")
				})
			}) : state.error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: state.error
				})
			}) : state.notes.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-empty",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-title",
					children: t("notes.empty.title")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: t("notes.empty.body")
				})]
			}) : shown.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-empty",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: t("notes.empty.filtered")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					onClick: () => {
						setQuery("");
						setKind("all");
						setBookId("all");
					},
					children: t("notes.clear")
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelShadow, {
				className: "dsh-cr-notes-scroll",
				axis: "y",
				direction: "y",
				shadeSize: NOTES_SHADE_SIZE,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-column",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dsh-cr-notes-list",
						children: shown.map((note) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(NoteRow, {
							t,
							note,
							confirming: confirming === note.id,
							onLocate: () => onLocate(note),
							onAskRemove: () => setConfirming(note.id),
							onCancelRemove: () => setConfirming(null),
							onConfirmRemove: () => void drop(note)
						}, note.id))
					})
				})
			})] });
		}
		/**
		* One note in the list.
		*
		* The row reads top to bottom in the order a note is used: what was quoted,
		* what was written about it, and then — in one quiet line at the foot — which
		* mark it is, when it was made, where it lives, and the two things that can be
		* done with it. The passage comes first because it is the anchor; an earlier
		* layout put the metadata above it and every row began with three facts that
		* only matter once you have decided to keep reading.
		*
		* @param props - the note, its confirm state, and the three actions.
		*/
		function NoteRow(props) {
			const { t, note, confirming, onLocate, onAskRemove, onCancelRemove, onConfirmRemove } = props;
			const chapter = note.chapterTitle === "" ? t("notes.chapter").replace("{index}", String(note.anchor.chapterIndex + 1)) : note.chapterTitle;
			const [open, setOpen] = (0, react.useState)(false);
			const text = (0, react.useRef)(null);
			const more = (0, react.useRef)(null);
			/** Whether the thought is taller than its two-line clamp. */
			const [clipped, setClipped] = (0, react.useState)(false);
			/**
			* The width the clamped paragraph must keep clear for the control.
			*
			* Measured from the button itself rather than fixed in the stylesheet: the
			* label is "点击展开" in one locale and "Show more" in the other, and a reserve
			* wide enough for the English leaves a third of a Chinese line empty.
			*/
			const [reserve, setReserve] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				const element = text.current;
				if (element === null || open) return;
				const measure = () => {
					const clamped = element.getBoundingClientRect().height;
					element.style.display = "block";
					element.style.webkitLineClamp = "unset";
					const full = element.getBoundingClientRect().height;
					element.style.display = "";
					element.style.webkitLineClamp = "";
					setClipped(full - clamped > 1);
				};
				measure();
				if (typeof ResizeObserver === "undefined") return;
				const observer = new ResizeObserver(measure);
				observer.observe(element);
				return () => observer.disconnect();
			}, [note.text, open]);
			(0, react.useEffect)(() => {
				const element = more.current;
				if (element === null) return;
				const width = element.getBoundingClientRect().width;
				if (width > 0) setReserve(Math.ceil(width + 8));
			}, [
				clipped,
				open,
				note.text
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dsh-cr-note-row",
				"data-kind": note.kind,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("blockquote", {
						className: "dsh-cr-note-row-quote",
						title: note.anchor.quote,
						children: note.anchor.quote
					}),
					note.text === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-note-text",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							ref: text,
							className: "dsh-cr-note-row-body",
							"data-open": open ? "" : void 0,
							"data-clipped": clipped && !open ? "" : void 0,
							style: clipped && !open ? { "--dsh-cr-more-reserve": `${reserve}px` } : void 0,
							title: open ? void 0 : note.text,
							children: [note.text, clipped ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								ref: more,
								type: "button",
								className: "dsh-cr-note-more",
								"aria-expanded": open,
								onClick: () => setOpen((value) => !value),
								children: open ? t("notes.less") : t("notes.more")
							}) : null]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-note-row-foot",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-cr-note-row-meta",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
									tone: toneOf(note.kind),
									children: kindLabel(t, note.kind)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", {
									className: "dsh-cr-note-row-time",
									dateTime: note.createdAt,
									children: formatDay(note.createdAt)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-note-row-book",
									title: note.bookTitle,
									children: t("notes.bookRef").replace("{title}", note.bookTitle)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-note-row-sep",
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-note-row-chapter",
									title: chapter,
									children: chapter
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-note-row-actions",
							children: confirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsh-cr-note-row-ask",
									children: [t("notes.delete"), "?"]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: onCancelRemove,
									children: t("note.cancel")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "primary",
									size: "sm",
									onClick: onConfirmRemove,
									children: t("note.remove")
								})
							] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								onClick: onLocate,
								children: [t("notes.locate"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconArrowRight, { size: 13 })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								className: "dsh-cr-note-row-delete",
								onClick: onAskRemove,
								children: t("notes.delete")
							})] })
						})]
					})
				]
			});
		}
		/**
		* One note's kind, in the active language.
		*
		* @param t - the translate seat.
		* @param kind - the note's kind.
		*/
		function kindLabel(t, kind) {
			if (kind === "underline") return t("note.kind.underline");
			if (kind === "wavy") return t("note.kind.wavy");
			return t("note.kind.highlight");
		}
		/**
		* Which capsule tone a mark draws.
		*
		* The capsule names which of the three marks the row is; the marks are the same
		* family, so the tones only differ enough to keep two rows apart in a list.
		*
		* @param kind - the note's kind.
		*/
		function toneOf(kind) {
			if (kind === "underline") return "outline";
			if (kind === "wavy") return "neutral";
			return "info";
		}
		/**
		* The day a note was written, in the reader's own time zone.
		*
		* @param iso - the stored instant.
		*/
		function formatDay(iso) {
			const date = new Date(iso);
			if (Number.isNaN(date.getTime())) return "";
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const day = String(date.getDate()).padStart(2, "0");
			return `${date.getFullYear()}-${month}-${day}`;
		}
		// src/client/settings.tsx
		/**
		* The shelf's settings dialog.
		*
		* It holds the things a reader can change about the shelf itself rather than
		* about a book: which model the companion calls, whether titles are drawn under
		* the covers, which language it translates into, and whether the library is
		* carried away as one archive and brought back. All four are the shell's own
		* `Modal` and controls, so the mask, the focus trap, Escape and the action row
		* are the product's; what this module owns is the sections and what each one
		* does with a refusal.
		*
		* The title switch writes through immediately. It is a display preference on
		* this machine, so there is nothing to lose by leaving the dialog with it, and
		* an OK button on a one-field form would only be a second click for the same
		* change. The backup pair is different: exporting downloads a file, so it says
		* so while it runs, and importing rewrites the shelf, so it is the one action
		* here that reports a result.
		*/
		/**
		* The picker's sentences, read from this plugin's dictionary.
		*
		* `@dsh-cool/ui` has no locale seat of its own, so the component is handed its
		* copy rather than shipping a second language setting beside the page's.
		*/
		function pickerLabels(t) {
			return {
				label: t("shelf.model"),
				unknown: t("shelf.model.unknown"),
				search: t("shelf.model.search"),
				searchEmpty: t("shelf.model.searchEmpty"),
				empty: t("shelf.model.empty"),
				unavailable: t("shelf.model.unavailable"),
				effort: t("shelf.model.effort"),
				effortLoading: t("shelf.model.effortLoading"),
				effortFailed: t("shelf.model.effortFailed")
			};
		}
		/**
		* Hand one blob to the browser's own download machinery.
		*
		* @param blob - the archive.
		* @param fileName - the name the Host chose for it.
		*/
		function saveBlob(blob, fileName) {
			const url = URL.createObjectURL(blob);
			try {
				const anchor = document.createElement("a");
				anchor.href = url;
				anchor.download = fileName;
				anchor.rel = "noopener";
				document.body.append(anchor);
				anchor.click();
				anchor.remove();
			} finally {
				setTimeout(() => {
					URL.revokeObjectURL(url);
				}, 0);
			}
		}
		/**
		* One line of feedback under the backup pair.
		*
		* A job that finished is one word and nothing else. The counts were reported
		* first — how many were written, how many were skipped — and they read as a
		* receipt for a chore rather than as "done": three books already on the shelf is
		* not something a reader who just pressed Import needs to be told, and "skipped"
		* in particular sounds like a refusal even when nothing went wrong. A backup of
		* this library is either taken or it is not.
		*
		* The counts survive where they are news: books the archive carried but this
		* version could not store are named, because the reader's library is not
		* complete and they are the only one who can act on it.
		*
		* @param t - the plugin's translate seat.
		* @param outcome - the Host's answer: the payload, or the one failure shape.
		*/
		function describeRestore(t, outcome) {
			if (outcome.ok !== true) return {
				text: t("shelf.restore.failed").replace("{error}", outcome.error),
				tone: "bad"
			};
			const rejected = outcome.failed.length;
			const done = t("shelf.restore.done");
			if (rejected === 0) return {
				text: done,
				tone: "success"
			};
			return {
				text: `${done} · ${t("shelf.restore.rejected").replace("{count}", String(rejected))}`,
				tone: "bad"
			};
		}
		/**
		* Render the shelf's settings dialog.
		*
		* @param props - the current preference, the two commands and the close seat.
		* @returns the modal, open for as long as it is mounted.
		*/
		function ShelfSettings(props) {
			const { t, hideTitles, onHideTitles, language, onLanguage, onRestored, onClose } = props;
			const [exporting, setExporting] = (0, react.useState)(false);
			const [importing, setImporting] = (0, react.useState)(false);
			/** The one line the backup section reports, and how it reads. */
			const [notice, setNotice] = (0, react.useState)(null);
			const fileRef = (0, react.useRef)(null);
			/**
			* The model the AI companion calls, as the dialog found it.
			*
			* `null` is a state rather than "not loaded": it is how the colophon follows
			* DSH's current default until a reader pins a route. `settings` being null is
			* the separate "not read yet" state, which is what keeps an empty picker from
			* claiming the deployment has no models before it has been asked.
			*/
			const [settings, setSettings] = (0, react.useState)(null);
			/** The one line the model section reports when a write fails. */
			const [modelError, setModelError] = (0, react.useState)(null);
			const [savingModel, setSavingModel] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				let live = true;
				fetchModelSettings().then((answer) => {
					if (!live) return;
					if (answer.ok !== true) {
						setModelError(t("shelf.model.failed").replace("{error}", answer.error));
						return;
					}
					setSettings({
						model: answer.model,
						defaultModel: answer.defaultModel,
						groups: answer.groups
					});
				});
				return () => {
					live = false;
				};
			}, [t]);
			/**
			* Write the chosen route, and keep the field on what the Host stored.
			*
			* The write is optimistic in neither direction: the field shows the new route
			* only after the Host has answered, so a refused save leaves the picker naming
			* the route that is actually in force.
			*/
			const chooseModel = (0, react.useCallback)((next) => {
				setSavingModel(true);
				setModelError(null);
				saveModelSettings(next).then((answer) => {
					setSavingModel(false);
					if (answer.ok !== true) {
						setModelError(t("shelf.model.failed").replace("{error}", answer.error));
						return;
					}
					setSettings((current) => current === null ? current : {
						...current,
						model: answer.model
					});
				});
			}, [t]);
			const busy = exporting || importing;
			const exportNow = async () => {
				if (busy) return;
				setExporting(true);
				setNotice(null);
				const answer = await fetchBackup();
				setExporting(false);
				if (answer.ok !== true) {
					setNotice({
						text: t("shelf.backup.failed").replace("{error}", answer.error),
						tone: "bad"
					});
					return;
				}
				saveBlob(answer.blob, answer.fileName);
				setNotice({
					text: t("shelf.backup.done"),
					tone: "success"
				});
			};
			const importPicked = async (file) => {
				if (file === void 0 || busy) return;
				setImporting(true);
				setNotice(null);
				const answer = await restoreBackup(file);
				setImporting(false);
				setNotice(describeRestore(t, answer));
				if (answer.ok !== true) return;
				onRestored(answer);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				onClose,
				title: t("shelf.settings.title"),
				description: t("shelf.settings.description"),
				closeLabel: t("shelf.settings.close"),
				className: "dsh-cr-settings-dialog",
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					"data-modal-autofocus": true,
					onClick: onClose,
					children: t("shelf.settings.close")
				}),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-settings",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dsh-cr-settings-section",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-settings-label",
									children: t("shelf.model")
								}),
								settings === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-cr-settings-hint",
									children: t("shelf.model.loading")
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelPicker, {
									id: "dsh-cr-settings-model",
									labels: pickerLabels(t),
									groups: settings.groups,
									value: settings.model,
									defaultRoute: settings.defaultModel,
									disabled: savingModel,
									onChange: (route) => chooseModel(route),
									onReadEfforts: async (route) => {
										const answer = await fetchModelEfforts(route.provider, route.model);
										if (answer.ok === false) return {
											ok: false,
											error: answer.error
										};
										return answer;
									}
								}),
								modelError === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-cr-settings-notice",
									"data-tone": "bad",
									role: "alert",
									children: modelError
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
							className: "dsh-cr-settings-section",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-settings-row",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-cr-settings-copy",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-settings-label",
										children: t("shelf.hideTitles")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-settings-hint",
										children: t("shelf.hideTitles.hint")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-cr-settings-controls",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
										checked: hideTitles,
										label: t("shelf.hideTitles"),
										onChange: onHideTitles
									})
								})]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
							className: "dsh-cr-settings-section",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-settings-row dsh-cr-settings-row-wrap",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dsh-cr-settings-copy",
									htmlFor: "dsh-cr-settings-language",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-settings-label",
										children: t("shelf.language")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-settings-hint",
										children: t("shelf.language.hint")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-cr-settings-controls",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
										id: "dsh-cr-settings-language",
										className: "dsh-cr-settings-field",
										value: language,
										placeholder: t("shelf.language.placeholder"),
										maxLength: 60,
										onChange: (event) => onLanguage(event.target.value)
									})
								})]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dsh-cr-settings-section",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-settings-row dsh-cr-settings-row-wrap",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-cr-settings-copy",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-settings-label",
										children: t("shelf.backup")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-cr-settings-hint",
										children: t("shelf.backup.hint")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-cr-settings-actions",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconUpload, { size: 14 }),
										disabled: busy,
										onClick: () => {
											exportNow();
										},
										children: exporting ? t("shelf.backup.exporting") : t("shelf.backup.export")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconDownload, { size: 14 }),
										disabled: busy,
										onClick: () => fileRef.current?.click(),
										children: importing ? t("shelf.backup.importing") : t("shelf.backup.import")
									})]
								})]
							}), notice === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: "dsh-cr-settings-notice",
								"data-tone": notice.tone,
								role: notice.tone === "bad" ? "alert" : "status",
								children: [notice.tone === "success" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-settings-notice-glyph",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheck, { size: 13 })
								}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: notice.text })]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							ref: fileRef,
							type: "file",
							accept: `${BACKUP_EXTENSION},application/zip`,
							hidden: true,
							onChange: (event) => {
								importPicked(event.target.files?.[0]);
								event.target.value = "";
							}
						})
					]
				})
			});
		}
		// src/client/shelf.ts
		/**
		* The shelf's order and its three states, as pure functions.
		*
		* The rule is one sentence — the book opened last comes first, and everything
		* after it is grouped reading, then unread, then finished — but it is written
		* here rather than inside the grid so that the tabs, the counts and the order
		* cannot each grow their own version of it.
		*
		* The state a book is in comes from `statusOf` in the shared contract: the Host
		* derives it from the record, the page only draws it.
		*/
		/**
		* The tabs in drawing order.
		*
		* `all` first, then the three states in the order they are read: what is being
		* read, what has not been started, what is done. The row itself then explains
		* how the shelf is sorted, without a second line saying so.
		*/
		const SHELF_TABS = [
			"all",
			"reading",
			"unread",
			"finished"
		];
		/** The label each tab draws. */
		const SHELF_TAB_LABEL = {
			all: "library.status.all",
			reading: "library.status.reading",
			unread: "library.status.unread",
			finished: "library.status.finished"
		};
		/**
		* What an empty tab says.
		*
		* `all` is never drawn empty: the page answers an empty library with the import
		* invitation before this is reached. It is listed anyway so the table is total,
		* and it repeats that invitation's first line.
		*/
		const TAB_EMPTY = {
			all: "library.empty.title",
			reading: "library.empty.reading",
			unread: "library.empty.unread",
			finished: "library.empty.finished"
		};
		/**
		* Where a group sits in the order. Lower comes first.
		*
		* `all` has no rank of its own: it admits every book, so there is nothing to
		* group it by, and it is never looked up here.
		*/
		const GROUP_RANK = {
			reading: 0,
			unread: 1,
			finished: 2
		};
		/**
		* How many books each tab would show.
		*
		* Counted over the books the search admits, not the whole library: a tab that
		* reads 3 while the search excludes them is a tab whose result is an empty page.
		* That is the same rule the notes page's filter pills follow.
		*
		* @param books - the books the search is showing.
		* @returns one count per tab, with `all` being the total.
		*/
		function countByTab(books) {
			const counts = {
				all: books.length,
				reading: 0,
				unread: 0,
				finished: 0
			};
			for (const book of books) counts[statusOf(book)] += 1;
			return counts;
		}
		/**
		* Order the shelf the way its tabs promise.
		*
		* The book opened last is pinned first whatever state it is in — a reader who
		* just put a finished book down still expects it under their thumb — and the
		* rest follow their group: reading, then unread, then finished. Inside a group
		* the order the Host sent is kept, which is already most-recently-opened first,
		* so this sorts by group rank only and relies on `Array#sort` being stable (it
		* is, by spec).
		*
		* @param books - the books to order, in the Host's order.
		* @returns a new array; the input is not reordered.
		*/
		function orderShelf(books) {
			if (books.length <= 1) return [...books];
			let pinned = null;
			for (const book of books) {
				if (typeof book.openedAt !== "string" || book.openedAt === "") continue;
				if (pinned === null || book.openedAt > (pinned.openedAt ?? "")) pinned = book;
			}
			const rest = pinned === null ? [...books] : books.filter((book) => book !== pinned);
			rest.sort((left, right) => GROUP_RANK[statusOf(left)] - GROUP_RANK[statusOf(right)]);
			return pinned === null ? rest : [pinned, ...rest];
		}
		// src/client/stats-page.tsx
		/**
		* The statistics page: how much this reader has actually read, and when.
		*
		* It is a view of the Reader panel rather than a panel of its own, for the same
		* reason the notes page is: it is reached from the shelf and returns to it, and
		* a second sidebar row would put two entries for one plugin beside each other.
		*
		* Everything here is derived from one answer — the per-day totals — rather than
		* from a second question per block. The Host has already summed the sessions per
		* day, so the four period cards and the calendar are the same array read twice,
		* and a card can never disagree with the calendar about what happened on a day.
		*
		* The arithmetic is done in the reader's own calendar. A day key is `YYYY-MM-DD`
		* as the page wrote it at the time of reading, so "today" is a string comparison
		* against the local date and week boundaries are local midnights; a period built
		* from UTC would put a reader's Monday evening into the previous week.
		*/
		/**
		* The windows the calendar may show, widest first, ending with the current week.
		*
		* A year is the shape this chart is read in, and it is also what the card row
		* above asks about. A narrow pane cannot hold 52 columns at a readable size — at
		* 460px each cell came out 5px — so the window steps down to whole quarters
		* rather than squeezing the year into squares nobody can read or hover.
		*/
		const HEATMAP_WINDOWS = [
			52,
			26,
			13
		];
		/**
		* The smallest a calendar cell may be, in CSS pixels.
		*
		* Below about 11px a cell stops being a day: it cannot be pointed at, and a
		* four-step shade scale is not distinguishable in it. Measured on the page: a
		* 26-week window in a 382px card gives 11.8px cells and still reads as a grid,
		* which is why the bound sits just under that rather than at a round 12 — at 12
		* the same pane dropped to 13 weeks and the calendar grew to 26px cells, a
		* month of blocks where a week of days belongs.
		*/
		const MIN_CELL_PX = 11;
		/** The gap between cells and between columns, which the width has to absorb. */
		const CELL_GAP_PX = 3;
		/** How many steps the calendar's shade scale has above "nothing read". */
		const SHADE_LEVELS = 4;
		/** How far the list dissolves at an edge it continues past, in CSS pixels. */
		const STATS_SHADE_SIZE = 28;
		/** The four periods the cards report, in reading order. */
		const PERIODS = [
			{
				key: "today",
				label: "stats.period.today"
			},
			{
				key: "week",
				label: "stats.period.week"
			},
			{
				key: "month",
				label: "stats.period.month"
			},
			{
				key: "year",
				label: "stats.period.year"
			}
		];
		/**
		* Render the statistics page.
		*
		* @param props - the translate seat and the way back.
		*/
		function StatsView({ t, onBack }) {
			const [state, setState] = (0, react.useState)({
				loading: true,
				error: null,
				days: []
			});
			const refresh = (0, react.useCallback)(async () => {
				const answer = await fetchStats();
				if (answer.ok === true) setState({
					loading: false,
					error: null,
					days: answer.days
				});
				else setState({
					loading: false,
					error: answer.error,
					days: []
				});
			}, []);
			(0, react.useEffect)(() => {
				refresh();
			}, [refresh]);
			/**
			* The day keys to the time read in them.
			*
			* A day with no time in it is left out rather than stored as zero. The Host
			* already omits those — a day only exists once a session has been written
			* against it — but a zero that did reach here would paint a cell at the
			* lightest shade, which says "some reading" about a day that had none.
			*/
			const byDay = (0, react.useMemo)(() => {
				const map = /* @__PURE__ */ new Map();
				for (const entry of state.days) map.set(entry.day, (map.get(entry.day) ?? 0) + entry.ms);
				for (const [day, ms] of map) if (ms <= 0) map.delete(day);
				return map;
			}, [state.days]);
			/**
			* The time read since each period began.
			*
			* A period is a calendar boundary rather than a count of days back: "this
			* month" means the first of the month, and a reader on the 2nd who compares it
			* with a rolling 30 days would be reading two different questions.
			*/
			const totals = (0, react.useMemo)(() => {
				const now = /* @__PURE__ */ new Date();
				const bounds = {
					today: localDay(startOfDay(now)),
					week: localDay(startOfWeek(now)),
					month: localDay(new Date(now.getFullYear(), now.getMonth(), 1)),
					year: localDay(new Date(now.getFullYear(), 0, 1))
				};
				const sums = {
					today: 0,
					week: 0,
					month: 0,
					year: 0
				};
				for (const [day, ms] of byDay) for (const period of PERIODS) if (day >= bounds[period.key]) sums[period.key] += ms;
				return sums;
			}, [byDay]);
			const [calendarWidth, setCalendarWidth] = (0, react.useState)(0);
			const calendarRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				const element = calendarRef.current;
				if (element === null) return;
				const read = () => setCalendarWidth(element.clientWidth);
				read();
				if (typeof ResizeObserver === "undefined") return;
				const observer = new ResizeObserver(read);
				observer.observe(element);
				return () => observer.disconnect();
			}, [state.loading]);
			const weeks = (0, react.useMemo)(() => heatmapWeeks(weeksThatFit(calendarWidth)), [calendarWidth]);
			/**
			* The tallest day inside the window, which is what the shade scale is relative
			* to. Read from the window rather than from the whole history: a year whose
			* busiest day has scrolled out of it would otherwise leave the calendar almost
			* white for the months still being drawn.
			*
			* A day after today is `null` in the grid — it has to keep its shape — and is
			* skipped here because it has no reading to scale against.
			*/
			const peak = (0, react.useMemo)(() => {
				let tallest = 0;
				for (const week of weeks) for (const day of week.days) if (day !== null) tallest = Math.max(tallest, byDay.get(day) ?? 0);
				return Math.max(1, tallest);
			}, [weeks, byDay]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("header", {
				className: "dsh-cr-header dsh-cr-header-notes",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-column",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-notes-head",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconArrowLeft, { size: 14 }),
								onClick: onBack,
								children: t("stats.back")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
							className: "dsh-cr-page-title",
							children: t("stats.title")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-cr-page-sub",
							children: t("stats.description")
						})
					]
				})
			}), state.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: t("stats.loading")
				})
			}) : state.error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: state.error
				})
			}) : byDay.size === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-empty",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-title",
					children: t("stats.empty.title")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: t("stats.empty.body")
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelShadow, {
				className: "dsh-cr-stats-scroll",
				axis: "y",
				direction: "y",
				shadeSize: STATS_SHADE_SIZE,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-column",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
						className: "dsh-cr-stats-periods",
						"aria-label": t("stats.title"),
						children: PERIODS.map((period) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-cr-stats-period",
							"data-period": period.key,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-cr-stats-period-label",
								children: t(period.label)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-cr-stats-period-value",
								children: formatDuration(t, totals[period.key])
							})]
						}, period.key))
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-cr-stats-chart",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-stats-chart-head",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: "dsh-cr-stats-heading",
								children: t("stats.heatmap.title")
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-stats-chart-body",
							ref: calendarRef,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-stats-calendar",
								style: { maxWidth: `${calendarMaxWidth(weeks.length)}px` },
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsh-cr-stats-heatmap",
									role: "img",
									"aria-label": t("stats.heatmap.title"),
									children: weeks.map((week, column) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsh-cr-stats-week",
										children: week.days.map((cell, row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-cr-stats-cell",
											"data-level": cell === null ? "blank" : shadeOf(byDay.get(cell) ?? 0, peak),
											title: cell === null ? void 0 : dayTitle(t, cell, byDay.get(cell) ?? 0)
										}, `${column}-${row}`))
									}, week.start))
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-cr-stats-legend",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("stats.heatmap.less") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-cr-stats-cell",
											"data-level": "0"
										}),
										Array.from({ length: SHADE_LEVELS }, (_, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-cr-stats-cell",
											"data-level": String(index + 1)
										}, index)),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("stats.heatmap.more") })
									]
								})]
							})
						})]
					})]
				})
			})] });
		}
		/**
		* The locale the page is reading in, as a BCP 47 tag.
		*
		* Read off `<html lang>` rather than held here: the shell's locale service writes
		* the active language onto the document element (`zh` becomes `zh-CN`), and that
		* is the one signal already maintained for a page that has no other access to it.
		* A `t` seat only answers translated strings, so it cannot say which language it
		* answered in.
		*/
		function documentLocale() {
			const tag = typeof document === "undefined" ? "" : document.documentElement.lang;
			return tag === "" ? "en" : tag;
		}
		/**
		* One duration formatter per locale, built once.
		*
		* `Intl.DurationFormat` is CLDR's own answer to "how does this language write a
		* duration", which is why it is used instead of a table of unit words: Chinese
		* writes `1小时30分钟`, German `1 Std., 30 Min.`, Russian `1 ч 30 мин`, and each
		* is the form a reader of that language expects. A single `1 h 30 min` for every
		* language is only right for the several locales that happen to abbreviate to
		* exactly that, and reads as English to the ones that do not.
		*/
		const formatters = /* @__PURE__ */ new Map();
		/**
		* The formatter for one locale, or null when this engine has none.
		*
		* `Intl.DurationFormat` reached the standard recently (Chromium 147, Safari 16.4)
		* and older engines have no `Intl.DurationFormat` at all, so the absence is
		* recorded rather than retried: this page draws a duration per day cell and per
		* bar, and a capability probe on every one of them would be pure overhead.
		*
		* @param locale - the BCP 47 tag to format for.
		*/
		function formatterFor(locale) {
			const cached = formatters.get(locale);
			if (cached !== void 0) return cached;
			let built = null;
			if (typeof Intl.DurationFormat === "function") try {
				built = new Intl.DurationFormat(locale, { style: "narrow" });
			} catch {
				built = null;
			}
			formatters.set(locale, built);
			return built;
		}
		/**
		* A duration as the reader's own language writes it.
		*
		* Minutes are the unit because that is the resolution a session has: the timer
		* flushes once a minute, so a figure in seconds would be an average of sampling
		* noise rather than a measurement of reading.
		*
		* A duration under a minute has no number in it worth printing, and CLDR would
		* write `0 min`; that case is the one sentence the dictionaries still own.
		*
		* @param t - the translate seat, for the sub-minute wording and the fallback.
		* @param ms - the duration.
		*/
		function formatDuration(t, ms) {
			const minutes = Math.round(ms / 6e4);
			if (minutes <= 0) return t("stats.duration.none");
			const hours = Math.floor(minutes / 60);
			const rest = minutes % 60;
			const formatter = formatterFor(documentLocale());
			if (formatter !== null) {
				const parts = rest === 0 ? { hours } : hours === 0 ? { minutes } : {
					hours,
					minutes: rest
				};
				try {
					return formatter.format(parts);
				} catch {}
			}
			if (minutes < 60) return t("stats.duration.minutes").replace("{count}", String(minutes));
			if (rest === 0) return t("stats.duration.hoursExact").replace("{hours}", String(hours));
			return t("stats.duration.hours").replace("{hours}", String(hours)).replace("{minutes}", String(rest));
		}
		/**
		* One cell's title: the day and what was read on it.
		*
		* @param t - the translate seat.
		* @param day - the calendar day.
		* @param ms - the time read.
		*/
		function dayTitle(t, day, ms) {
			return t("stats.day").replace("{day}", day).replace("{duration}", formatDuration(t, ms));
		}
		/**
		* Which shade a day's reading draws.
		*
		* The scale is the square root of the day against the window's peak rather than
		* the plain share. Reading time is heavily skewed — one long Sunday beside a week
		* of ten-minute evenings — so a linear scale paints every ordinary day at level
		* one and the calendar reads as "one good day and the rest empty".
		*
		* @param ms - the time read that day.
		* @param peak - the largest day in the window.
		*/
		function shadeOf(ms, peak) {
			if (ms <= 0) return "0";
			const share = Math.sqrt(Math.min(1, ms / peak));
			return String(Math.min(SHADE_LEVELS, Math.max(1, Math.ceil(share * SHADE_LEVELS))));
		}
		/** A local midnight. */
		function startOfDay(date) {
			return new Date(date.getFullYear(), date.getMonth(), date.getDate());
		}
		/** The Monday of the week a date falls in. */
		function startOfWeek(date) {
			const day = startOfDay(date);
			return shiftDays(day, -((day.getDay() + 6) % 7));
		}
		/** A date moved by whole days, across month and year boundaries. */
		function shiftDays(date, days) {
			return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
		}
		/**
		* The widest window that still gives a readable cell at a measured width.
		*
		* @param width - the calendar's own width in CSS pixels, or 0 before it is
		*   measured, in which case the narrowest window is used so the first paint is
		*   never wider than the box.
		*/
		function weeksThatFit(width) {
			for (const weeks of HEATMAP_WINDOWS) if ((width - CELL_GAP_PX * (weeks - 1)) / weeks >= MIN_CELL_PX) return weeks;
			return HEATMAP_WINDOWS[HEATMAP_WINDOWS.length - 1];
		}
		/**
		* The widest the calendar may be drawn, in CSS pixels.
		*
		* Its cells are `1fr` columns, so an uncapped box keeps stretching them on a
		* wide pane. This is the width at which they reach {@link MAX_CELL_PX}.
		*
		* @param weeks - the window currently drawn.
		*/
		function calendarMaxWidth(weeks) {
			return weeks * 23 - CELL_GAP_PX;
		}
		/**
		* The calendar's columns: one per week, seven day keys each.
		*
		* The window ends with the current week, so the last column is the one being
		* read. Days after today are null rather than absent: the grid has to keep its
		* shape, and a cell that draws nothing is what tells the reader the column is
		* this week rather than a week that was never read.
		*
		* @param weeks - how many columns to draw, chosen by {@link weeksThatFit}.
		*/
		function heatmapWeeks(weeks) {
			const today = startOfDay(/* @__PURE__ */ new Date());
			const first = shiftDays(startOfWeek(today), -(weeks - 1) * 7);
			const columns = [];
			for (let column = 0; column < weeks; column += 1) {
				const start = shiftDays(first, column * 7);
				const days = Array.from({ length: 7 }, (_, row) => {
					const day = shiftDays(start, row);
					return day.getTime() > today.getTime() ? null : localDay(day);
				});
				columns.push({
					start: localDay(start),
					days
				});
			}
			return columns;
		}
		// src/client/library.tsx
		/**
		* The Reader panel.
		*
		* The page is the whole of the main area and has two states: the library grid,
		* and one book's reading view. They are states of one panel rather than two, so
		* opening a book is a move inside the page and going back returns to the grid
		* exactly as it was left.
		*
		* It is a global panel reached from the sidebar, not a conversation tab: a book
		* belongs to no session, and the library is the same wherever the reader is
		* working.
		*
		* The page owns no book data of its own. Every value is a plain record fetched
		* from the Host over this package's own same-origin routes (see `api.ts`); the
		* local state is which view is showing, which book is open, which chapter is
		* loaded, the import rows currently on screen, and the reading preferences.
		*
		* Reading preferences — font size and line height — live in `localStorage`
		* rather than on the Host: they are a property of this reader on this machine,
		* not of a book, and a preference that failed to save should not stop a book
		* from opening.
		*
		* The book that is open lives there too, and for a harder reason: this panel is
		* unmounted whenever the reader switches to another page, so `view` is rebuilt
		* from nothing on the way back. Where they were *inside* the book is the Host's
		* record; *which* book it was has to be written down here, or every visit would
		* open on the shelf again.
		*/
		/**
		* The suffixes the empty state lists, in a fixed order.
		*
		* Iterated off the contract's table so a format added to the importer is
		* advertised without a second edit; the order is written down because a set's
		* would follow insertion order, which is not a reading order.
		*/
		const FORMAT_SUFFIXES = [
			".epub",
			".md",
			".txt"
		].filter((suffix) => suffix in FORMAT_OF_SUFFIX);
		/**
		* The Reader panel.
		*
		* @param props - the shell's injected seats.
		*/
		function ReaderView({ t }) {
			const [view, setView] = (0, react.useState)({ kind: "library" });
			const [books, setBooks] = (0, react.useState)([]);
			const [loading, setLoading] = (0, react.useState)(true);
			const [libraryError, setLibraryError] = (0, react.useState)(null);
			const [notice, setNotice] = (0, react.useState)(null);
			const [importing, setImporting] = (0, react.useState)(false);
			const [dropping, setDropping] = (0, react.useState)(false);
			const [preferences, setPreferences] = (0, react.useState)(() => readPreferences());
			const [confirming, setConfirming] = (0, react.useState)(null);
			const [editing, setEditing] = (0, react.useState)(null);
			const [settingsOpen, setSettingsOpen] = (0, react.useState)(false);
			const [query, setQuery] = (0, react.useState)("");
			const [tab, setTab] = (0, react.useState)("all");
			const inputRef = (0, react.useRef)(null);
			/**
			* The book that was open when the reader last left this page.
			*
			* Read once at mount, into state rather than a ref: the restore below clears
			* the stored id when it fails, so a second read would see its own clear. It is
			* also the decision not to draw the shelf at all — the restore can only know a
			* book after the Host answers, but whether to draw the grid is known here — so
			* without it the page paints every cover for a frame and then replaces them
			* with a chapter, which reads as two navigations for one visit.
			*/
			const [rememberedBookId] = (0, react.useState)(readOpenBookId);
			const [restoring, setRestoring] = (0, react.useState)(rememberedBookId !== null);
			(0, react.useEffect)(() => {
				writePreferences(preferences);
			}, [preferences]);
			const refresh = (0, react.useCallback)(async () => {
				const answer = await fetchLibrary();
				if (answer.ok === true) {
					setBooks(answer.books);
					setLibraryError(null);
				} else setLibraryError(answer.error);
				setLoading(false);
			}, []);
			(0, react.useEffect)(() => {
				refresh();
			}, [refresh]);
			const runImport = (0, react.useCallback)(async (files) => {
				if (files.length === 0) return;
				setImporting(true);
				setNotice(null);
				const collected = [];
				for (const file of files) collected.push(await importFile(file));
				setImporting(false);
				await refresh();
				announce(t, collected, setNotice);
			}, [refresh]);
			/**
			* Show one book, or report why it could not be opened.
			*
			* The failure is announced only when the reader asked for this book. A restore
			* is not a request: a remembered book that is gone by now drops the page back
			* to the shelf, which is the answer they would have chosen anyway.
			*
			* @param bookId - the book to open.
			* @param announceFailure - whether a refusal is worth a toast.
			* @param jump - the passage to land on, and where the reader came from.
			*/
			const showBook = (0, react.useCallback)(async (bookId, announceFailure, jump) => {
				const answer = await openBook(bookId);
				if (answer.ok !== true) {
					if (announceFailure) setNotice({
						id: Date.now(),
						text: answer.error,
						tone: void 0
					});
					return false;
				}
				setView({
					kind: "reading",
					book: answer.book,
					outline: answer.outline,
					focus: jump?.focus ?? null,
					from: jump?.from ?? "library"
				});
				if (jump === void 0) writeOpenBookId(bookId);
				return true;
			}, []);
			const openBookById = (0, react.useCallback)((book) => {
				showBook(book.id, true);
			}, [showBook]);
			/** Open the notes page from the shelf. */
			const openNotes = (0, react.useCallback)(() => {
				writeOpenBookId(null);
				setView({ kind: "notes" });
			}, []);
			/** Open the statistics page from the shelf, for the same reason. */
			const openStats = (0, react.useCallback)(() => {
				writeOpenBookId(null);
				setView({ kind: "stats" });
			}, []);
			/**
			* Follow one note back to the passage it was written on.
			*
			* The book is opened through the same route the shelf uses, so its notes and
			* its progress arrive with it; the passage then decides the chapter and the
			* scroll, which is the one thing the shelf cannot express.
			*/
			const locateNote = (0, react.useCallback)((note) => {
				showBook(note.bookId, true, {
					focus: note.anchor,
					from: "notes"
				});
			}, [showBook]);
			const removeBookById = (0, react.useCallback)(async (book) => {
				const answer = await deleteBook(book.id);
				setConfirming(null);
				if (answer.ok !== true) {
					setNotice({
						id: Date.now(),
						text: answer.error,
						tone: void 0
					});
					return;
				}
				setBooks((current) => current.filter((entry) => entry.id !== book.id));
				if (readOpenBookId() === book.id) writeOpenBookId(null);
			}, []);
			const backToLibrary = (0, react.useCallback)(() => {
				const cameFrom = view.kind === "reading" ? view.from : "library";
				writeOpenBookId(null);
				setView(cameFrom === "notes" ? { kind: "notes" } : { kind: "library" });
				refresh();
			}, [refresh, view]);
			/**
			* Reopen the book that was open when this page was last left.
			*
			* The page is unmounted on every switch to another page, so this runs on the
			* way back, not just on a reload. The guard keeps it to one attempt: a restore
			* that fails — the book was removed elsewhere, or the id belongs to a library
			* this machine no longer has — must not be retried on every re-render.
			*
			* A failure is silent rather than announced. The reader never asked for this
			* book in this visit, so the shelf they land on is a complete answer; a toast
			* explaining a book they did not choose would only be noise. The stored id is
			* dropped so the next visit does not try it again.
			*/
			const restoreAttempted = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (restoreAttempted.current) return;
				restoreAttempted.current = true;
				const remembered = rememberedBookId;
				if (remembered === null) {
					setRestoring(false);
					return;
				}
				showBook(remembered, false).then((opened) => {
					if (!opened) writeOpenBookId(null);
					setRestoring(false);
				});
			}, [rememberedBookId, showBook]);
			const onDragOver = (0, react.useCallback)((event) => {
				if (view.kind !== "library" || restoring) return;
				if (!Array.from(event.dataTransfer.types).includes("Files")) return;
				event.preventDefault();
				setDropping(true);
			}, [restoring, view.kind]);
			const onDragLeave = (0, react.useCallback)((event) => {
				if (event.currentTarget.contains(event.relatedTarget)) return;
				setDropping(false);
			}, []);
			const onDrop = (0, react.useCallback)((event) => {
				if (view.kind !== "library" || restoring) return;
				event.preventDefault();
				setDropping(false);
				runImport(Array.from(event.dataTransfer.files));
			}, [
				restoring,
				runImport,
				view.kind
			]);
			const reading = view.kind === "reading";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: READER_ROOT_CLASS,
				onDragOver,
				onDragLeave,
				onDrop,
				children: [
					reading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReadingView, {
						t,
						book: view.book,
						outline: view.outline,
						preferences,
						onPreferences: setPreferences,
						onBack: backToLibrary,
						focus: view.focus
					}) : restoring ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-empty",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-empty-body",
							children: t("reader.loading")
						})
					}) : view.kind === "notes" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(NotesView, {
						t,
						onBack: () => setView({ kind: "library" }),
						onLocate: locateNote
					}) : view.kind === "stats" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatsView, {
						t,
						onBack: () => setView({ kind: "library" })
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LibraryView, {
						t,
						books,
						loading,
						error: libraryError,
						importing,
						query,
						hideTitles: preferences.hideTitles,
						tab,
						onQuery: setQuery,
						onTab: setTab,
						onImport: () => inputRef.current?.click(),
						onNotes: openNotes,
						onStats: openStats,
						onSettings: () => setSettingsOpen(true),
						onOpen: openBookById,
						onEdit: (book) => setEditing(book),
						onRemove: (book) => setConfirming(book)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: inputRef,
						type: "file",
						accept: ".epub,.md,.markdown,.txt",
						multiple: true,
						hidden: true,
						onChange: (event) => {
							const files = Array.from(event.target.files ?? []);
							runImport(files);
							event.target.value = "";
						}
					}),
					notice === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: notice.text,
						tone: notice.tone,
						onDone: () => {
							setNotice((current) => current?.id === notice.id ? null : current);
						}
					}, notice.id),
					dropping ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-drop",
						children: t("library.drop")
					}) : null,
					editing === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BookEditor, {
						t,
						book: editing,
						onClose: () => setEditing(null),
						onSaved: (book) => {
							setBooks((current) => current.map((entry) => entry.id === book.id ? book : entry));
							setEditing(null);
						}
					}),
					confirming !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmRemove, {
						t,
						book: confirming,
						onCancel: () => setConfirming(null),
						onConfirm: () => void removeBookById(confirming)
					}) : null,
					settingsOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ShelfSettings, {
						t,
						hideTitles: preferences.hideTitles,
						onHideTitles: (next) => setPreferences((current) => ({
							...current,
							hideTitles: next
						})),
						language: preferences.translationLanguage,
						onLanguage: (next) => setPreferences((current) => ({
							...current,
							translationLanguage: next
						})),
						onRestored: (payload) => {
							if (payload.restored > 0) refresh();
						},
						onClose: () => setSettingsOpen(false)
					}) : null
				]
			});
		}
		/** The library grid: every book, the import action, and the empty state. */
		function LibraryView(props) {
			const { t, books, loading, error, importing, query, hideTitles, tab, onQuery, onTab, onImport, onNotes, onStats, onSettings, onOpen, onEdit, onRemove } = props;
			const needle = query.trim().toLowerCase();
			const matched = needle === "" ? books : books.filter((book) => book.title.toLowerCase().includes(needle) || book.author.toLowerCase().includes(needle));
			const counts = countByTab(matched);
			const shown = orderShelf(tab === "all" ? matched : matched.filter((book) => statusOf(book) === tab));
			const emptyKey = query.trim() !== "" ? "library.search.empty" : TAB_EMPTY[tab];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("header", {
				className: "dsh-cr-header",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-column",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
							className: "dsh-cr-page-title",
							children: t("library.title")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-cr-page-sub",
							children: t("library.description")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-cr-toolbar",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-cr-search",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									className: "dsh-cr-search-field",
									type: "search",
									value: query,
									placeholder: t("library.search"),
									"aria-label": t("library.search"),
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSearch, { size: 14 }),
									spellCheck: false,
									autoComplete: "off",
									onChange: (event) => onQuery(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Escape" && query !== "") {
											event.preventDefault();
											onQuery("");
										}
									}
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-cr-toolbar-actions",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "primary",
										onClick: onImport,
										disabled: importing,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconDownload, { size: 14 }), importing ? t("library.importing") : t("library.import")]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										onClick: onNotes,
										children: t("notes.open")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										onClick: onStats,
										children: t("stats.open")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										className: "dsh-cr-settings-button",
										onClick: onSettings,
										"aria-label": t("shelf.settings.open"),
										title: t("shelf.settings.open"),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSettings, { size: 16 })
									})
								]
							})]
						}),
						books.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-shelf-tabs",
							role: "group",
							"aria-label": t("library.filter.status"),
							children: SHELF_TABS.map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Pill, {
								active: tab === value,
								"aria-pressed": tab === value,
								onClick: () => onTab(value),
								children: [t(SHELF_TAB_LABEL[value]), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsh-cr-shelf-count",
									children: counts[value]
								})]
							}, value))
						})
					]
				})
			}), loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: t("reader.loading")
				})
			}) : error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: error
				})
			}) : books.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-empty",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-empty-title",
						children: t("library.empty.title")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-empty-body",
						children: t("library.empty.body")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-formats",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-cr-formats-label",
							children: t("library.formats")
						}), FORMAT_SUFFIXES.map((suffix) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "outline",
							children: suffix
						}, suffix))]
					})
				]
			}) : shown.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-cr-empty",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-empty-body",
					children: emptyKey === "library.search.empty" ? t(emptyKey).replace("{query}", query.trim()) : t(emptyKey)
				})
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-ui-scroll",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-column",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-grid",
						children: shown.map((book) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BookCard, {
							t,
							book,
							hideTitle: hideTitles,
							onOpen: () => onOpen(book),
							onEdit: () => onEdit(book),
							onRemove: () => onRemove(book)
						}, book.id))
					})
				})
			})] });
		}
		/** One book: its cover, its title, and how far into it the reader is. */
		function BookCard(props) {
			const { t, book, hideTitle, onOpen, onEdit, onRemove } = props;
			const [menuOpen, setMenuOpen] = (0, react.useState)(false);
			const progress = book.progress ?? null;
			const fraction = readFraction(book);
			const finished = statusOf(book) === "finished";
			const percent = Math.max(1, Math.round(fraction * 100));
			const progressBadge = progress === null || book.chapterCount <= 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dsh-cr-cover-tag",
				title: t("library.progress"),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
					tone: "solid",
					children: finished ? t("library.finished") : `${percent}%`
				})
			});
			const menu = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dsh-cr-menu",
				onClick: (event) => event.stopPropagation(),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
					open: menuOpen,
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-cr-more",
						"aria-label": t("library.more"),
						title: t("library.more"),
						"aria-haspopup": "menu",
						"aria-expanded": menuOpen,
						onClick: () => setMenuOpen((open) => !open),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconMoreHorizontal, { size: 14 })
					}),
					items: [
						{
							id: "edit",
							label: t("library.edit"),
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconEdit, { size: 14 })
						},
						{
							type: "separator",
							id: "remove-separator"
						},
						{
							id: "remove",
							label: t("library.remove"),
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrash, { size: 14 }),
							danger: true
						}
					],
					onSelect: (id) => {
						setMenuOpen(false);
						if (id === "edit") onEdit();
						else if (id === "remove") onRemove();
					},
					onClose: () => setMenuOpen(false),
					align: "end",
					side: "bottom"
				})
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-card",
				role: "button",
				tabIndex: 0,
				"aria-label": book.title,
				onClick: onOpen,
				onKeyDown: (event) => {
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();
						onOpen();
					}
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-cover-wrap",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BookCover, {
						book,
						badge: progressBadge
					}), menu]
				}), hideTitle ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-cr-card-title",
					title: book.title,
					children: book.title
				})]
			});
		}
		/**
		* Turn one batch of import results into the single line a toast can carry.
		*
		* A toast is one line, and an import is one action, so the batch is summarised
		* rather than listed: a clean batch names the book it added, a troublesome one
		* leads with the failure because that is what the reader has to act on.
		*
		* @param t - the plugin's translate seat.
		* @param results - what the Host answered, one entry per file.
		* @param announce - receives the line, or null when there is nothing to say.
		*/
		function announce(t, results, announce) {
			const added = results.filter((result) => result.status === "added");
			const failed = results.filter((result) => result.status === "failed");
			const duplicate = results.filter((result) => result.status === "duplicate");
			if (added.length === 0 && failed.length === 0 && duplicate.length === 0) {
				announce(null);
				return;
			}
			if (failed.length > 0) {
				const first = failed[0];
				const text = failed.length === 1 ? describeFailure(t, first) : `${describeFailure(t, first)} ${t("import.moreFailed").replace("{count}", String(failed.length - 1))}`;
				announce({
					id: Date.now(),
					text,
					tone: void 0
				});
				return;
			}
			if (added.length > 0) {
				const text = added.length === 1 ? t("import.added").replace("{title}", added[0].book?.title ?? added[0].name) : t("import.addedMany").replace("{count}", String(added.length));
				announce({
					id: Date.now(),
					text,
					tone: "success"
				});
				return;
			}
			const text = duplicate.length === 1 ? t("import.duplicate").replace("{name}", duplicate[0].existing?.title ?? duplicate[0].name) : t("import.duplicateMany").replace("{count}", String(duplicate.length));
			announce({
				id: Date.now(),
				text,
				tone: void 0
			});
		}
		/** One failure, worded for the reader. */
		function describeFailure(t, result) {
			return t("import.failed").replace("{name}", result.name).replace("{error}", result.error ?? "");
		}
		/** Removing a book needs a confirmation, because its position goes with it. */
		function ConfirmRemove(props) {
			const { t, book, onCancel, onConfirm } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				style: {
					position: "absolute",
					inset: 0,
					zIndex: 40,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					background: "rgb(0 0 0 / 32%)"
				},
				onClick: onCancel,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						maxWidth: 420,
						margin: 20,
						padding: 20,
						borderRadius: 10,
						background: "var(--dsw-alias-bg-layer-1)",
						boxShadow: "var(--dsw-shadow-lv2)"
					},
					onClick: (event) => event.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 13,
								fontWeight: 500,
								marginBottom: 8
							},
							children: t("library.remove")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12.5,
								lineHeight: 1.65,
								color: "var(--dsw-alias-label-secondary)"
							},
							children: t("library.remove.confirm").replace("{title}", book.title)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								justifyContent: "flex-end",
								gap: 8,
								marginTop: 16
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								onClick: onCancel,
								children: t("library.cancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "primary",
								onClick: onConfirm,
								children: t("library.remove.action")
							})]
						})
					]
				})
			});
		}
		// src/client/index.ts
		/**
		* Client entry for dsh-cool-reader.
		*
		* Contributes one global panel: a row in `sidebar.panellist` and the page it
		* opens through the layout's root-scoped `main` keyed slot. Both carry the same
		* id, because the sidebar row addresses the main panel by it.
		*
		* This is deliberately **not** a `conversation.view`. A book is not a view of a
		* conversation: it belongs to no session, it outlives every session that opened
		* it, and the same library is reachable from wherever the reader is working. A
		* conversation tab would have put it beside Chat and Trajectory, one click away
		* from being closed with the session, and would have made the reading surface
		* share the transcript's composer and scrolling rules — none of which a library
		* wants.
		*
		* The tab's copy enters through the locale service, which owns the active
		* language and re-renders this entry when it changes: the dictionaries are
		* registered here, the slot entry declares the namespace it reads, and the
		* framework hands the rendered View the `t` seat bound to it.
		*/
		const name = "dsh-cool-reader/client";
		/**
		* The locale service is a required collaborator rather than an optional one:
		* the row and the page are worded entirely from its dictionaries, so a
		* composition without the service could only draw the wrong language.
		*/
		const inject = ["slots", "locale"];
		/**
		* The panel id shared by the sidebar row and the main panel.
		*
		* It is fresh rather than the id of a shipped panel, so the row is added beside
		* Plugins and Automated Tasks instead of replacing either of them.
		*/
		const PANEL_ID = "reader";
		function apply(ctx) {
			const slots = ctx.get("slots");
			if (slots === void 0) return;
			const locale = ctx.get("locale");
			ctx.effect(() => insertReaderStyles(), "dsh-cool-reader: styles");
			ctx.effect(() => locale.register(NS, DICTIONARIES), "dsh-cool-reader: dictionaries");
			const t = locale.bind(NS);
			slots.inject("main", () => slots.register({
				name: "main",
				key: PANEL_ID,
				locale: NS
			}, ReaderView));
			slots.inject("sidebar.panellist", () => slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: 30,
				locale: NS,
				label: () => t("view.reader")
			}, LibraryPanelIcon));
		}
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
