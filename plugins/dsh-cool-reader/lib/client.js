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
		// src/client/locales.ts
		/**
		* The copy of the Reader tab, in the two locales DSH ships.
		*
		* The two dictionaries must carry exactly the same keys: `zh` is typed as
		* `typeof en`, so a key added to one and forgotten in the other is a compile
		* error rather than a page that falls back mid-sentence.
		*/
		/** The dictionary namespace this plugin owns. */
		const NS = "coolReader";
		/** The English copy, which is also the fallback every lookup ends at. */
		const en = {
			"view.reader": "Reader",
			"library.title": "Bookshelf",
			"library.description": "Every book stays on this machine.",
			"library.search": "Search…",
			"library.progress": "Reading progress",
			"library.search.empty": "No book matches “{query}”.",
			"library.empty.title": "Your shelf is empty",
			"library.empty.body": "Drag in a file, or use the import button, to add a book.",
			"library.import": "Import",
			"library.importing": "Importing…",
			"library.count.one": "1 book",
			"library.count.many": "{count} books",
			"library.continue": "Continue reading",
			"library.open": "Open",
			"library.remove": "Remove from shelf",
			"library.remove.confirm": "Remove “{title}” from the shelf (the source file on disk is not deleted)?",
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
			"font.smaller": "Decrease font size",
			"font.larger": "Increase font size",
			"mode.scroll": "Scroll",
			"mode.paged": "Pages"
		};
		/** The Chinese copy. Typed against `en`, so a missing key fails the build. */
		const zh = {
			"view.reader": "阅读",
			"library.title": "书架",
			"library.description": "书籍是人类进步的阶梯",
			"library.search": "搜索…",
			"library.progress": "阅读进度",
			"library.search.empty": "没有匹配「{query}」的书。",
			"library.empty.title": "书架是空的",
			"library.empty.body": "通过拖入文件或点击导入按钮导入书籍",
			"library.import": "导入",
			"library.importing": "导入中…",
			"library.count.one": "1 本书",
			"library.count.many": "{count} 本书",
			"library.continue": "继续阅读",
			"library.open": "打开",
			"library.remove": "从书架移除",
			"library.remove.confirm": "将《{title}》从书架移除（磁盘上源文件不会被删除）？",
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
			"font.smaller": "缩小字号",
			"font.larger": "放大字号",
			"mode.scroll": "滚动",
			"mode.paged": "翻页"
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
			asset: `${API_PREFIX}/asset`
		};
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
		/** Strip control characters and fold every run of whitespace into one space. */
		function collapse(raw) {
			return raw.replace(/[\u0000-\u001f\u007f]/gu, " ").replace(/\s+/gu, " ").trim();
		}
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
		async function postJson(url, body) {
			try {
				const response = await fetch(url, {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(body),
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
			`.${UI_PREFIX}-panel[data-shade=x][data-shade-start][data-shade-end]{mask-image:linear-gradient(to right,#0000,#000 var(--dsh-ui-panel-shade,28px),#000 calc(100% - var(--dsh-ui-panel-shade,28px)),#0000),linear-gradient(#000,#000),linear-gradient(#000,#000)}`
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
		// src/client/preferences.ts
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
			lineHeight: 1.85
		};
		/** Read the stored preferences, falling back to the defaults on anything odd. */
		function readPreferences() {
			try {
				const raw = localStorage.getItem(PREFERENCES_KEY);
				if (raw === null) return { ...DEFAULT_PREFERENCES };
				const parsed = JSON.parse(raw);
				return {
					fontSize: typeof parsed.fontSize === "number" && FONT_SIZES.includes(parsed.fontSize) ? parsed.fontSize : DEFAULT_PREFERENCES.fontSize,
					lineHeight: typeof parsed.lineHeight === "number" && LINE_HEIGHTS.includes(parsed.lineHeight) ? parsed.lineHeight : DEFAULT_PREFERENCES.lineHeight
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
			`.${READER_ROOT_CLASS}{--dsh-cr-cover-radius:7px;--dsh-cr-cover-serif:'Songti SC','Noto Serif SC','Source Han Serif SC',STSong,SimSun,Georgia,serif;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:transparent;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.6}`,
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
			`.${READER_ROOT_CLASS} .dsh-cr-search{display:flex;align-items:center;flex:1 1 260px;min-width:0}`,
			`.${READER_ROOT_CLASS} .dsh-cr-search-field{display:flex;width:100%;flex:1 1 auto;min-width:0;height:36px}`,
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
			"@container (max-width:600px){",
			`.${READER_ROOT_CLASS} .dsh-cr-progress-group{display:none}`,
			"}",
			"@media (max-width:760px){",
			`.${READER_ROOT_CLASS} .${PAGE_CLASS}{padding-left:18px;padding-right:18px}`,
			"}",
			"@media (prefers-reduced-motion:reduce){",
			`.${READER_ROOT_CLASS} .dsh-cr-progress-fill,.${READER_ROOT_CLASS} .dsh-cr-dock-btn{transition:none!important}`,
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
			const { t, book, outline, preferences, onPreferences, onBack } = props;
			const [chapter, setChapter] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(true);
			const [progress, setProgress] = (0, react.useState)(0);
			const [tocOpen, setTocOpen] = (0, react.useState)(false);
			const scrollerRef = (0, react.useRef)(null);
			const pageRef = (0, react.useRef)(null);
			const dockRef = (0, react.useRef)(null);
			/** The chapter a restored offset still has to be applied to. */
			const pendingRestore = (0, react.useRef)(book.progress === null ? null : {
				index: book.progress.chapterIndex,
				offset: book.progress.offset
			});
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
				load(firstChapter, restore !== null && restore.index === firstChapter ? restore.offset : void 0);
			}, [book.id, firstChapter]);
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
					if (target === null) return;
					const rect = bandAtOffset(page, target.offset);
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
			* The offset is turned into a scroll position by walking the rendered text
			* nodes with a `TreeWalker`, the same way an annotation will later be placed:
			* offsets in, DOM ranges out.
			*/
			(0, react.useLayoutEffect)(() => {
				if (chapter === null) return;
				const scroller = scrollerRef.current;
				const page = pageRef.current;
				const fragment = pendingFragment.current;
				if (fragment !== null && fragment.index === chapter.index) {
					pendingFragment.current = null;
					pendingRestore.current = null;
					pendingImageRestore.current = null;
					if (scroller !== null && page !== null) scrollToFragment(page, scroller, fragment.id);
				} else {
					const pending = pendingRestore.current;
					if (pending !== null && pending.index === chapter.index) {
						pendingRestore.current = null;
						if (scroller !== null && page !== null && pending.offset > 0) {
							const rect = bandAtOffset(page, pending.offset);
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
				const page = pageRef.current;
				if (scroller === null || page === null) return;
				const offset = offsetAtViewportTop(scroller, page);
				saveProgress(book.id, chapter.index, offset);
			}, [book.id, chapter]);
			const onScroll = (0, react.useCallback)(() => {
				if (chapter === null) return;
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
			(0, react.useLayoutEffect)(() => {
				const offset = anchorAfterReflow.current;
				anchorAfterReflow.current = null;
				if (offset === null) return;
				const scroller = scrollerRef.current;
				const page = pageRef.current;
				if (scroller === null || page === null) return;
				const rect = bandAtOffset(page, offset);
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
				const page = pageRef.current;
				if (scroller !== null && page !== null) anchorAfterReflow.current = offsetAtViewportTop(scroller, page);
				onPreferences({
					...preferences,
					fontSize: nextSize
				});
			}, [onPreferences, preferences]);
			const style = {
				"--dsh-cr-font-size": `${preferences.fontSize}px`,
				"--dsh-cr-line-height": String(preferences.lineHeight)
			};
			const fontIndex = FONT_SIZES.indexOf(preferences.fontSize);
			const fontSizeIndex = fontIndex < 0 ? 2 : fontIndex;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-cr-reader",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelShadow, {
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
								onClick: (event) => followBookLink(event, pageRef.current, scrollerRef.current, followChapterLink),
								onAuxClick: (event) => blockBookAuxClick(event, pageRef.current),
								dangerouslySetInnerHTML: { __html: html }
							})
						]
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-cr-dock",
					ref: dockRef,
					children: [tocOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TocPanel, {
						t,
						outline,
						current: chapter === null ? null : chapter.index,
						onSelect: selectChapter
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-cr-bar",
						role: "toolbar",
						"aria-label": t("reader.toolbar"),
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
							})
						]
					})]
				})]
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
		/** A hairline between two groups of dock controls. */
		function BarSeparator() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dsh-cr-bar-sep",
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
		* The element containing the character at `offset` in a chapter's text, and how
		* far into that element's own text the offset falls.
		*
		* The chapter's text was projected from its markup on the Host by the same rule
		* this walk applies, so counting text nodes here lands on the same character.
		*
		* The offset is carried to the character, not to the element: a whole chapter in
		* one paragraph is ordinary, and an element-granular position would call every
		* scroll inside it "the top".
		*/
		function pointAtOffset(root, offset) {
			const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
			let seen = 0;
			let node = walker.nextNode();
			while (node !== null) {
				const length = node.textContent?.length ?? 0;
				if (seen + length >= offset) return {
					node,
					at: Math.min(length, Math.max(0, offset - seen))
				};
				seen += length;
				node = walker.nextNode();
			}
			return null;
		}
		/**
		* The box of the single character at `offset`.
		*
		* A range rather than an element's box, because the question is where one
		* character sits — an element's box says where the paragraph starts.
		*
		* @param root - the rendered page.
		* @param offset - a character offset into the chapter's text.
		*/
		function bandAtOffset(root, offset) {
			const point = pointAtOffset(root, offset);
			if (point === null) return null;
			const range = document.createRange();
			range.setStart(point.node, point.at);
			range.setEnd(point.node, Math.min(point.node.length, point.at + 1));
			const rect = range.getBoundingClientRect();
			if (rect.height === 0 && rect.width === 0) {
				const element = point.node.parentElement;
				return element === null ? null : element.getBoundingClientRect();
			}
			return rect;
		}
		/**
		* The character offset of the first character visible at the scroll port's top.
		*
		* This is the inverse of {@link pointAtOffset}, and it is exact rather than
		* per-element: the text node crossing the top edge is found first, then the
		* character inside it by bisection over ranges, because a paragraph can be the
		* whole screen and its start is usually scrolled well out of sight.
		*
		* The predicate measures the line a character sits on, so the range it tests
		* ends *after* that character: a range ending at `mid` covers the lines up to
		* character `mid - 1` and answers for the previous line, which lands the reported
		* position one line too far down — measured as a restore that jumped a line
		* ahead on every return.
		*
		* A node whose own text has no box is skipped. An EPUB's markup arrives with the
		* whitespace between its tags, so a chapter opens with a run of `\n` nodes that
		* lay out at the origin with a zero-height rect: their `bottom` (0) satisfies
		* `>= base.top` (0), and taking the first of them reported offset 0 no matter
		* how far down the reader had scrolled — which is why a real book always resumed
		* at the top of its chapter while a whitespace-free fixture resumed correctly.
		*/
		function offsetAtViewportTop(scroller, page) {
			const base = scroller.getBoundingClientRect();
			const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
			let seen = 0;
			let node = walker.nextNode();
			while (node !== null) {
				const length = node.textContent?.length ?? 0;
				const whole = document.createRange();
				whole.selectNodeContents(node);
				const box = whole.getBoundingClientRect();
				if (box.height > 0 && box.bottom >= base.top) {
					let low = 0;
					let high = length - 1;
					while (low < high) {
						const mid = low + high >> 1;
						const range = document.createRange();
						range.setStart(node, 0);
						range.setEnd(node, mid + 1);
						if (range.getBoundingClientRect().bottom >= base.top) high = mid;
						else low = mid + 1;
					}
					return seen + low;
				}
				seen += length;
				node = walker.nextNode();
			}
			return seen;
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
			const [query, setQuery] = (0, react.useState)("");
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
			*/
			const showBook = (0, react.useCallback)(async (bookId, announceFailure) => {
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
					outline: answer.outline
				});
				writeOpenBookId(bookId);
				return true;
			}, []);
			const openBookById = (0, react.useCallback)((book) => {
				showBook(book.id, true);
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
				writeOpenBookId(null);
				setView({ kind: "library" });
				refresh();
			}, [refresh]);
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
						onBack: backToLibrary
					}) : restoring ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-cr-empty",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-cr-empty-body",
							children: t("reader.loading")
						})
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LibraryView, {
						t,
						books,
						loading,
						error: libraryError,
						importing,
						query,
						onQuery: setQuery,
						onImport: () => inputRef.current?.click(),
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
					}) : null
				]
			});
		}
		/** The library grid: every book, the import action, and the empty state. */
		function LibraryView(props) {
			const { t, books, loading, error, importing, query, onQuery, onImport, onOpen, onEdit, onRemove } = props;
			const needle = query.trim().toLowerCase();
			const shown = needle === "" ? books : books.filter((book) => book.title.toLowerCase().includes(needle) || book.author.toLowerCase().includes(needle));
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
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "primary",
								onClick: onImport,
								disabled: importing,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconDownload, { size: 14 }), importing ? t("library.importing") : t("library.import")]
							})]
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
					children: t("library.search.empty").replace("{query}", query.trim())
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
			const { t, book, onOpen, onEdit, onRemove } = props;
			const [menuOpen, setMenuOpen] = (0, react.useState)(false);
			const total = typeof book.chapterCount === "number" && book.chapterCount > 0 ? book.chapterCount : 0;
			const progress = book.progress ?? null;
			const fraction = progress === null || total === 0 ? 0 : Math.min(1, (progress.chapterIndex + 1) / total);
			const finished = progress !== null && total > 0 && progress.chapterIndex >= total - 1;
			const percent = Math.max(1, Math.round(fraction * 100));
			const progressBadge = progress === null || total === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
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
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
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
			ctx.effect(() => locale.register(NS, {
				zh,
				en
			}), "dsh-cool-reader: dictionaries");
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
