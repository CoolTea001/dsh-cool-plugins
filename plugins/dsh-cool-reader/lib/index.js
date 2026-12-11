import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import { strFromU8, unzipSync, zipSync } from "fflate";
import { XMLParser } from "fast-xml-parser";
import sanitizeHtml from "sanitize-html";
import { marked } from "marked";
// src/shared/contract.ts
/**
* Most of a chapter the focus marks may cover, as a share of its characters.
*
* A ceiling rather than a target: a model that answers with most of the chapter
* has marked nothing, because a page that is nearly all dashed reads as a page
* with no marks at all. 0.3 is high enough for the "one dense paragraph plus two
* sentences" shape of a good answer and tight enough to make a whole-page answer
* visibly wrong.
*/
const MAX_FOCUS_SHARE = .3;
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
/**
* What an exported backup says about itself, in the archive's root manifest.
*
* A restorer reads this before anything else, so a ZIP that happens to be some
* other program's file is refused for being the wrong format rather than
* reported as a library of damaged books.
*/
const BACKUP_FORMAT = "dsh-cool-reader-backup";
/** The manifest's path inside the archive. */
const BACKUP_MANIFEST = "backup.json";
/** The one directory inside the archive: a copy of the books root's subdirectories. */
const BACKUP_BOOKS_DIR = "books";
/**
* Largest backup accepted for restore, in bytes.
*
* A library of a few hundred books with their notes compresses to a few
* megabytes; the bound exists because the archive is unpacked whole in memory
* and a file of the wrong size should be refused before that, not during it.
*/
const MAX_BACKUP_BYTES = 134217728;
/** Largest single file a backup may unpack to, in bytes. A chapter is far smaller. */
const MAX_BACKUP_ENTRY_BYTES = 67108864;
/** Largest total a backup may unpack to, in bytes. */
const MAX_BACKUP_UNPACKED_BYTES = 536870912;
/** Most entries a backup may carry. A generous library is a few thousand files. */
const MAX_BACKUP_ENTRIES = 2e4;
/** Suffixes this version accepts, mapped to the parser each one uses. */
const FORMAT_OF_SUFFIX = {
	".epub": "epub",
	".md": "markdown",
	".markdown": "markdown",
	".txt": "text"
};
/**
* Largest source file accepted, in bytes.
*
* A 30 MB EPUB is a large trade book with images; past this the import is
* refused with its own message rather than filling the disk.
*/
const MAX_SOURCE_BYTES = 67108864;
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
/**
* Longest passage a note may quote, in characters.
*
* It is bounded here rather than at the call: a selection the size of a chapter
* is a different gesture from the one the bar offers, and the note store would
* carry it forever.
*/
const MAX_QUOTE_CHARS = 4e3;
/** Whether a value is one of the note kinds this version understands. */
function isNoteKind(value) {
	return value === "underline" || value === "wavy" || value === "highlight";
}
/** A calendar day key, as the page writes it. */
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;
/**
* Whether a value is a `YYYY-MM-DD` calendar day.
*
* The day is a string rather than a timestamp because it is a *calendar*
* question: "how long did I read on the 9th" has no instant as its answer, and
* a bucket keyed by an instant would split one evening across two days for a
* reader in a zone whose midnight is not the Host's.
*/
function isDayKey(value) {
	return typeof value === "string" && DAY_PATTERN.test(value);
}
/**
* Longest single reading session the Host records, in milliseconds.
*
* A session is flushed by the page every minute and on every hide, so nothing
* legitimate reaches this bound. It is here because the value arrives over HTTP
* and one malformed report of a year of reading would poison the totals the
* statistics page draws: past this the figure is a clock or a client fault rather
* than time spent reading.
*/
const MAX_SESSION_MS = 432e5;
// src/host/files.ts
/**
* The two file primitives the book store and the note store share.
*
* Both stores write JSON documents that a reader may be mid-way through
* reading when the next write lands: `meta.json` on every progress update, and
* a book's `notes.json` on every underline. Neither can afford a truncated
* file, and neither wants a half-written document to be read back as "no data"
* — which is exactly what a plain `writeFile` plus a concurrent `readFile`
* produces.
*
* Moving them out of `library.ts` is what keeps that guarantee in one place
* once there are two stores: a note store that quietly reimplemented the
* rename would be a second guarantee to keep in step.
*/
/**
* Write a file through a temporary sibling and a rename.
*
* A rename inside one directory is atomic on every platform this runs on, so a
* reader that opens the book mid-write sees the previous complete file rather
* than a truncated one.
*
* @param path - the destination document.
* @param data - its complete new contents.
*/
async function writeFileAtomic(path, data) {
	const directory = dirname(path);
	await mkdir(directory, { recursive: true });
	const temporary = join(directory, `.${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.tmp`);
	await writeFile(temporary, data, "utf8");
	await rename(temporary, path);
}
/**
* Read and parse one JSON document, or null when it is absent or unreadable.
*
* A malformed document is the same answer as a missing one: both are "this
* store has nothing for you", and a caller that cannot tell them apart is a
* caller that would have to invent a third state for a case it cannot fix.
*
* @param path - the document to read.
*/
async function readJson(path) {
	try {
		const text = await readFile(path, "utf8");
		return JSON.parse(text);
	} catch {
		return null;
	}
}
// src/host/paths.ts
/**
* Where dsh-cool-reader keeps its data.
*
* `$DSH_HOME/cool-reader/books`, the same convention the other cool plugins use,
* with `DSH_HOME` winning and `~/.dsh` as the fallback. One directory per book,
* named by its content hash, so two imports of the same bytes cannot disagree
* about where the book lives.
*/
/** The harness home, resolved the way the rest of DSH resolves it. */
function harnessHome() {
	const configured = process.env.DSH_HOME?.trim();
	return configured ? configured : join(homedir(), ".dsh");
}
/** Root of this plugin's data. */
function dataRoot() {
	return join(harnessHome(), "cool-reader");
}
/** The directory holding one subdirectory per book. */
function booksRoot() {
	return join(dataRoot(), "books");
}
/** One book's directory. */
function bookDir(id) {
	return join(booksRoot(), id);
}
/** One book's metadata document. */
function metaPath(id) {
	return join(bookDir(id), "meta.json");
}
/** One chapter's document, named by its zero-padded index. */
function chapterPath(id, index) {
	return join(bookDir(id), `chapter-${String(index).padStart(4, "0")}.json`);
}
/**
* This plugin's own settings, beside the books rather than inside one.
*
* One file for the whole library because the choices here are about the plugin
* and not about a book: which model the AI companion calls, and nothing that
* would change what a shelf holds.
*/
function settingsPath() {
	return join(dataRoot(), "settings.json");
}
/**
* One book's notes.
*
* Inside the book's own directory rather than in a store of its own, so that
* removing a book removes what was written in it: a note whose passage no
* longer exists is a row that can only report its own uselessness.
*/
function notesPath(id) {
	return join(bookDir(id), "notes.json");
}
/**
* One book's reading sessions.
*
* Beside `notes.json` in the book's own directory for the same reason: removing
* a book removes the time spent in it, and a book directory copied to another
* machine carries its history with it.
*/
function readingPath(id) {
	return join(bookDir(id), "reading.json");
}
/** The directory holding a book's stored images. */
function assetsDir(id) {
	return join(bookDir(id), "assets");
}
/**
* The AI reading companion's marks for a book.
*
* Beside `notes.json` and for the same reason: it is a record about one book,
* and removing the book must remove the model calls spent on it.
*/
function focusPath(id) {
	return join(bookDir(id), "focus.json");
}
/**
* The AI reading companion's translations for a book.
*
* Beside `focus.json` and for the same reason: it is a record about one book,
* and removing the book must remove the model calls spent on it. One file for
* the whole book, holding one record per chapter: the chapter and the language
* are both in the record, so asking for another language replaces this chapter's
* entry rather than accumulating a copy of the book per language.
*/
function translationPath(id) {
	return join(bookDir(id), "translation.json");
}
/**
* The cover the source file declared.
*
* It is kept under its own name even after the reader uploads one, because the
* reader's own image is an override rather than a replacement: removing the
* upload must give the book its jacket back, and a book that lost its jacket to
* a discarded experiment would have no way to recover it (re-importing the file
* is refused as a duplicate).
*/
function sourceCoverPath(id, extension) {
	return join(assetsDir(id), `cover-source${extension}`);
}
/** The cover the reader uploaded, which wins over the source's while it exists. */
function uploadedCoverPath(id, extension) {
	return join(assetsDir(id), `cover-uploaded${extension}`);
}
/**
* The single-cover name written before covers had two slots.
*
* Read only by the migration in `library.ts`, which moves such a file to the
* slot its record implies; nothing writes it any more.
*/
function legacyCoverPath(id, extension) {
	return join(assetsDir(id), `cover${extension}`);
}
// src/host/library.ts
/**
* The book store: one directory per book, and an index rebuilt from the disk.
*
* Every book is a directory named by its content hash, holding `meta.json`, one
* `chapter-NNNN.json` per chapter, and the images its chapters reference. There
* is no separate index file: listing the library reads the directories, so a
* book directory removed by hand disappears from the grid instead of leaving a
* row that points at nothing, and no index can disagree with what is on disk.
*
* Chapters are separate files rather than one document because reading touches
* one or two chapters at a time, and a 30 MB single-file JSON would be rewritten
* on every progress update.
*
* Writes are atomic (temp file, then rename) and progress updates are debounced
* per book, so a reading session does not produce one write per page turn.
*/
/** Book ids are content hashes: hex, fixed length, and safe as a path segment. */
const ID_PATTERN = /^[a-f0-9]{16,64}$/;
/** Whether a value is a book id this plugin would have written. */
function isBookId(value) {
	return typeof value === "string" && ID_PATTERN.test(value);
}
/** Build the value the library grid consumes from stored metadata. */
function toSummary(meta) {
	const kind = coverKindOf(meta);
	return {
		id: meta.id,
		title: meta.title,
		author: meta.author,
		format: meta.format,
		chapterCount: meta.chapterCount,
		chars: meta.chars,
		coverKind: kind,
		coverUpdatedAt: kind === "uploaded" ? meta.uploadedCoverUpdatedAt : kind === "source" ? meta.sourceCoverUpdatedAt : null,
		sourceCoverUpdatedAt: meta.sourceCoverUpdatedAt,
		importedAt: meta.importedAt,
		openedAt: meta.openedAt,
		progress: meta.progress,
		contentHash: meta.contentHash,
		editedAt: meta.editedAt
	};
}
/**
* Whether a stored record is one this version can serve.
*
* The check is on shape, not on existence, because the directory may hold a
* record written by an older or different implementation: this plugin's data
* root is a plain path under `DSH_HOME`, so an earlier prototype of the same
* idea can leave a `meta.json` there with other field names. Such a record is
* treated as not a book rather than passed to the page, where a missing
* `chapterCount` would render as a crash instead of as an absent book.
*
* The fields editing added are checked only when they are present, so a record
* written before they existed is still read; {@link normalizeMeta} then fills
* them in. Requiring them here instead would make every book imported by an
* earlier version disappear from the shelf on upgrade.
*/
function isBookMeta(value, id) {
	if (value === null || typeof value !== "object") return false;
	const meta = value;
	return meta.id === id && typeof meta.title === "string" && typeof meta.author === "string" && (meta.format === "epub" || meta.format === "markdown" || meta.format === "text") && Number.isInteger(meta.chapterCount) && typeof meta.chars === "number" && typeof meta.contentHash === "string" && typeof meta.importedAt === "string" && coverField(meta.sourceCoverExtension) && coverField(meta.uploadedCoverExtension) && coverField(meta.sourceCoverUpdatedAt, false) && coverField(meta.uploadedCoverUpdatedAt, false) && coverField(meta.coverExtension) && coverField(meta.coverUpdatedAt, false) && (meta.editedAt === void 0 || meta.editedAt !== null && typeof meta.editedAt === "object") && Array.isArray(meta.outline) && meta.outline.every((entry) => entry !== null && typeof entry === "object" && Number.isInteger(entry.chapterIndex) && typeof entry.title === "string" && typeof entry.depth === "number") && (meta.progress === null || typeof meta.progress === "object" && meta.progress !== null && Number.isInteger(meta.progress.chapterIndex) && typeof meta.progress.offset === "number");
}
/** Whether a field is absent, null, or a string, which is what every cover field is. */
function coverField(value, allowExtension = true) {
	if (value === void 0 || value === null) return true;
	return typeof value === "string" && (!allowExtension || /^\.[a-z0-9]{1,8}$/u.test(value));
}
/**
* Fill in the fields a record written by an earlier version does not carry.
*
* Two upgrades happen here, both in memory: the cover slot fields are defaulted
* to null on a record that predates them, and a record that carries the old
* single-cover pair is read as one slot or the other. Which slot depends on
* `editedAt.cover` — a record the reader had already edited was their upload;
* one they had not was the jacket its file declared. That distinction is the
* whole reason the field exists, and getting it backwards would turn every
* uploaded cover in an existing library into a source cover, which the reader
* could then no longer remove.
*
* The upgrade is written by whichever mutation next touches the book, rather
* than as a sweep over the library, which would have to run before the first
* paint and could fail on one unreadable book.
*/
function normalizeMeta(stored) {
	const meta = stored;
	const editedAt = meta.editedAt !== null && typeof meta.editedAt === "object" ? meta.editedAt : {};
	const legacyExtension = meta.coverExtension ?? null;
	const legacyUpdatedAt = meta.coverUpdatedAt ?? (legacyExtension === null ? null : meta.importedAt);
	const wasUploaded = editedAt.cover !== void 0;
	const { coverExtension: _extension, coverUpdatedAt: _updatedAt, ...rest } = meta;
	return {
		...rest,
		editedAt,
		sourceCoverExtension: meta.sourceCoverExtension ?? (wasUploaded ? null : legacyExtension),
		uploadedCoverExtension: meta.uploadedCoverExtension ?? (wasUploaded ? legacyExtension : null),
		sourceCoverUpdatedAt: meta.sourceCoverUpdatedAt ?? (wasUploaded ? null : legacyUpdatedAt),
		uploadedCoverUpdatedAt: meta.uploadedCoverUpdatedAt ?? (wasUploaded ? legacyUpdatedAt : null)
	};
}
/**
* Which cover a book draws, given both slots.
*
* The one place the precedence is written: an uploaded image wins over the
* jacket the file declared, and a book with neither draws the cloth board. The
* page reads the answer rather than re-deriving it, so the shelf, the reading
* view and the editor's preview cannot disagree.
*/
function coverKindOf(meta) {
	if (meta.uploadedCoverExtension !== null) return "uploaded";
	if (meta.sourceCoverExtension !== null) return "source";
	return "none";
}
/** Read one book's metadata, or null when its directory is gone or unreadable. */
async function readMeta(id) {
	if (!isBookId(id)) return null;
	const meta = await readJson(metaPath(id));
	if (!isBookMeta(meta, id)) return null;
	return normalizeMeta(meta);
}
/**
* The tail of each book's mutation queue, keyed by book id.
*
* A promise chain rather than a lock object: each caller appends its own work
* to the tail, and the entry is dropped once that work is the last one. The
* chains are per book, so two different books never wait on each other, and the
* map does not grow with every book ever opened.
*/
const metaQueues = /* @__PURE__ */ new Map();
/**
* Run one read-modify-write of a book's metadata with no other one interleaved.
*
* This is the only way `meta.json` is written for anything but a first import.
* Every mutation is read, changed and written back, so without this queue a
* progress update and an edit can each read the record before the other wrote
* it and the later write silently undoes the earlier one — the reader edits a
* title mid-chapter, turns a page, and the title reverts.
*
* The scope is this process. The library is a directory this plugin owns alone,
* so that is the whole of the concurrency there is.
*
* @param id - the book to lock.
* @param run - mutates the current metadata in place. It is written when `run`
*   settles, and its return value is passed through.
* @returns what `run` returned, or null when the book is gone.
*/
async function withMeta(id, run) {
	if (!isBookId(id)) return null;
	const work = (metaQueues.get(id) ?? Promise.resolve()).then(async () => {
		const meta = await readMeta(id);
		if (meta === null) return null;
		const result = await run(meta);
		await writeFileAtomic(metaPath(id), JSON.stringify(meta));
		return result;
	});
	const guard = work.catch(() => null);
	metaQueues.set(id, guard);
	try {
		return await work;
	} finally {
		if (metaQueues.get(id) === guard) metaQueues.delete(id);
	}
}
/**
* Persist one book and its chapters.
*
* The directory is built in a temporary location and renamed into place, so an
* import interrupted halfway leaves no half-book that the grid would list.
*/
async function saveBook(meta, chapters, assets, cover) {
	await mkdir(booksRoot(), { recursive: true });
	const final = bookDir(meta.id);
	const staging = `${final}.importing`;
	await rm(staging, {
		recursive: true,
		force: true
	});
	await mkdir(staging, { recursive: true });
	for (const chapter of chapters) await writeFile(join(staging, `chapter-${String(chapter.index).padStart(4, "0")}.json`), JSON.stringify(chapter), "utf8");
	if (assets.size > 0) {
		const directory = join(staging, "assets");
		await mkdir(directory, { recursive: true });
		for (const [name, data] of assets) await writeFile(join(directory, name), data);
	}
	if (cover !== null) {
		const directory = join(staging, "assets");
		await mkdir(directory, { recursive: true });
		await writeFile(join(directory, `cover-source${cover.extension}`), cover.data);
		meta.sourceCoverExtension = cover.extension;
		meta.sourceCoverUpdatedAt = (/* @__PURE__ */ new Date()).toISOString();
	}
	await writeFile(join(staging, "meta.json"), JSON.stringify(meta), "utf8");
	await rm(final, {
		recursive: true,
		force: true
	});
	await rename(staging, final);
	return toSummary(meta);
}
/**
* List every readable book.
*
* A directory whose `meta.json` is missing or invalid is skipped rather than
* reported: it is the leftover of an interrupted import, not a book the reader
* can open.
*/
async function listBooks() {
	let entries;
	try {
		entries = await readdir(booksRoot());
	} catch {
		return [];
	}
	const books = [];
	for (const entry of entries) {
		if (!isBookId(entry)) continue;
		const meta = await readMeta(entry);
		if (meta === null) continue;
		books.push(toSummary(meta));
	}
	books.sort((left, right) => {
		const leftOpened = left.openedAt ?? "";
		const rightOpened = right.openedAt ?? "";
		if (leftOpened !== rightOpened) return rightOpened.localeCompare(leftOpened);
		if (left.importedAt !== right.importedAt) return right.importedAt.localeCompare(left.importedAt);
		return left.title.localeCompare(right.title);
	});
	return books;
}
/** Read one book's outline. */
async function readOutline(id) {
	return (await readMeta(id))?.outline ?? [];
}
/** Read one chapter, or null when the book or the chapter is absent. */
async function readChapter(id, index) {
	if (!isBookId(id) || !Number.isInteger(index) || index < 0) return null;
	const chapter = await readJson(chapterPath(id, index));
	if (chapter === null || chapter.index !== index) return null;
	return chapter;
}
/** Whether a book's directory exists. */
async function bookExists(id) {
	if (!isBookId(id)) return false;
	try {
		return (await stat(bookDir(id))).isDirectory();
	} catch {
		return false;
	}
}
/** Read a stored image by its file name inside a book's assets directory. */
async function readAsset(id, name) {
	if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) return null;
	if (!isBookId(id)) return null;
	try {
		return await readFile(join(assetsDir(id), name));
	} catch {
		return null;
	}
}
/**
* Read the cover in effect, or null when the book has none.
*
* `kind` says which slot answered, because the editor needs to know whether the
* image it is looking at is one the reader may remove. It is not a second
* question to the metadata: one read of the record decides both.
*/
async function readCover(id, slot) {
	const meta = await readMeta(id);
	if (meta === null) return null;
	const kind = slot ?? coverKindOf(meta);
	if (kind === "none") return null;
	const extension = kind === "uploaded" ? meta.uploadedCoverExtension : meta.sourceCoverExtension;
	if (extension === null) return null;
	const path = kind === "uploaded" ? uploadedCoverPath(id, extension) : sourceCoverPath(id, extension);
	try {
		return {
			data: await readFile(path),
			extension,
			kind
		};
	} catch {
		try {
			const legacy = legacyCoverPath(id, extension);
			const data = await readFile(legacy);
			await rename(legacy, path).catch(() => {});
			return {
				data,
				extension,
				kind
			};
		} catch {
			return null;
		}
	}
}
/** Remove one book and everything stored with it. */
async function removeBook(id) {
	if (!isBookId(id)) return false;
	try {
		await rm(bookDir(id), {
			recursive: true,
			force: true
		});
		return true;
	} catch {
		return false;
	}
}
/**
* Replace what one book is called, who it is by, or both.
*
* This is a display change and nothing more: the id, the content hash, the
* chapters and the reading position are untouched, so a book renamed on the
* shelf is still the same book, still at the page it was left on, and still
* the copy a re-import of its bytes finds. `editedAt` records that the reader
* wrote the value, which is what makes the change distinguishable from the
* metadata the parser produced.
*
* A title may not become empty — a nameless card is not a book — but an author
* may, because Markdown and plain text never had one.
*
* @param id - the book to edit.
* @param change - the fields to set. An absent field is left alone.
* @returns the book as it now reads, or null when it is gone.
*/
async function editMeta(id, change) {
	const title = change.title === void 0 ? void 0 : normalizeTitle(change.title);
	const author = change.author === void 0 ? void 0 : normalizeAuthor(change.author);
	if (title !== void 0 && title === "") return null;
	return withMeta(id, (meta) => {
		const now = (/* @__PURE__ */ new Date()).toISOString();
		if (title !== void 0) {
			meta.title = title;
			meta.editedAt = {
				...meta.editedAt,
				title: now
			};
		}
		if (author !== void 0) {
			meta.author = author;
			meta.editedAt = {
				...meta.editedAt,
				author: now
			};
		}
		return toSummary(meta);
	});
}
/**
* Store a cover the reader picked, which from then on is the book's face.
*
* The three steps are ordered for what a crash between them leaves behind:
*
* 1. the new bytes land under a temporary name inside `assets/` and are renamed
*    into place — a cover the metadata has not named yet, so an interruption
*    here leaves the previous answer intact;
* 2. the metadata is repointed under the book's lock, which is the instant the
*    change becomes visible;
* 3. only then is the older *upload* removed, and only when the extension
*    changed. Removing first would leave a window where the metadata named a
*    file that was gone, which the grid draws as a broken cover.
*
* The jacket the source file declared is never touched: an upload overrides it
* rather than replacing it, so removing the upload later gives the book its
* artwork back.
*
* @param id - the book whose cover is being replaced.
* @param image - the bytes, and the extension the Host sniffed them to.
* @returns the book as it now reads, or null when it is gone.
*/
async function replaceCover(id, image) {
	if (!isBookId(id)) return null;
	if (!await bookExists(id)) return null;
	const directory = assetsDir(id);
	await mkdir(directory, { recursive: true });
	const target = uploadedCoverPath(id, image.extension);
	const temporary = join(directory, `.cover-${Date.now().toString(36)}.tmp`);
	await writeFile(temporary, image.data);
	await rename(temporary, target);
	const previousExtension = (await readMeta(id))?.uploadedCoverExtension ?? null;
	const summary = await withMeta(id, (meta) => {
		meta.uploadedCoverExtension = image.extension;
		meta.uploadedCoverUpdatedAt = (/* @__PURE__ */ new Date()).toISOString();
		meta.editedAt = {
			...meta.editedAt,
			cover: meta.uploadedCoverUpdatedAt
		};
		return toSummary(meta);
	});
	if (summary !== null && previousExtension !== null && previousExtension !== image.extension) await rm(uploadedCoverPath(id, previousExtension), { force: true });
	return summary;
}
/**
* Drop the cover the reader uploaded, falling back to the one the book came
* with — or to the cloth board when it came with none.
*
* This is the precedence in action: the metadata is repointed first and the
* file removed after, for the reason {@link replaceCover} gives. The source
* jacket is left alone, which is what makes the fallback visible immediately
* rather than only after a re-import.
*
* @param id - the book to strip.
* @returns the book as it now reads, or null when it is gone.
*/
async function removeCover(id) {
	if (!isBookId(id)) return null;
	const previousExtension = (await readMeta(id))?.uploadedCoverExtension ?? null;
	const summary = await withMeta(id, (meta) => {
		meta.uploadedCoverExtension = null;
		meta.uploadedCoverUpdatedAt = null;
		const { cover: _dropped, ...rest } = meta.editedAt;
		meta.editedAt = rest;
		return toSummary(meta);
	});
	if (summary !== null && previousExtension !== null) await rm(uploadedCoverPath(id, previousExtension), { force: true });
	return summary;
}
/** A progress write that has not landed yet, kept so disposal can flush it. */
const progressTimers = /* @__PURE__ */ new Map();
/** How long a progress write waits for the reader to settle. */
const PROGRESS_DEBOUNCE_MS = 1500;
/**
* Record that a book was opened.
*
* Opening is written through immediately rather than debounced: it is one write
* per open, and the grid's ordering depends on it.
*/
async function markOpened(id) {
	return withMeta(id, (meta) => {
		meta.openedAt = (/* @__PURE__ */ new Date()).toISOString();
		return toSummary(meta);
	});
}
/**
* Record a reading position, debounced per book.
*
* The caller gets the summary immediately; the write lands once the reader has
* stopped moving. A reader that closes the tab inside the debounce window loses
* at most one position update, which is the trade for not writing on every
* scroll event.
*/
function scheduleProgress(id, progress) {
	const pending = progressTimers.get(id);
	if (pending !== void 0) clearTimeout(pending.timer);
	progressTimers.set(id, {
		progress,
		timer: setTimeout(() => {
			progressTimers.delete(id);
			writeProgress(id, progress);
		}, PROGRESS_DEBOUNCE_MS)
	});
}
/** Write one position now. */
async function writeProgress(id, progress) {
	return withMeta(id, (meta) => {
		if (progress.chapterIndex < 0 || progress.chapterIndex >= meta.chapterCount) return null;
		meta.progress = {
			chapterIndex: progress.chapterIndex,
			offset: Math.max(0, Math.trunc(progress.offset))
		};
		meta.openedAt = (/* @__PURE__ */ new Date()).toISOString();
		return toSummary(meta);
	});
}
/**
* Write one book's pending position now, if it has one.
*
* Opening a book reads the position from disk, so a reopen that arrives inside
* the debounce window would otherwise restore the place *before* the update the
* reader had just left. Flushing first makes "continue where I was" true even
* when the reader leaves and returns within a second.
*/
async function flushProgressFor(id) {
	const pending = progressTimers.get(id);
	if (pending === void 0) return;
	progressTimers.delete(id);
	clearTimeout(pending.timer);
	await writeProgress(id, pending.progress);
}
/**
* Flush every pending progress write, for plugin disposal.
*
* The last position a reader reached inside the debounce window is exactly the
* one worth keeping, so disposal writes it rather than dropping it.
*/
async function flushProgress() {
	const pending = [...progressTimers.entries()];
	progressTimers.clear();
	await Promise.all(pending.map(async ([id, entry]) => {
		clearTimeout(entry.timer);
		await writeProgress(id, entry.progress);
	}));
}
// src/host/parsers/types.ts
/** A parser refusing a file, with a message a reader can act on. */
var ImportError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "ImportError";
	}
};
/** Bytes of an image and the extension to store it under, judged by its magic. */
function sniffImage(data) {
	if (data.length < 12) return null;
	if (data[0] === 137 && data[1] === 80 && data[2] === 78 && data[3] === 71) return { extension: ".png" };
	if (data[0] === 255 && data[1] === 216 && data[2] === 255) return { extension: ".jpg" };
	if (data[0] === 71 && data[1] === 73 && data[2] === 70) return { extension: ".gif" };
	if (data[0] === 82 && data[1] === 73 && data[2] === 70 && data[3] === 70 && data[8] === 87 && data[9] === 69 && data[10] === 66 && data[11] === 80) return { extension: ".webp" };
	if (data[0] === 66 && data[1] === 77) return { extension: ".bmp" };
	return null;
}
/** The media type an extension is served as. */
function mediaTypeOf(extension) {
	switch (extension.toLowerCase()) {
		case ".png": return "image/png";
		case ".jpg":
		case ".jpeg": return "image/jpeg";
		case ".gif": return "image/gif";
		case ".webp": return "image/webp";
		case ".bmp": return "image/bmp";
		case ".svg": return "image/svg+xml";
		default: return "application/octet-stream";
	}
}
// src/host/normalize.ts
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
/**
* Tags kept in a normalized chapter.
*
* `img` is kept and rewritten to a stored asset; everything that can carry or
* execute code (`script`, `style`, `iframe`, `object`, `embed`) is absent, and
* so is anything whose only purpose was the publisher's pagination (`@page`,
* page breaks) or a layout the reader now owns.
*/
const ALLOWED_TAGS = [
	"p",
	"div",
	"span",
	"br",
	"hr",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"blockquote",
	"pre",
	"code",
	"em",
	"i",
	"strong",
	"b",
	"u",
	"s",
	"sub",
	"sup",
	"small",
	"mark",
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
	"img",
	"a",
	"ruby",
	"rt",
	"rp"
];
/** Attributes kept on an allowed tag. */
const ALLOWED_ATTRIBUTES = {
	"*": [
		"id",
		"class",
		"title",
		"lang",
		"dir"
	],
	a: ["href"],
	img: [
		"src",
		"alt",
		"width",
		"height"
	],
	td: ["colspan", "rowspan"],
	th: [
		"colspan",
		"rowspan",
		"scope"
	]
};
/** Link schemes a book may use; `javascript:` and `data:` are not among them. */
const ALLOWED_SCHEMES = [
	"http",
	"https",
	"mailto"
];
/**
* Sanitize one chapter's markup with the reader's allowlist.
*
* @param markup - the chapter as the parser produced it.
* @returns safe HTML, with no script, style or event handler surviving.
*/
function sanitizeChapter(markup) {
	return sanitizeHtml(markup, {
		allowedTags: ALLOWED_TAGS,
		allowedAttributes: ALLOWED_ATTRIBUTES,
		allowedSchemes: ALLOWED_SCHEMES,
		allowProtocolRelative: false,
		disallowedTagsMode: "discard",
		nonTextTags: [
			"script",
			"style",
			"textarea",
			"option",
			"noscript"
		]
	});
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
function extractText(html) {
	const blocks = [];
	let current = "";
	let index = 0;
	const flush = () => {
		const value = current.replace(/[ \t\u00a0]+/g, " ").trim();
		if (value !== "") blocks.push(value);
		current = "";
	};
	while (index < html.length) {
		const open = html.indexOf("<", index);
		if (open < 0) {
			current += decodeEntities(html.slice(index));
			break;
		}
		if (open > index) current += decodeEntities(html.slice(index, open));
		const close = html.indexOf(">", open);
		if (close < 0) break;
		const tag = html.slice(open + 1, close);
		index = close + 1;
		if (tag.startsWith("/")) {
			const name = tag.slice(1).trim().toLowerCase();
			if (BLOCK_TAGS.has(name)) flush();
			continue;
		}
		const name = (tag.split(/[\s/]/, 1)[0] ?? "").toLowerCase();
		if (name === "br") {
			flush();
			continue;
		}
		if (BLOCK_TAGS.has(name) && !SELF_CLOSING.has(name)) flush();
	}
	flush();
	return blocks.join("\n");
}
/** Tags that begin a new block for the purposes of reading-order text. */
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
/** Tags that never carry a closing tag in practice. */
const SELF_CLOSING = /* @__PURE__ */ new Set([
	"br",
	"hr",
	"img"
]);
/** The entity names an EPUB chapter is likely to carry in its text. */
const ENTITIES = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: " ",
	mdash: "—",
	ndash: "–",
	hellip: "…",
	lsquo: "‘",
	rsquo: "’",
	ldquo: "“",
	rdquo: "”",
	middot: "·",
	bull: "•",
	copy: "©"
};
/**
* Decode the entities that survive sanitization.
*
* `sanitize-html` re-encodes `&`, `<` and `>` so the markup stays valid; the text
* projection has to undo that, or a chapter about JavaScript would report the
* wrong offset for every character after its first `<`.
*/
function decodeEntities(value) {
	return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity) => {
		if (entity.startsWith("#")) {
			const hex = entity[1] === "x" || entity[1] === "X";
			const code = Number.parseInt(hex ? entity.slice(2) : entity.slice(1), hex ? 16 : 10);
			return Number.isFinite(code) && code > 0 && code <= 1114111 ? String.fromCodePoint(code) : match;
		}
		return ENTITIES[entity.toLowerCase()] ?? match;
	});
}
/**
* Give a chapter a title, falling back through the places one may be found.
*
* @param candidates - TOC label, first heading, first line of text.
* @returns the first non-empty candidate, or a numbered placeholder.
*/
function pickTitle(candidates, index) {
	for (const candidate of candidates) {
		const value = candidate?.replace(/\s+/g, " ").trim();
		if (value !== void 0 && value !== "") return value.slice(0, 200);
	}
	return `Chapter ${index + 1}`;
}
/**
* Text reduced to what two spellings of the same heading still share.
*
* A publisher's heading carries a footnote reference (`<sup>[1]</sup>`) and an
* ideographic space; the TOC label for the same heading usually carries neither.
* Only a bracket group that is entirely a number is a footnote marker — a title
* like `[序言]` brackets its own words, and stripping those would erase it.
*/
function comparable(value) {
	return value.replace(/[[(（【]\s*\d+\s*[\])）】]/gu, "").replace(/[\s\u00a0\u3000]+/gu, "").replace(/[[\]()（）【】:：.。,，"'“”]/gu, "");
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
function dropRepeatedTitle(html, title) {
	const wanted = comparable(title);
	if (wanted === "") return html;
	const match = /^\s*<(p|div|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/iu.exec(html);
	if (match === null) return html;
	const inner = match[2] ?? "";
	if (/<(?:p|div|h[1-6])\b/iu.test(inner)) return html;
	if (comparable(extractText(inner)) !== wanted) return html;
	return html.slice(match[0].length);
}
// src/host/parsers/text.ts
/**
* Decode bytes as text.
*
* Order matters: a BOM is authoritative, then strict UTF-8, then GB18030, which
* is what a Chinese-language text file usually is when it is not UTF-8. A file
* that fails all three is refused rather than stored as mojibake.
*/
function decodeText(bytes) {
	if (bytes.length >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191) return {
		text: new TextDecoder("utf-8").decode(bytes.subarray(3)),
		encoding: "utf-8"
	};
	if (bytes.length >= 2 && bytes[0] === 255 && bytes[1] === 254) return {
		text: new TextDecoder("utf-16le").decode(bytes.subarray(2)),
		encoding: "utf-16le"
	};
	if (bytes.length >= 2 && bytes[0] === 254 && bytes[1] === 255) return {
		text: new TextDecoder("utf-16be").decode(bytes.subarray(2)),
		encoding: "utf-16be"
	};
	try {
		return {
			text: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
			encoding: "utf-8"
		};
	} catch {
		try {
			return {
				text: new TextDecoder("gb18030").decode(bytes),
				encoding: "gb18030"
			};
		} catch {
			throw new ImportError("The file is not UTF-8, UTF-16 or GB18030 text.");
		}
	}
}
/**
* Patterns that begin a chapter heading on their own line.
*
* Each is anchored and deliberately narrow. A line matching one of these still
* has to be short and preceded by a blank line (see {@link splitChapters}), so a
* sentence that happens to contain "第一章" mid-paragraph is not a boundary.
*/
const CHAPTER_PATTERNS = [
	/^第\s*[0-9零一二三四五六七八九十百千万两]+\s*[章回节卷部篇]/u,
	/^(?:序言|序章|序|楔子|引子|前言|后记|尾声|终章|附录|番外)(?:\s|$|[:：])/u,
	/^(?:chapter|part|book)\s+[0-9ivxlcdm]+/iu,
	/^[0-9]{1,4}[.、]\s*\S/u
];
/** A line that looks like a heading, or null. */
function headingOf(line) {
	const value = line.trim();
	if (value === "" || value.length > 60) return null;
	for (const pattern of CHAPTER_PATTERNS) if (pattern.test(value)) return value;
	return null;
}
/**
* Split a text book into chapters.
*
* A candidate boundary only counts when the line before it is blank, which is
* how a heading is set apart in every plain-text book worth reading. A file with
* no such boundary is one chapter.
*/
function splitChapters(text) {
	const lines = text.replace(/\r\n?/g, "\n").split("\n");
	const chapters = [];
	let current = {
		title: null,
		body: []
	};
	for (let index = 0; index < lines.length; index += 1) {
		const line = lines[index] ?? "";
		const heading = headingOf(line);
		const previousBlank = index === 0 || (lines[index - 1] ?? "").trim() === "";
		if (heading !== null && previousBlank) {
			if (current.body.some((entry) => entry.trim() !== "")) chapters.push(current);
			current = {
				title: heading,
				body: []
			};
			continue;
		}
		current.body.push(line);
	}
	if (current.body.some((entry) => entry.trim() !== "")) chapters.push(current);
	if (chapters.length === 0) return [{
		title: null,
		body: lines
	}];
	return chapters;
}
/**
* Turn one chapter's lines into paragraphs.
*
* Two signals: a blank line ends a paragraph, and a line that opens with the
* two full-width spaces Chinese typography uses for indentation starts a new
* one. A line that ends mid-sentence is a hard wrap and is joined to the next,
* which is what makes a wrapped novel read as paragraphs instead of as verse.
*/
function toParagraphs(lines) {
	const paragraphs = [];
	let current = "";
	const flush = () => {
		const value = current.trim();
		if (value !== "") paragraphs.push(value);
		current = "";
	};
	for (const raw of lines) {
		const line = raw.replace(/\s+$/u, "");
		if (line.trim() === "") {
			flush();
			continue;
		}
		if (/^(?:\u3000\u3000| {2,}|\t)/u.test(line) && current.trim() !== "") flush();
		const piece = line.replace(/^[\u3000\s]+/u, "");
		if (current === "") {
			current = piece;
			continue;
		}
		if (/[。！？…”』」）.!?;；:：]$/u.test(current)) {
			flush();
			current = piece;
		} else current = `${current}${/\b[a-z]$/u.test(current) ? " " : ""}${piece}`;
	}
	flush();
	return paragraphs;
}
/** Escape text for inclusion in markup, since a paragraph is written as HTML. */
function escapeHtml(value) {
	return value.replace(/&/gu, "&amp;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;");
}
/**
* Parse a plain-text book.
*
* @param bytes - the file's bytes.
* @param fileName - the source name, used as a title when the text has none.
*/
function parseText(bytes, fileName) {
	const { text } = decodeText(bytes);
	if (text.trim() === "") throw new ImportError("The file is empty.");
	const pieces = splitChapters(text);
	const chapters = [];
	const outline = [];
	for (const piece of pieces) {
		const paragraphs = toParagraphs(piece.body);
		if (paragraphs.length === 0) continue;
		const html = sanitizeChapter(paragraphs.map((entry) => `<p>${escapeHtml(entry)}</p>`).join(""));
		const projected = extractText(html);
		const index = chapters.length;
		const title = pickTitle([piece.title ?? void 0, paragraphs[0]?.slice(0, 40)], index);
		chapters.push({
			index,
			title,
			html,
			text: projected,
			chars: projected.length
		});
		outline.push({
			chapterIndex: index,
			title,
			depth: 0
		});
	}
	if (chapters.length === 0) throw new ImportError("The file has no readable paragraphs.");
	return {
		format: "text",
		title: titleFromFileName(fileName),
		author: "",
		chapters,
		outline,
		assets: /* @__PURE__ */ new Map(),
		cover: null
	};
}
/** The file name without its suffix, as a fallback book title. */
function titleFromFileName(fileName) {
	const base = fileName.split(/[\\/]/u).pop() ?? fileName;
	const withoutSuffix = base.replace(/\.[^.]+$/u, "");
	return withoutSuffix.trim() === "" ? base : withoutSuffix.trim();
}
// src/host/parsers/epub.ts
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
/** Parsing options shared by the container, package and navigation documents. */
const XML = new XMLParser({
	ignoreAttributes: false,
	attributeNamePrefix: "@_",
	trimValues: false,
	parseTagValue: false,
	parseAttributeValue: false,
	isArray: (name) => name === "item" || name === "itemref" || name === "navPoint" || name === "li"
});
/** Value that may be one item or an array of them. */
function asArray(value) {
	if (value === void 0) return [];
	return Array.isArray(value) ? value : [value];
}
/** Read one attribute, tolerating the parser's prefix. */
function attribute(node, name) {
	if (node === null || typeof node !== "object") return "";
	const value = node[`@_${name}`];
	return typeof value === "string" ? value : "";
}
/** Strip a fragment from an href. */
function withoutFragment(href) {
	const index = href.indexOf("#");
	return index < 0 ? href : href.slice(0, index);
}
/** The id an href targets after its `#`, or '' when it names no fragment. */
function fragmentOf(href) {
	const index = href.indexOf("#");
	return index < 0 ? "" : href.slice(index + 1);
}
/** Strip a query and fragment, for resolving a zip path. */
function plainPath(href) {
	return withoutFragment(href).split("?")[0] ?? "";
}
/**
* Resolve an href against the document that contained it.
*
* An `href` may be a fragment-only reference to the same file, a relative path,
* or an absolute one inside the container. It never escapes the container, so a
* `..` that climbs past the root is clamped there rather than reaching the disk.
*/
function resolveHref(base, href) {
	const target = plainPath(href);
	if (target === "") return base;
	if (target.startsWith("/")) return posix.normalize(target.slice(1));
	const joined = posix.normalize(posix.join(posix.dirname(base), target));
	return joined.startsWith("..") ? posix.normalize(target) : joined;
}
/** Read `META-INF/container.xml` and return the package document's path. */
function findPackagePath(files) {
	const container = files.get("META-INF/container.xml");
	if (container === void 0) throw new ImportError("This file is not an EPUB: it has no META-INF/container.xml.");
	const rootfiles = (XML.parse(strFromU8(container))["container"] ?? {})["rootfiles"] ?? {};
	for (const rootfile of asArray(rootfiles["rootfile"])) {
		const path = attribute(rootfile, "full-path");
		if (path !== "") return posix.normalize(path);
	}
	throw new ImportError("This EPUB does not name a package document.");
}
/** Read the package document. */
function readPackage(files, packagePath) {
	const raw = files.get(packagePath);
	if (raw === void 0) throw new ImportError("This EPUB is missing its package document.");
	const pkg = XML.parse(strFromU8(raw))["package"] ?? {};
	const metadata = pkg["metadata"] ?? {};
	const title = firstText(metadata["dc:title"] ?? metadata["title"]);
	const author = firstText(metadata["dc:creator"] ?? metadata["creator"]);
	const manifest = /* @__PURE__ */ new Map();
	let navPath = null;
	let coverId = "";
	const manifestNode = pkg["manifest"] ?? {};
	for (const item of asArray(manifestNode["item"])) {
		const href = attribute(item, "href");
		if (href === "") continue;
		const resolved = resolveHref(packagePath, href);
		const properties = attribute(item, "properties");
		const entry = {
			id: attribute(item, "id"),
			href: resolved,
			mediaType: attribute(item, "media-type"),
			properties
		};
		manifest.set(resolved, entry);
		if (properties.split(/\s+/u).includes("nav")) navPath = resolved;
		if (properties.split(/\s+/u).includes("cover-image")) coverId = resolved;
	}
	const spineNode = pkg["spine"] ?? {};
	const spine = [];
	for (const itemref of asArray(spineNode["itemref"])) {
		const idref = attribute(itemref, "idref");
		if (idref === "") continue;
		for (const [path, item] of manifest) if (item.id === idref) {
			spine.push(path);
			break;
		}
	}
	if (spine.length === 0) throw new ImportError("This EPUB has no reading order (empty spine).");
	const tocId = attribute(spineNode, "toc");
	let ncxPath = null;
	if (tocId !== "") {
		for (const [path, item] of manifest) if (item.id === tocId) {
			ncxPath = path;
			break;
		}
	}
	let coverPath = coverId === "" ? null : coverId;
	if (coverPath === null) {
		const metas = asArray(metadata["meta"]);
		for (const meta of metas) {
			if (attribute(meta, "name") !== "cover") continue;
			const content = attribute(meta, "content");
			for (const [path, item] of manifest) if (item.id === content) {
				coverPath = path;
				break;
			}
		}
	}
	if (coverPath === null) {
		for (const [path, item] of manifest) if (item.id.toLowerCase().includes("cover") && item.mediaType.startsWith("image/")) {
			coverPath = path;
			break;
		}
	}
	const rendition = pkg["metadata"] ?? {};
	const fixedLayout = JSON.stringify(rendition).includes("pre-paginated");
	return {
		title,
		author,
		spine,
		manifest,
		navPath,
		ncxPath,
		coverPath,
		fixedLayout
	};
}
/** First string value of a possibly-repeated, possibly-object node. */
function firstText(node) {
	if (typeof node === "string") return node.trim();
	if (Array.isArray(node)) {
		for (const entry of node) {
			const value = firstText(entry);
			if (value !== "") return value;
		}
		return "";
	}
	if (node !== null && typeof node === "object") {
		const text = node["#text"];
		if (typeof text === "string") return text.trim();
	}
	return "";
}
/** Read an EPUB 3 navigation document into TOC entries. */
function readNav(files, navPath) {
	const raw = files.get(navPath);
	if (raw === void 0) return [];
	const navs = asArray(((XML.parse(strFromU8(raw))["html"] ?? {})["body"] ?? {})["nav"]);
	const toc = navs.find((nav) => {
		return (attribute(nav, "type") || attribute(nav, "epub:type")).split(/\s+/u).includes("toc");
	}) ?? navs[0];
	if (toc === void 0) return [];
	const entries = [];
	const walk = (node, depth) => {
		if (node === null || typeof node !== "object") return;
		const record = node;
		for (const list of asArray(record["ol"])) {
			if (list === null || typeof list !== "object") continue;
			for (const item of asArray(list["li"])) {
				if (item === null || typeof item !== "object") continue;
				const itemRecord = item;
				const anchor = asArray(itemRecord["a"])[0];
				const label = firstText(anchor);
				let href = "";
				for (const link of asArray(itemRecord["a"])) {
					href = attribute(link, "href");
					if (href !== "") break;
				}
				if (label !== "" || href !== "") {
					const resolved = href === "" ? "" : resolveHref(navPath, href);
					entries.push({
						label,
						href: resolved,
						depth,
						fragment: fragmentOf(href)
					});
				}
				walk(itemRecord, depth + 1);
			}
		}
	};
	walk(toc, 0);
	return entries.filter((entry) => entry.href !== "");
}
/** Read an EPUB 2 NCX document into TOC entries. */
function readNcx(files, ncxPath) {
	const raw = files.get(ncxPath);
	if (raw === void 0) return [];
	const navMap = (XML.parse(strFromU8(raw))["ncx"] ?? {})["navMap"] ?? {};
	const entries = [];
	const walk = (node, depth) => {
		if (node === null || typeof node !== "object") return;
		for (const point of asArray(node["navPoint"])) {
			if (point === null || typeof point !== "object") continue;
			const record = point;
			const label = firstText(record["navLabel"]?.["text"]);
			const href = attribute(record["content"], "src");
			if (href !== "") entries.push({
				label,
				href: resolveHref(ncxPath, href),
				depth,
				fragment: fragmentOf(href)
			});
			walk(record, depth + 1);
		}
	};
	walk(navMap, 0);
	return entries;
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
function planSpine(spine, toc) {
	const topDepth = toc.reduce((shallowest, entry) => Math.min(shallowest, entry.depth), Number.POSITIVE_INFINITY);
	const byPath = /* @__PURE__ */ new Map();
	for (const entry of toc) {
		const path = plainPath(entry.href);
		const list = byPath.get(path);
		if (list === void 0) byPath.set(path, [entry]);
		else list.push(entry);
	}
	return spine.map((path) => {
		const entries = byPath.get(path) ?? [];
		const cuts = entries.filter((entry) => entry.depth === topDepth && entry.fragment !== "");
		if (cuts.length < 2) {
			let primary = null;
			for (const entry of entries) if (primary === null || entry.depth < primary.depth) primary = entry;
			return {
				path,
				slices: [{
					entry: primary,
					anchor: ""
				}]
			};
		}
		return {
			path,
			slices: [{
				entry: null,
				anchor: ""
			}, ...cuts.map((entry) => ({
				entry,
				anchor: entry.fragment
			}))]
		};
	});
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
function sliceAtAnchors(markup, slices) {
	const located = [];
	for (const slice of slices) {
		if (slice.anchor === "" || slice.entry === null) continue;
		const at = offsetOfId(markup, slice.anchor);
		if (at >= 0) located.push({
			entry: slice.entry,
			at
		});
	}
	located.sort((left, right) => left.at - right.at);
	if (located.length < 2) return [{
		entry: slices[0]?.entry ?? null,
		html: markup
	}];
	const pieces = [];
	if (located[0] !== void 0 && located[0].at > 0) pieces.push({
		entry: null,
		html: markup.slice(0, located[0].at)
	});
	for (const [index, cut] of located.entries()) {
		const end = located[index + 1]?.at ?? markup.length;
		pieces.push({
			entry: cut.entry,
			html: markup.slice(cut.at, end)
		});
	}
	return pieces;
}
/**
* The offset of the tag carrying an id, or -1 when the document has none.
*
* The search is a plain substring test rather than a selector: the id comes
* from a publisher's TOC and may hold quotes, spaces or a percent-escape, none
* of which a selector would accept unescaped.
*/
function offsetOfId(markup, id) {
	const needle = `id="${id}"`;
	let from = 0;
	for (;;) {
		const at = markup.indexOf(needle, from);
		if (at < 0) return -1;
		const start = markup.lastIndexOf("<", at);
		if (start >= 0 && /^<[a-z]/iu.test(markup.slice(start, start + 2))) return start;
		from = at + needle.length;
	}
}
/** Turn one XHTML document into body markup, keeping only what the reader wants. */
function bodyMarkup(xhtml) {
	return /<body[^>]*>([\s\S]*?)<\/body>/iu.exec(xhtml)?.[1] ?? xhtml;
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
function markChapterLinks(html, base, chapterAt) {
	return html.replace(/(<a\b[^>]*?\bhref\s*=\s*)(["'])([^"']*)\2/giu, (whole, prefix, quote, href) => {
		if (href.trim() === "" || href.startsWith("#") || /^(?:[a-z][a-z0-9+.-]*:)/iu.test(href)) return whole;
		const index = chapterAt(resolveHref(base, href), fragmentOf(href));
		if (index === void 0) return whole;
		return `${prefix}${quote}${href}${quote} data-dsh-chapter="${index}"`;
	});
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
function makeChapterResolver(locations, bodyOf) {
	/** Offset of an id inside its file, computed once per file. */
	const offsets = /* @__PURE__ */ new Map();
	/** Every chapter that starts inside one file, in reading order. */
	const chaptersOf = /* @__PURE__ */ new Map();
	for (const [index, location] of locations.entries()) {
		const list = chaptersOf.get(location.path);
		if (list === void 0) chaptersOf.set(location.path, [index]);
		else list.push(index);
	}
	const startOf = (path, index) => {
		const anchor = locations[index]?.anchor ?? "";
		if (anchor === "") return 0;
		let table = offsets.get(path);
		if (table === void 0) {
			table = /* @__PURE__ */ new Map();
			offsets.set(path, table);
		}
		const known = table.get(anchor);
		if (known !== void 0) return known;
		const at = offsetOfId(bodyOf(path), anchor);
		table.set(anchor, at);
		return at;
	};
	const offsetOf = (path, fragment) => {
		let table = offsets.get(path);
		if (table === void 0) {
			table = /* @__PURE__ */ new Map();
			offsets.set(path, table);
		}
		const known = table.get(fragment);
		if (known !== void 0) return known;
		const at = offsetOfId(bodyOf(path), fragment);
		table.set(fragment, at);
		return at;
	};
	return (path, fragment) => {
		const indexes = chaptersOf.get(path);
		if (indexes === void 0) return void 0;
		const first = indexes[0];
		if (first === void 0) return void 0;
		if (indexes.length === 1 || fragment === "") return first;
		const target = offsetOf(path, fragment);
		if (target < 0) return first;
		let chosen = first;
		for (const index of indexes) if (startOf(path, index) <= target) chosen = index;
		else break;
		return chosen;
	};
}
/**
* Parse an EPUB.
*
* @param bytes - the file's bytes.
* @param fileName - the source name, used as a title when the package has none.
*/
function parseEpub(bytes, fileName) {
	let files;
	try {
		files = unzipSync(bytes);
	} catch {
		throw new ImportError("This file is not a readable EPUB archive.");
	}
	const byPath = new Map(Object.entries(files));
	const packagePath = findPackagePath(byPath);
	if (byPath.has("META-INF/encryption.xml")) throw new ImportError("This book is DRM-protected and cannot be imported.");
	const pkg = readPackage(byPath, packagePath);
	if (pkg.fixedLayout) throw new ImportError("This book uses a fixed page layout, which this reader does not render yet.");
	const toc = pkg.navPath !== null ? readNav(byPath, pkg.navPath) : pkg.ncxPath !== null ? readNcx(byPath, pkg.ncxPath) : [];
	const plan = planSpine(pkg.spine, toc);
	const assets = /* @__PURE__ */ new Map();
	/** Source path in the zip → stored asset name. */
	const stored = /* @__PURE__ */ new Map();
	/** Store one image and return the name its `src` should use. */
	const storeAsset = (path) => {
		const known = stored.get(path);
		if (known !== void 0) return known;
		const data = byPath.get(path);
		if (data === void 0) return null;
		const extension = sniffImage(data)?.extension ?? guessExtension(path);
		if (extension === null) return null;
		const name = `${createHash("sha256").update(data).digest("hex").slice(0, 24)}${extension}`;
		assets.set(name, data);
		stored.set(path, name);
		return name;
	};
	const chapters = [];
	const outline = [];
	/** Where each chapter came from, for the link pass once every chapter is known. */
	const locations = [];
	for (const { path: spinePath, slices } of plan) {
		const raw = byPath.get(spinePath);
		if (raw === void 0) continue;
		const rewritten = bodyMarkup(strFromU8(raw)).replace(/(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']*)\2/giu, (whole, prefix, quote, src) => {
			if (/^(?:https?:|data:)/iu.test(src)) return whole;
			const name = storeAsset(resolveHref(spinePath, src));
			if (name === null) return whole;
			return `${prefix}${quote}${name}${quote}`;
		});
		for (const piece of sliceAtAnchors(rewritten, slices)) {
			const html = sanitizeChapter(piece.html);
			const projected = extractText(html);
			if (projected.trim() === "" && !/<img\b/iu.test(html)) continue;
			const index = chapters.length;
			const heading = /<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/iu.exec(html)?.[1];
			const title = pickTitle([
				piece.entry?.label,
				heading === void 0 ? void 0 : extractText(heading),
				projected.split("\n")[0]
			], index);
			const body = dropRepeatedTitle(html, title);
			const text = body === html ? projected : extractText(body);
			chapters.push({
				index,
				title,
				html: body,
				text,
				chars: text.length
			});
			outline.push({
				chapterIndex: index,
				title,
				depth: piece.entry?.depth ?? 0
			});
			locations.push({
				path: spinePath,
				anchor: piece.entry?.fragment ?? ""
			});
		}
	}
	if (chapters.length === 0) throw new ImportError("This EPUB has no readable chapters.");
	const chapterAt = makeChapterResolver(locations, (path) => {
		const raw = byPath.get(path);
		return raw === void 0 ? "" : bodyMarkup(strFromU8(raw));
	});
	for (const chapter of chapters) chapter.html = markChapterLinks(chapter.html, locations[chapter.index]?.path ?? "", chapterAt);
	let cover = null;
	if (pkg.coverPath !== null) {
		const data = byPath.get(pkg.coverPath);
		const extension = data === void 0 ? null : sniffImage(data)?.extension ?? guessExtension(pkg.coverPath);
		if (data !== void 0 && extension !== null) cover = {
			data,
			extension
		};
	}
	return {
		format: "epub",
		title: pkg.title !== "" ? pkg.title : titleFromFileName(fileName),
		author: pkg.author,
		chapters,
		outline,
		assets,
		cover
	};
}
/** Guess an image extension from its file name, for formats `sniffImage` skips. */
function guessExtension(path) {
	const match = /\.([a-z0-9]+)$/iu.exec(path);
	if (match === null) return null;
	const extension = `.${(match[1] ?? "").toLowerCase()}`;
	return [
		".png",
		".jpg",
		".jpeg",
		".gif",
		".webp",
		".bmp",
		".svg"
	].includes(extension) ? extension : null;
}
// src/host/parsers/markdown.ts
/**
* The Markdown parser.
*
* A Markdown book is rendered to HTML by `marked` and then goes through exactly
* the same sanitizer and the same chapter model as an EPUB, so it behaves like
* one everywhere downstream. Headings at level one or two are chapter
* boundaries; a document with no such heading is a single chapter.
*/
/**
* Split a Markdown document at level-1 and level-2 headings.
*
* Only the two top levels split a book. A level-3 heading is a sub-section
* inside a chapter, and splitting on it would turn a normal book into hundreds
* of one-paragraph chapters.
*/
function splitSections(source) {
	const lines = source.replace(/\r\n?/g, "\n").split("\n");
	const sections = [];
	let current = {
		title: null,
		body: ""
	};
	let fence = null;
	for (const line of lines) {
		const fenceMatch = /^\s{0,3}(```+|~~~+)/u.exec(line);
		if (fenceMatch !== null) {
			const marker = fenceMatch[1] ?? "```";
			if (fence === null) fence = marker;
			else if (marker.startsWith(fence[0] ?? "`")) fence = null;
			current.body += `${line}\n`;
			continue;
		}
		const heading = fence === null ? /^(#{1,2})\s+(.+?)\s*#*\s*$/u.exec(line) : null;
		if (heading !== null) {
			if (current.body.trim() !== "" || current.title !== null) sections.push(current);
			current = {
				title: (heading[2] ?? "").trim(),
				body: ""
			};
			continue;
		}
		current.body += `${line}\n`;
	}
	if (current.body.trim() !== "" || current.title !== null) sections.push(current);
	return sections;
}
/**
* Parse a Markdown book.
*
* @param bytes - the file's bytes.
* @param fileName - the source name, used as a title when the document has none.
*/
function parseMarkdown(bytes, fileName) {
	const { text } = decodeText(bytes);
	if (text.trim() === "") throw new ImportError("The file is empty.");
	const sections = splitSections(text);
	const chapters = [];
	const outline = [];
	const declaredTitle = /^\s*#\s+(.+)$/mu.exec(text)?.[1]?.trim();
	for (const section of sections) {
		const rendered = marked.parse(section.body, { async: false });
		const html = sanitizeChapter(typeof rendered === "string" ? rendered : "");
		const projected = extractText(html);
		if (projected.trim() === "" && section.title === null) continue;
		const index = chapters.length;
		const title = pickTitle([section.title ?? void 0, projected.slice(0, 40)], index);
		chapters.push({
			index,
			title,
			html,
			text: projected,
			chars: projected.length
		});
		outline.push({
			chapterIndex: index,
			title,
			depth: 0
		});
	}
	if (chapters.length === 0) throw new ImportError("The document has no readable content.");
	return {
		format: "markdown",
		title: declaredTitle !== void 0 && declaredTitle !== "" ? declaredTitle : titleFromFileName(fileName),
		author: "",
		chapters,
		outline,
		assets: /* @__PURE__ */ new Map(),
		cover: null
	};
}
// src/host/import.ts
/**
* Import: one file in, one book out, or one reason why not.
*
* The pipeline is the same for every format. Bytes are hashed for identity, the
* suffix picks a parser, the parser produces a normalized book, and the store
* writes it. Nothing above this module knows which parser ran, which is what
* keeps the library and the reading view format-agnostic.
*
* A failed file never fails the batch: importing three books where one is broken
* should add two.
*/
/** The parser each format uses. */
function parse(format, bytes, fileName) {
	switch (format) {
		case "epub": return parseEpub(bytes, fileName);
		case "markdown": return parseMarkdown(bytes, fileName);
		case "text": return parseText(bytes, fileName);
	}
}
/** The format a file name calls for, or null when this version does not take it. */
function formatOfFileName(fileName) {
	const match = /(\.[a-z0-9]+)$/iu.exec(fileName.trim());
	if (match === null) return null;
	return FORMAT_OF_SUFFIX[(match[1] ?? "").toLowerCase()] ?? null;
}
/**
* Import one file.
*
* @param fileName - the name the file arrived with, used for its suffix and as
*   a fallback title.
* @param bytes - the file's complete bytes.
*/
async function importBook(fileName, bytes) {
	const name = fileName.trim() === "" ? "untitled" : fileName;
	if (bytes.length === 0) return {
		name,
		status: "failed",
		error: "The file is empty."
	};
	if (bytes.length > 67108864) return {
		name,
		status: "failed",
		error: `The file is larger than ${Math.round(MAX_SOURCE_BYTES / 1024 / 1024)} MB.`
	};
	const format = formatOfFileName(name);
	if (format === null) return {
		name,
		status: "failed",
		error: "Only .epub, .md and .txt files can be imported."
	};
	let parsed;
	try {
		parsed = parse(format, bytes, name);
	} catch (error) {
		return {
			name,
			status: "failed",
			error: error instanceof ImportError ? error.message : `The file could not be read: ${error instanceof Error ? error.message : String(error)}`
		};
	}
	const contentHash = createHash("sha256").update(bytes).digest("hex");
	const id = contentHash.slice(0, 32);
	const existing = await readMeta(id);
	if (existing !== null) return {
		name,
		status: "duplicate",
		existing: toSummary(existing)
	};
	const chapters = parsed.chapters;
	const totalChars = chapters.reduce((sum, chapter) => sum + chapter.chars, 0);
	try {
		return {
			name,
			status: "added",
			book: await saveBook({
				id,
				title: parsed.title.trim() === "" ? titleFromFileName(name) : parsed.title.trim(),
				author: parsed.author.trim(),
				format: parsed.format,
				chapterCount: chapters.length,
				chars: totalChars,
				contentHash,
				importedAt: (/* @__PURE__ */ new Date()).toISOString(),
				openedAt: null,
				progress: null,
				sourceCoverExtension: null,
				uploadedCoverExtension: null,
				sourceCoverUpdatedAt: null,
				uploadedCoverUpdatedAt: null,
				editedAt: {},
				outline: parsed.outline
			}, chapters, parsed.assets, parsed.cover)
		};
	} catch (error) {
		return {
			name,
			status: "failed",
			error: error instanceof Error ? error.message : String(error)
		};
	}
}
// src/host/backup.ts
/**
* Backup and restore: the library written as one archive, and read back.
*
* The archive is the books root itself — one directory per book, holding the
* same `meta.json`, chapters, covers, notes and reading time — so a restore
* never invents a second format and needs no migration. The manifest at the
* root exists so a restore can tell *this* plugin's archive from any other ZIP
* before it writes a single book: a caller picking the wrong file is refused
* with a reason instead of being told its books are damaged.
*
* The Host owns both halves because the page can neither read the library's
* files nor expand an archive on its behalf.
*
* Restoring never destroys anything. A book id is its content hash, so a book
* this library already holds *is* the same book: its position and its notes are
* the newer copy, and writing the archive's older version over them would
* discard exactly what a backup is taken to protect. Such a book is skipped and
* counted, not overwritten.
*/
/**
* A backup or a restore refused for a reason worth showing the reader.
*
* The routes turn this into a 400 and its message into the answer's `error`;
* anything else thrown is a fault in this module, not in the file.
*/
var BackupError = class extends Error {};
/**
* Whether an entry is worth deflating.
*
* A cover is a JPEG, PNG or WebP, all of which are compressed already: a second
* deflate over one burns CPU to hand back the same bytes at a slightly larger
* size. Everything else in the store is JSON or text, which is most of an
* archive's weight and shrinks by an order of magnitude.
*
* @param name - the archive path of the entry.
*/
function compressible(name) {
	return !/\.(?:png|jpe?g|gif|webp|bmp|avif)$/iu.test(name);
}
/**
* Every file under one directory, as archive-relative names.
*
* Read eagerly rather than streamed: a book's files are individually small and
* the total is bounded by the library itself.
*
* @param root - the absolute directory to walk.
* @param prefix - the archive-relative path this directory maps to.
* @returns the files, in directory order.
*/
async function walk(root, prefix) {
	const entries = [];
	let names;
	try {
		names = await readdir(root);
	} catch {
		return entries;
	}
	for (const name of names) {
		if (name.endsWith(".importing") || name.startsWith(".")) continue;
		const path = join(root, name);
		const info = await stat(path).catch(() => null);
		if (info === null) continue;
		if (info.isDirectory()) entries.push(...await walk(path, `${prefix}/${name}`));
		else if (info.isFile()) entries.push({
			name: `${prefix}/${name}`,
			data: await readFile(path)
		});
	}
	return entries;
}
/**
* Pack the whole library into one archive.
*
* @returns the archive's bytes.
*/
async function packBackup() {
	let directories;
	try {
		directories = await readdir(booksRoot());
	} catch {
		directories = [];
	}
	const entries = [{
		name: BACKUP_MANIFEST,
		data: Buffer.from(`${JSON.stringify({
			format: BACKUP_FORMAT,
			version: 1,
			exportedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, null, 2)}\n`, "utf8")
	}];
	for (const id of directories) {
		if (!isBookId(id)) continue;
		if (await readMeta(id) === null) continue;
		entries.push(...await walk(bookDir(id), `${BACKUP_BOOKS_DIR}/${id}`));
	}
	const archive = {};
	for (const entry of entries) archive[entry.name] = [entry.data, { level: compressible(entry.name) ? 6 : 0 }];
	return Buffer.from(zipSync(archive));
}
/**
* Read the archive's manifest, or refuse the file.
*
* @param entries - the unpacked archive, keyed by path.
*/
function checkManifest(entries) {
	const manifest = entries[BACKUP_MANIFEST];
	if (manifest === void 0) throw new BackupError("this file is not a Reader backup: it carries no backup.json");
	let parsed;
	try {
		parsed = JSON.parse(Buffer.from(manifest).toString("utf8").replace(/^\uFEFF/, ""));
	} catch {
		throw new BackupError("this file is not a Reader backup: backup.json is unreadable");
	}
	if (parsed === null || typeof parsed !== "object" || parsed.format !== "dsh-cool-reader-backup") throw new BackupError("this file was not written by the Reader");
	const version = parsed.version;
	if (typeof version === "number" && version > 1) throw new BackupError(`this backup was written by a newer Reader (format v${String(version)})`);
}
/**
* Expand an archive, refusing one that could exhaust memory.
*
* The per-entry size is checked before that entry is inflated, and the running
* total is accumulated in the same pass, so a thousand files just under the
* single-file cap are refused as well.
*
* @param bytes - the archive as uploaded.
* @returns the unpacked files, keyed by path.
*/
function unpack(bytes) {
	let total = 0;
	let count = 0;
	try {
		return unzipSync(bytes, { filter: (file) => {
			count += 1;
			if (count > 2e4) throw new BackupError(`the backup carries more than ${String(MAX_BACKUP_ENTRIES)} files`);
			if (file.originalSize > 67108864) throw new BackupError(`the backup carries a file larger than ${String(Math.round(MAX_BACKUP_ENTRY_BYTES / 1024 / 1024))} MB`);
			total += file.originalSize;
			if (total > 536870912) throw new BackupError(`the backup unpacks to more than ${String(Math.round(MAX_BACKUP_UNPACKED_BYTES / 1024 / 1024))} MB`);
			return true;
		} });
	} catch (error) {
		if (error instanceof BackupError) throw error;
		throw new BackupError(`this file could not be read as an archive: ${error instanceof Error ? error.message : String(error)}`);
	}
}
/** Whether a name inside a book's directory is one this store writes. */
function isBookFileName(name) {
	if (name === "meta.json") return true;
	if (/^chapter-\d{4}\.json$/u.test(name)) return true;
	if (name === "notes.json" || name === "reading.json") return true;
	if (!name.startsWith("assets/")) return false;
	const image = name.slice(7);
	return /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/u.test(image);
}
/**
* The files of one book inside an unpacked archive, keyed by their name inside
* the book's directory, or null when the archive carries nothing usable there.
*
* A path that leaves the book's directory — a nested directory, a separator, a
* leading dot — is refused rather than normalised: the archive is a file from
* somewhere else, and a name that tries to escape is the one case where it must
* not be trusted at all.
*
* @param directory - the archive prefix the book occupies.
* @param entries - the whole archive, keyed by path.
*/
function bookFilesOf(directory, entries) {
	const prefix = `${directory}/`;
	const files = /* @__PURE__ */ new Map();
	for (const [name, data] of Object.entries(entries)) {
		if (!name.startsWith(prefix)) continue;
		const inside = name.slice(prefix.length);
		if (!isBookFileName(inside)) return null;
		files.set(inside, data);
	}
	return files.has("meta.json") ? files : null;
}
/**
* Write one book's files under a staging name, then rename it into place.
*
* The rename is what makes a half-written book impossible to see: the shelf
* lists directories, so a book appears complete or not at all. A directory the
* archive's metadata does not describe is removed before the answer is built,
* so a record this version cannot read does not leave a card-shaped hole.
*
* @param id - the book id the archive named.
* @param files - the files to write, by name inside the book's directory.
* @returns why the book could not be stored, or null when it was.
*/
async function writeBook(id, files) {
	await mkdir(booksRoot(), { recursive: true });
	const final = bookDir(id);
	const staging = `${final}.importing`;
	await rm(staging, {
		recursive: true,
		force: true
	});
	await mkdir(staging, { recursive: true });
	try {
		for (const name of files.keys()) {
			const path = join(staging, name);
			await mkdir(join(path, ".."), { recursive: true });
			await writeFile(path, files.get(name));
		}
		await rm(final, {
			recursive: true,
			force: true
		});
		await rename(staging, final);
	} catch (error) {
		await rm(staging, {
			recursive: true,
			force: true
		}).catch(() => {});
		return error instanceof Error ? error.message : String(error);
	}
	if (await readMeta(id) !== null) return null;
	await rm(final, {
		recursive: true,
		force: true
	}).catch(() => {});
	return "the archive carries a book record this version does not understand";
}
/**
* Read an archive back into the library.
*
* Books are restored one at a time and independently: an archive with one
* damaged book restores the others and reports the one it could not, which is
* the answer a reader recovering a library actually needs.
*
* @param bytes - the archive as uploaded.
* @returns what was written, what was skipped and what was refused.
*/
async function restoreBackup(bytes) {
	if (bytes.length === 0) throw new BackupError("the file is empty");
	if (bytes.length > 134217728) throw new BackupError(`the backup is larger than ${String(Math.round(MAX_BACKUP_BYTES / 1024 / 1024))} MB`);
	const entries = unpack(bytes);
	checkManifest(entries);
	const directories = /* @__PURE__ */ new Set();
	const prefix = `${BACKUP_BOOKS_DIR}/`;
	for (const name of Object.keys(entries)) {
		if (!name.startsWith(prefix)) continue;
		const id = name.slice(prefix.length).split("/")[0];
		if (id !== void 0 && isBookId(id)) directories.add(id);
	}
	const payload = {
		ok: true,
		restored: 0,
		skipped: 0,
		failed: []
	};
	for (const id of directories) {
		const files = bookFilesOf(`${BACKUP_BOOKS_DIR}/${id}`, entries);
		if (files === null) {
			const failure = {
				id,
				error: "the archive does not carry a usable book in this directory"
			};
			payload.failed.push(failure);
			continue;
		}
		if (await stat(bookDir(id)).then((info) => info.isDirectory()).catch(() => false)) {
			payload.skipped += 1;
			continue;
		}
		const refusal = await writeBook(id, files);
		if (refusal === null) payload.restored += 1;
		else payload.failed.push({
			id,
			error: refusal
		});
	}
	return payload;
}
/**
* A backup's download name: the plugin's own, dated by the Host's day.
*
* The name is a label rather than a fact anything reads back, so the Host's
* clock is good enough even when the reader's is a few hours away.
*
* @returns a file name ending in `.zip`.
*/
function backupFileName() {
	const now = /* @__PURE__ */ new Date();
	const pad = (value) => String(value).padStart(2, "0");
	return `cool-reader-${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.zip`;
}
// src/host/notes.ts
/**
* The note store: one `notes.json` inside each book's directory.
*
* A note is a passage plus the mark drawn on it and whatever the reader wrote
* about it, and it belongs to the book it was made in — which is why it lives
* beside `meta.json` rather than in a store of its own. Removing a book removes
* the notes written in it, and a book directory copied to another machine
* carries its notes with it.
*
* Two things this module deliberately does not do:
*
* 1. It does not locate a note in a chapter. Offsets are recorded, not verified
*    against the chapter's current text: a book is immutable once imported
*    (re-importing the same bytes is refused as a duplicate), so a stored offset
*    that was right when it was written is still right. The `quote` beside it is
*    what lets a future format change re-place a note, and it is kept folded so
*    that comparison is a string comparison.
* 2. It does not keep a cross-book index. Listing every note walks the book
*    directories, exactly as the shelf does, so nothing on disk can disagree
*    with what a list shows.
*
* Writes are serialized per book. Two notes added in quick succession — two
* marks on neighbouring phrases — each read, change and rewrite the same
* document, and without the queue the second write would silently drop the first.
*/
/** The version this module writes. */
const NOTE_FILE_VERSION = 2;
/**
* The kinds version 1 stored, and the mark each becomes.
*
* Version 1 made "a thought" a kind of its own, and writing about an underline
* upgraded the record into one. A mark is now independent of whether it carries
* words, so the upgrade has nowhere to live: the two old word-bearing kinds are
* read as the mark they were drawn as.
*/
const LEGACY_KINDS = {
	underline: "underline",
	thought: "underline",
	qa: "wavy"
};
/** Whether a value is a note id this plugin would have written. */
function isNoteId(value) {
	return typeof value === "string" && /^[a-z0-9]{8,32}$/u.test(value);
}
/**
* One note's id.
*
* Random rather than derived from the anchor: two notes may sit on the same
* passage — an underline and a thought about it — and an id that came from the
* offset would make the second one overwrite the first.
*/
function newNoteId() {
	return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
/**
* Whether a value is an anchor this version can serve.
*
* Checked on shape, like every other record this plugin reads back: the file is
* a plain document under `DSH_HOME`, so an earlier prototype or a hand edit can
* leave something with other field names, and a record that fails this check is
* skipped rather than handed to the page where a missing `start` would render as
* a range over "undefined".
*/
function isAnchor(value) {
	if (value === null || typeof value !== "object") return false;
	const anchor = value;
	return Number.isInteger(anchor.chapterIndex) && Number.isInteger(anchor.start) && Number.isInteger(anchor.end) && anchor.start >= 0 && anchor.end >= anchor.start && typeof anchor.quote === "string" && typeof anchor.prefix === "string" && typeof anchor.suffix === "string";
}
/** Whether a stored record is one note this version understands. */
function isNote(value, bookId) {
	if (value === null || typeof value !== "object") return false;
	const note = value;
	return isNoteId(note.id) && note.bookId === bookId && isAnchor(note.anchor) && typeof note.text === "string" && typeof note.createdAt === "string" && typeof note.updatedAt === "string";
}
/**
* Bring one stored record onto this version's kinds.
*
* @param value - a record from `notes.json`.
* @param bookId - the book it was read from.
* @returns the record as this version reads it, or null when it is unusable.
*/
function migrate(value, bookId) {
	if (!isNote(value, bookId)) return null;
	const kind = value.kind;
	const mapped = typeof kind === "string" ? LEGACY_KINDS[kind] ?? kind : kind;
	if (!isNoteKind(mapped)) return null;
	return {
		...value,
		kind: mapped
	};
}
/**
* Fold notes that describe exactly the same passage into one.
*
* Before a passage was known to carry a single mark, marking the same words
* twice stored two records. They paint as one line, so the reader sees nothing
* wrong until they delete it: one record goes and the other keeps drawing the
* mark, which reads as a delete that did not work.
*
* Collapsing here rather than at the point of write heals a document that
* already carries such pairs — every read is followed by a write on the next
* edit, and that write stores the folded set.
*
* Only identical ranges are folded at this level. Two notes that overlap without
* matching are a reader's two marks on a shared clause, and telling one from a
* defect needs the chapter's text to rebuild the merged quote; that decision is
* {@link collapseOverlaps}'s, which runs where the text is at hand.
*
* @param notes - the notes as stored, oldest first.
* @returns the notes with each passage represented once, in the stored order.
*/
function collapseExactDuplicates(notes) {
	const byPassage = /* @__PURE__ */ new Map();
	for (const note of notes) {
		const key = `${note.anchor.chapterIndex}:${note.anchor.start}:${note.anchor.end}`;
		const kept = byPassage.get(key);
		if (kept === void 0) {
			byPassage.set(key, note);
			continue;
		}
		const latest = note.updatedAt >= kept.updatedAt ? note : kept;
		kept.kind = latest.kind;
		kept.updatedAt = latest.updatedAt;
		if (note.text.length > kept.text.length) kept.text = note.text;
		if (note.createdAt < kept.createdAt) kept.createdAt = note.createdAt;
	}
	return [...byPassage.values()];
}
/**
* Read one book's notes, oldest first.
*
* A document that is missing or unreadable reads as "no notes": the alternative
* is a page that refuses to open a book because one record in it is malformed.
* A version 1 document is migrated as it is read — writing a note rewrites it as
* the current version — because its kinds named how a passage was marked, which
* is exactly the value the mark now stores.
*
* @param bookId - the book to read.
*/
async function readNotes(bookId) {
	if (!isBookId(bookId)) return [];
	const file = await readJson(notesPath(bookId));
	if (file === null || !Array.isArray(file.notes)) return [];
	if (file.version !== NOTE_FILE_VERSION && file.version !== 1) return [];
	return collapseExactDuplicates(file.notes.map((note) => migrate(note, bookId)).filter((note) => note !== null));
}
/** The tail of each book's note queue, keyed by book id. */
const noteQueues = /* @__PURE__ */ new Map();
/**
* Run one read-modify-write of a book's notes with no other one interleaved.
*
* Per book, so two books never wait on each other, and the entry is dropped once
* its work is the last on that chain — the same shape `withMeta` uses for
* `meta.json`, for the same reason.
*
* @param bookId - the book to lock.
* @param run - receives the current notes and returns the next ones to write.
* @returns what `run` returned, or null when the book is gone.
*/
async function withNotes(bookId, run) {
	if (!isBookId(bookId)) return null;
	const work = (noteQueues.get(bookId) ?? Promise.resolve()).then(async () => {
		const notes = await readNotes(bookId);
		const result = await run(notes);
		const file = {
			version: NOTE_FILE_VERSION,
			notes
		};
		await writeFileAtomic(notesPath(bookId), JSON.stringify(file));
		return result;
	});
	const guard = work.catch(() => null);
	noteQueues.set(bookId, guard);
	try {
		return await work;
	} finally {
		if (noteQueues.get(bookId) === guard) noteQueues.delete(bookId);
	}
}
/**
* Attach the book and chapter names a list draws.
*
* @param note - the stored record.
* @param title - the book's current title.
* @param chapterTitle - the chapter's title, or the record's own fallback.
*/
function toView(note, bookTitle, chapterTitle) {
	return {
		...note,
		bookTitle,
		chapterTitle
	};
}
/**
* Read one book's notes with the names a list needs.
*
* @param bookId - the book to read.
* @returns the notes, oldest first.
*/
async function viewNotesOfBook(bookId) {
	const meta = await readMeta(bookId);
	if (meta === null) return [];
	return (await readNotes(bookId)).map((note) => toView(note, meta.title, chapterTitleOf(meta.outline, note.anchor.chapterIndex))).sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}
/**
* Read every note in the library, newest first.
*
* The order is the one a notes page wants: the most recent thing written is the
* thing being looked for. The shelf's own order (most recently opened) would put
* a book the reader has not annotated above the note they just made.
*
* @param bookId - one book to limit the answer to, or undefined for all of them.
*/
async function listNotes(bookId) {
	const books = bookId === void 0 ? await listBooks() : await listBooks().then((all) => all.filter((book) => book.id === bookId));
	return (await Promise.all(books.map(async (book) => {
		const meta = await readMeta(book.id);
		return (await readNotes(book.id)).map((note) => toView(note, book.title, chapterTitleOf(meta?.outline ?? [], note.anchor.chapterIndex)));
	}))).flat().sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}
/**
* The title of one chapter.
*
* @param outline - the book's outline; a summary from an older Host may carry
*   none, which is why the caller passes what it has rather than assuming.
* @param chapterIndex - the chapter to name.
*/
function chapterTitleOf(outline, chapterIndex) {
	return outline.find((candidate) => candidate.chapterIndex === chapterIndex)?.title ?? "";
}
/**
* Read a note body, or report why it cannot be stored.
*
* The limit depends on the kind because the field's job does: a thought is prose
* about a passage, and a `qa` note's text is the question it answers. An
* underline carries no text at all.
*
* @param kind - the note being written.
* @param value - what the caller sent.
* @returns the text to store, or the refusal.
*/
/**
* Read a note body, or report why it cannot be stored.
*
* Every mark may carry words or none: a bare mark says "this passage mattered",
* and the same mark with a body says what the reader thought of it. An empty one
* is therefore a mark, not a refusal.
*
* @param value - what the caller sent.
* @returns the text to store, or the refusal.
*/
function noteText(value) {
	if (value === void 0 || value === null) return { text: "" };
	if (typeof value !== "string") return { refusal: "the note must be text" };
	if ([...value].length > 2e4) return { refusal: `the note is longer than ${MAX_NOTE_CHARS} characters` };
	return { text: value.trim() };
}
/**
* Fold one anchor, or report why it cannot be stored.
*
* The offsets are trusted as numbers but bounded by their own consistency: a
* range that ends before it starts is a note that would draw nothing, and one
* longer than {@link MAX_QUOTE_CHARS} is a selection of a whole chapter rather
* than the passage the bar was offered for.
*
* @param value - what the caller sent.
* @param context - the text the note keeps around its quote, which the caller
*   may not send.
*/
function anchorOf(value) {
	if (!isAnchor(value)) return { refusal: "the note has no usable position" };
	const quote = collapseWhitespace(value.quote);
	if (quote === "") return { refusal: "the note quotes nothing" };
	if ([...quote].length > 4e3) return { refusal: `the quote is longer than ${MAX_QUOTE_CHARS} characters` };
	return { anchor: {
		chapterIndex: value.chapterIndex,
		start: value.start,
		end: value.end,
		quote,
		prefix: collapseWhitespace(value.prefix).slice(-48),
		suffix: collapseWhitespace(value.suffix).slice(0, 48)
	} };
}
/**
* Whether two anchors of one chapter share any character.
*
* A note's range is half-open, so two ranges that meet exactly — one ending
* where the next begins — do not overlap: a reader marking two clauses of a
* sentence back to back asked for two marks, and folding them into one would
* draw a single line across both.
*
* @param left - one range.
* @param right - the other.
*/
function overlaps(left, right) {
	return left.chapterIndex === right.chapterIndex && left.start < right.end && right.start < left.end;
}
/**
* The range covering every one of the given anchors.
*
* @param anchors - ranges of one chapter, at least one.
*/
function spanOf(anchors) {
	return {
		start: Math.min(...anchors.map((anchor) => anchor.start)),
		end: Math.max(...anchors.map((anchor) => anchor.end))
	};
}
/**
* Rewrite one note's quote and context to describe its current range.
*
* The draft's quote only ever described the words the reader just selected, so
* it stops being true the moment a write widens the range: the sheet would then
* quote a passage shorter than the mark it draws. Rebuilding it from the chapter
* keeps the record honest.
*
* @param note - the note to re-describe, changed in place.
* @param chapterText - the chapter's text.
*/
function requote(note, chapterText) {
	const { start, end } = note.anchor;
	note.anchor = {
		...note.anchor,
		quote: collapseWhitespace(chapterText.slice(start, end)).slice(0, MAX_QUOTE_CHARS),
		prefix: collapseWhitespace(chapterText.slice(Math.max(0, start - 48), start)),
		suffix: collapseWhitespace(chapterText.slice(end, end + 48))
	};
}
/**
* Fold every note of the chapter that overlaps the one just written into it.
*
* A passage carries one mark. Selecting the same words again, or a stretch that
* crosses a mark already there, restates that mark rather than stacking a second
* one on it: the type of the last write wins, the range becomes the union, and
* whatever was written about the passage survives — a thought belongs to the
* words, not to the line drawn under them.
*
* The union is transitive (three marks stacked on one sentence overlap in a
* chain, and the outer two may not touch), so the span grows until no further
* note joins it.
*
* The merge needs the chapter's own text: the surviving note's `quote` has to
* describe its new, wider range, and the draft's quote only ever described the
* part the reader just selected. A chapter that cannot be read means the book is
* broken past reading, so the notes are left as they are rather than given a
* quote that does not match its offsets.
*
* @param notes - the book's notes, changed in place.
* @param survivor - the note the write just produced, already carrying the union
*   of its own range and the range of the mark it landed on.
* @param chapterText - the chapter's text, or null when it could not be read.
* @returns the ids of the notes that were folded in and are now gone.
*/
function collapseOverlaps(notes, survivor, chapterText) {
	const absorbed = [];
	let span = spanOf([survivor.anchor]);
	let grew = true;
	while (grew) {
		grew = false;
		for (const note of notes) {
			if (note === survivor || absorbed.includes(note)) continue;
			if (!overlaps(note.anchor, {
				...survivor.anchor,
				...span
			})) continue;
			absorbed.push(note);
			span = spanOf([{
				...survivor.anchor,
				...span
			}, note.anchor]);
			grew = true;
		}
	}
	if (absorbed.length === 0) return [];
	if (chapterText === null) return [];
	const widest = absorbed.reduce((best, note) => note.text.length > best.length ? note.text : best, survivor.text);
	const first = [survivor, ...absorbed].reduce((earliest, note) => note.createdAt < earliest ? note.createdAt : earliest, survivor.createdAt);
	survivor.anchor = {
		...survivor.anchor,
		...span
	};
	requote(survivor, chapterText);
	survivor.text = widest;
	survivor.createdAt = first;
	const gone = absorbed.map((note) => note.id);
	for (const note of absorbed) notes.splice(notes.indexOf(note), 1);
	return gone;
}
/**
* Create or update one note.
*
* An absent `id` creates. A present one must name a note of this book, because
* an id that no longer exists is a page editing a row that was deleted in
* another window, and silently creating a second note from that edit is worse
* than the refusal.
*
* The mark and the body are independent: writing a thought about a passage keeps
* whichever mark it already had, and changing the mark of a passage keeps what
* was written about it.
*
* A write that lands on a passage which already carries a note restates that
* note rather than adding a second one; see {@link collapseOverlaps}.
*
* @param draft - the note to write.
*/
async function saveNote(draft) {
	if (!isBookId(draft.bookId)) return {
		ok: false,
		error: "unknown book"
	};
	if (!isNoteKind(draft.kind)) return {
		ok: false,
		error: "unknown note kind"
	};
	const meta = await readMeta(draft.bookId);
	if (meta === null) return {
		ok: false,
		error: "this book is no longer in the library"
	};
	const folded = anchorOf(draft.anchor);
	if ("refusal" in folded) return {
		ok: false,
		error: folded.refusal
	};
	const body = noteText(draft.text);
	if ("refusal" in body) return {
		ok: false,
		error: body.refusal
	};
	const chapterTitle = chapterTitleOf(meta.outline, folded.anchor.chapterIndex);
	const written = await withNotes(draft.bookId, async (notes) => {
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const existing = draft.id === void 0 ? void 0 : notes.find((note) => note.id === draft.id);
		if (draft.id !== void 0 && existing === void 0) return null;
		const carried = existing ?? notes.find((note) => overlaps(note.anchor, folded.anchor));
		const union = carried === void 0 ? folded.anchor : {
			...folded.anchor,
			...spanOf([carried.anchor, folded.anchor])
		};
		const widens = !(carried !== void 0 && carried.anchor.start === union.start && carried.anchor.end === union.end || folded.anchor.start === union.start && folded.anchor.end === union.end);
		const joins = notes.some((note) => note !== carried && overlaps(note.anchor, union));
		let survivor;
		if (carried === void 0) {
			survivor = {
				id: newNoteId(),
				bookId: draft.bookId,
				kind: draft.kind,
				anchor: union,
				text: body.text,
				createdAt: now,
				updatedAt: now
			};
			notes.push(survivor);
		} else {
			survivor = carried;
			if (body.text !== "" || draft.id !== void 0) survivor.text = body.text;
			survivor.kind = draft.kind;
			survivor.anchor = union;
			survivor.updatedAt = now;
		}
		const chapterText = (widens || joins ? await readChapter(draft.bookId, folded.anchor.chapterIndex) : null)?.text ?? null;
		if (chapterText !== null && widens) requote(survivor, chapterText);
		const dropped = collapseOverlaps(notes, survivor, chapterText);
		return {
			note: survivor,
			dropped
		};
	});
	if (written === null) return {
		ok: false,
		error: "this note is no longer there"
	};
	return {
		ok: true,
		note: toView(written.note, meta.title, chapterTitle),
		dropped: written.dropped
	};
}
/**
* Remove one note.
*
* @param bookId - the book it belongs to.
* @param noteId - the note to drop.
* @returns whether a note was there to drop.
*/
async function removeNote(bookId, noteId) {
	if (!isBookId(bookId) || !isNoteId(noteId)) return false;
	return await withNotes(bookId, (notes) => {
		const at = notes.findIndex((note) => note.id === noteId);
		if (at < 0) return false;
		notes.splice(at, 1);
		return true;
	}) === true;
}
// src/host/stats.ts
/**
* The reading-time store: one `reading.json` inside each book's directory.
*
* A session is a stretch of time the reader actually had a book in front of
* them, and it is the one thing `meta.json` cannot answer. The position in it is
* rewritten on every page turn, so the record says where the reader is and never
* how long they took to get there; time has to be accumulated as it passes.
*
* Sessions are appended and never rewritten except to be folded into the one
* before them, which is what keeps a day of reading from becoming a hundred rows
* of one minute each. The store lives beside `notes.json` for the reason that
* file gives: removing a book removes the time spent in it, and a book directory
* copied to another machine carries its history with it.
*
* Two things this module deliberately does not do:
*
* 1. It does not parse instants into local days. The day a session belongs to
*    arrives with the report, computed by the page from the reader's own clock:
*    the Host may be in another time zone, and filing an evening's reading under
*    the previous day is the one error a calendar view cannot recover from.
* 2. It does not keep a cross-book index. The statistics are aggregated by
*    walking the book directories, exactly as the shelf and the notes page do,
*    so nothing on disk can disagree with what the page draws.
*/
/** The version this module writes. */
const READING_FILE_VERSION = 1;
/**
* How close two reports have to be to count as one session, in milliseconds.
*
* The page flushes every minute while a reader keeps reading, so the ordinary
* case is a report that begins where the last one ended. A gap longer than this
* is a reader who put the book down, and beginning a new row there is what makes
* the history readable rather than one span per day.
*/
const MERGE_GAP_MS = 3e5;
/**
* How far back the store keeps sessions, in days.
*
* A year of statistics needs a year of rows; the margin past it covers a reader
* whose clock is a few days behind the Host's. Older sessions are dropped on
* write rather than by a sweep, so a library that is never read costs nothing.
*/
const RETENTION_DAYS = 400;
/** The tail of each book's session queue, keyed by book id. */
const sessionQueues = /* @__PURE__ */ new Map();
/**
* Read one book's sessions, oldest first.
*
* A document that is missing, unreadable or written in a shape this version does
* not know reads as "no sessions": the alternative is a statistics page that
* fails to draw because one book in the library carries a bad record.
*
* @param bookId - the book to read.
*/
async function readSessions(bookId) {
	if (!isBookId(bookId)) return [];
	const file = await readJson(readingPath(bookId));
	if (file === null || file.version !== READING_FILE_VERSION || !Array.isArray(file.sessions)) return [];
	const sessions = [];
	for (const value of file.sessions) {
		const session = sessionOf(value);
		if (session !== null) sessions.push(session);
	}
	return sessions.sort((left, right) => left.startedAt.localeCompare(right.startedAt));
}
/**
* Read one stored session, or null when it is not one this version wrote.
*
* @param value - one entry from the document.
*/
function sessionOf(value) {
	if (value === null || typeof value !== "object") return null;
	const record = value;
	if (!isDayKey(record.day)) return null;
	if (typeof record.startedAt !== "string" || typeof record.endedAt !== "string") return null;
	if (typeof record.activeMs !== "number" || !Number.isFinite(record.activeMs) || record.activeMs <= 0) return null;
	if (!Number.isInteger(record.chapterIndex)) return null;
	return {
		day: record.day,
		startedAt: record.startedAt,
		endedAt: record.endedAt,
		activeMs: Math.min(record.activeMs, MAX_SESSION_MS),
		chapterIndex: record.chapterIndex
	};
}
/**
* Run one read-modify-write of a book's sessions with no other one interleaved.
*
* The same shape `withMeta` and `withNotes` use, per book, for the same reason:
* two reports arriving together would each read the document before the other
* wrote it, and the later write would silently drop the earlier session.
*
* @param bookId - the book to lock.
* @param run - receives the current sessions and changes them in place.
*/
async function withSessions(bookId, run) {
	if (!isBookId(bookId)) return null;
	const work = (sessionQueues.get(bookId) ?? Promise.resolve()).then(async () => {
		const sessions = await readSessions(bookId);
		const result = run(sessions);
		const file = {
			version: READING_FILE_VERSION,
			sessions
		};
		await writeFileAtomic(readingPath(bookId), JSON.stringify(file));
		return result;
	});
	const guard = work.catch(() => null);
	sessionQueues.set(bookId, guard);
	try {
		return await work;
	} finally {
		if (sessionQueues.get(bookId) === guard) sessionQueues.delete(bookId);
	}
}
/**
* Append one session, folding it into the previous row when they are one stretch.
*
* The fold is what keeps the document small: a reader who sits with a book for
* an hour reports ten times, and ten rows that each say "one minute" are a log
* of the reporting interval rather than a record of the reading. A gap longer
* than {@link MERGE_GAP_MS}, a different day, or a total that would pass
* {@link MAX_SESSION_MS} all begin a new row instead.
*
* @param draft - the session as the page measured it.
* @returns whether it was stored.
*/
async function recordSession(draft) {
	if (!isBookId(draft.bookId)) return false;
	if (!await bookExists(draft.bookId)) return false;
	if (!isDayKey(draft.day)) return false;
	const activeMs = draft.activeMs;
	if (!Number.isFinite(activeMs) || activeMs <= 0) return false;
	const startedAt = Date.parse(draft.startedAt);
	const endedAt = Date.parse(draft.endedAt);
	if (Number.isNaN(startedAt) || Number.isNaN(endedAt)) return false;
	const session = {
		day: draft.day,
		startedAt: new Date(startedAt).toISOString(),
		endedAt: new Date(Math.max(startedAt, endedAt)).toISOString(),
		activeMs: Math.min(activeMs, MAX_SESSION_MS),
		chapterIndex: Number.isInteger(draft.chapterIndex) ? Math.max(0, draft.chapterIndex) : 0
	};
	return await withSessions(draft.bookId, (sessions) => {
		const last = sessions[sessions.length - 1];
		if (last !== void 0 && mergeable(last, session)) {
			last.endedAt = session.endedAt;
			last.activeMs = Math.min(last.activeMs + session.activeMs, MAX_SESSION_MS);
			last.chapterIndex = session.chapterIndex;
		} else sessions.push(session);
		prune(sessions, session.day);
	}) !== null;
}
/**
* Whether a report continues the session before it.
*
* @param last - the newest stored session.
* @param next - the one being appended.
*/
function mergeable(last, next) {
	if (last.day !== next.day) return false;
	if (Date.parse(next.startedAt) - Date.parse(last.endedAt) > MERGE_GAP_MS) return false;
	return last.activeMs + next.activeMs <= MAX_SESSION_MS;
}
/**
* Drop the sessions older than the retention window.
*
* Anchored to the day just written rather than to the Host's clock: the report
* carries the reader's own date, and pruning against a clock a day ahead would
* cut the very day being appended.
*
* @param sessions - the book's sessions, oldest first.
* @param today - the day of the session just added.
*/
function prune(sessions, today) {
	const cutoff = /* @__PURE__ */ new Date(`${today}T00:00:00Z`);
	cutoff.setUTCDate(cutoff.getUTCDate() - RETENTION_DAYS);
	const oldest = cutoff.toISOString().slice(0, 10);
	let first = 0;
	while (first < sessions.length && sessions[first].day < oldest) first += 1;
	if (first > 0) sessions.splice(0, first);
}
/**
* Aggregate every book's sessions into the statistics page's answer.
*
* The walk is the shelf's own: one read per book directory. A library is a
* handful of books and a few hundred sessions, so this is cheaper than keeping
* an index that could fall out of step with the disk.
*
* Only sessions are read. The answer used to carry a note count as well, which
* meant parsing every book's `notes.json` on each visit to draw one figure; that
* figure is gone, and with it the walk over the notes.
*
* @returns per-day totals, oldest first.
*/
async function readStats() {
	const books = await listBooks();
	const perDay = /* @__PURE__ */ new Map();
	for (const book of books) {
		const sessions = await readSessions(book.id);
		for (const session of sessions) perDay.set(session.day, (perDay.get(session.day) ?? 0) + session.activeMs);
	}
	return {
		ok: true,
		days: [...perDay.entries()].map(([day, ms]) => ({
			day,
			ms
		})).sort((left, right) => left.day.localeCompare(right.day))
	};
}
// src/host/focus.ts
/**
* The focus store: one `focus.json` inside each book's directory.
*
* The AI reading companion marks passages a reader should slow down on, and the
* page draws them as a dashed line. Two decisions shape this module:
*
* 1. **The model quotes, this module locates.** The prompt asks for the passages
*    themselves, not for character offsets. A language model cannot count
*    characters in a chapter it was handed, so an offset from one lands near
*    enough to the passage to look right and far enough to be wrong — and a line
*    drawn under the wrong sentence is worse than no line. The quote is found in
*    `Chapter.text` here.
* 2. **The record is cached, keyed by a hash of the chapter's text.** Analysing a
*    chapter costs a model call and several seconds; a reader who turns the
*    switch off and on again, or comes back tomorrow, should not pay that twice.
*    A re-import that changed the text changes the hash, so a stale record is
*    refused rather than drawn against offsets that no longer mean anything.
*
* The caps in `contract.ts` are enforced here rather than trusted from the
* model: an answer that covers a third of the chapter has marked nothing, and
* the page would happily draw every span it was given.
*/
/** The version this module writes. */
const FOCUS_FILE_VERSION = 1;
/** Hash of the chapter text a record was located in. */
function textHashOf$1(text) {
	return createHash("sha256").update(text, "utf8").digest("hex").slice(0, 16);
}
/** Whether a value is a span this version can draw. */
function isSpan(value) {
	if (value === null || typeof value !== "object") return false;
	const span = value;
	return Number.isInteger(span.start) && Number.isInteger(span.end) && span.start >= 0 && span.end > span.start;
}
/** Whether a value is a record this version understands. */
function isRecord$1(value) {
	if (value === null || typeof value !== "object") return false;
	const record = value;
	return Number.isInteger(record.chapterIndex) && typeof record.textHash === "string" && typeof record.model === "string" && typeof record.generatedAt === "string" && Array.isArray(record.spans) && record.spans.every(isSpan);
}
/**
* Read every focus record this book has.
*
* A document that is missing or malformed reads as "nothing analysed yet", which
* costs one model call and never costs the reader the book.
*
* @param bookId - the book to read.
*/
async function readFileOf$1(bookId) {
	const file = await readJson(focusPath(bookId));
	if (file === null || file.version !== FOCUS_FILE_VERSION || !Array.isArray(file.chapters)) return [];
	return file.chapters.filter(isRecord$1);
}
/**
* One chapter's stored marks, when they were located in the text on screen.
*
* @param bookId - the book being read.
* @param chapterIndex - the chapter being read.
* @param text - that chapter's current text, hashed to check the record.
* @returns the record, or null when this chapter has none for this text.
*/
async function readFocus(bookId, chapterIndex, text) {
	const record = (await readFileOf$1(bookId)).find((entry) => entry.chapterIndex === chapterIndex) ?? null;
	if (record === null) return null;
	return record.textHash === textHashOf$1(text) ? record : null;
}
/**
* Write one chapter's marks, replacing whatever this chapter had.
*
* @param bookId - the book being read.
* @param record - the marks to keep.
*/
async function writeFocus(bookId, record) {
	const records = (await readFileOf$1(bookId)).filter((entry) => entry.chapterIndex !== record.chapterIndex);
	records.push(record);
	records.sort((left, right) => left.chapterIndex - right.chapterIndex);
	const file = {
		version: FOCUS_FILE_VERSION,
		chapters: records
	};
	await writeFileAtomic(focusPath(bookId), JSON.stringify(file));
}
/**
* Locate the model's quotes in the chapter and enforce the caps.
*
* The quotes arrive as the model wrote them, so each one is folded to one line
* before it is searched for: a chapter's projection collapsed its own whitespace,
* and a quote carrying a line break would not be found in it otherwise.
*
* A quote that occurs more than once is placed at its first occurrence. Choosing
* between occurrences would need the surrounding words, which the model was not
* asked for, and the first is the one a reader is most likely to still be in
* front of.
*
* @param chapter - the chapter being marked.
* @param quotes - the passages the model named, in its own order.
* @param model - the route that produced them, recorded for the file.
* @returns the record to store, with a possibly empty span list.
*/
function locateQuotes(chapter, quotes, model) {
	const found = [];
	const seen = /* @__PURE__ */ new Set();
	for (const raw of quotes) {
		if (typeof raw !== "string") continue;
		const quote = collapseWhitespace(raw);
		if (quote.length < 8 || seen.has(quote)) continue;
		const start = chapter.text.indexOf(quote);
		if (start < 0) continue;
		seen.add(quote);
		found.push({
			start,
			end: start + quote.length
		});
	}
	found.sort((left, right) => left.start - right.start || right.end - left.end);
	const spans = [];
	let covered = 0;
	let cursor = -1;
	const budget = chapter.text.length < 400 ? Number.POSITIVE_INFINITY : Math.floor(chapter.text.length * MAX_FOCUS_SHARE);
	for (const span of found) {
		if (spans.length >= 12) break;
		if (span.start < cursor) continue;
		if (covered + (span.end - span.start) > budget) continue;
		spans.push(span);
		covered += span.end - span.start;
		cursor = span.end;
	}
	return {
		chapterIndex: chapter.index,
		textHash: textHashOf$1(chapter.text),
		model,
		spans,
		generatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
// src/host/models.ts
/**
* Read DSH's current default model selection.
*
* The service is optional because a composition can be built without it, and its
* answer is untrusted because it is a Config-backed read: a selection naming no
* provider or no model is the same answer as no service at all, which is what the
* dialog words as "no default model".
*
* @param ctx - the Host plugin context.
* @returns the route to call, or null when there is none.
*/
function defaultSelection(ctx) {
	const service = ctx.get("agentDefaultModel");
	if (service === void 0 || typeof service.currentSelection !== "function") return null;
	try {
		const selection = service.currentSelection();
		const provider = selection?.provider;
		const model = selection?.model;
		if (typeof provider !== "string" || provider === "") return null;
		if (typeof model !== "string" || model === "") return null;
		const effort = selection?.reasoningEffort;
		return {
			provider,
			model,
			...typeof effort === "string" && effort !== "" ? { reasoningEffort: effort } : {}
		};
	} catch {
		return null;
	}
}
/**
* Read every registered provider's model catalog for the picker.
*
* One provider at a time, because the catalog is adapter-owned: a provider whose
* endpoint is unreachable, whose credential is missing, or whose adapter answers
* with an unusable list is left out rather than taking every other provider's
* rows with it. The dialog can still be used — the default and every provider
* that did answer remain selectable — and an empty catalog is drawn as its own
* empty state rather than as a failed request.
*
* @param ctx - the Host plugin context.
* @returns provider groups in registration order, each in catalog order.
*/
async function readModelGroups(ctx) {
	const llm = ctx.get("llm");
	if (llm === void 0 || typeof llm.listProviders !== "function" || typeof llm.listModels !== "function") return [];
	let providers;
	try {
		const listed = llm.listProviders();
		if (!Array.isArray(listed)) return [];
		providers = listed;
	} catch {
		return [];
	}
	return (await Promise.all(providers.map(async (provider) => {
		const id = provider?.id;
		if (typeof id !== "string" || id === "") return void 0;
		const name = typeof provider?.name === "string" && provider.name !== "" ? provider.name : id;
		try {
			const models = await llm.listModels?.(id);
			if (!Array.isArray(models)) return void 0;
			const options = models.filter((model) => typeof model?.id === "string" && model.id !== "" && typeof model?.name === "string" && model.name !== "").map((model) => ({
				id: model.id,
				name: model.name
			}));
			return options.length === 0 ? void 0 : {
				provider: id,
				name,
				models: options
			};
		} catch {
			return;
		}
	}))).filter((group) => group !== void 0);
}
/**
* Read the reasoning levels one exact route offers.
*
* Effort metadata is adapter-owned and resolved per model, which is why the
* picker asks when a row's control is opened rather than shipping every model's
* list with the catalog. A failed read is reported instead of flattened into an
* empty list: a row that could not be asked must not look like a model offering
* nothing to choose.
*
* @param ctx - the Host plugin context.
* @param provider - the registered provider route.
* @param model - the provider-owned model id.
*/
async function readModelEfforts(ctx, provider, model) {
	const llm = ctx.get("llm");
	if (llm === void 0 || typeof llm.resolveModelInfo !== "function") return {
		ok: false,
		error: "model service unavailable"
	};
	try {
		const info = await llm.resolveModelInfo(provider, model);
		const declared = Array.isArray(info?.reasoning?.efforts) ? info.reasoning.efforts : [];
		const efforts = [];
		for (const effort of declared) {
			const id = effort?.id;
			if (typeof id !== "string" || id === "" || efforts.includes(id)) continue;
			efforts.push(id);
		}
		return {
			ok: true,
			efforts
		};
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : String(error)
		};
	}
}
/** Whether a value is a route this plugin would have stored. */
function isFocusModel(value) {
	if (value === null || typeof value !== "object") return false;
	const route = value;
	if (typeof route.provider !== "string" || route.provider === "") return false;
	if (typeof route.model !== "string" || route.model === "") return false;
	return route.reasoningEffort === void 0 || typeof route.reasoningEffort === "string";
}
// src/host/llm.ts
/**
* The route to call: the one the reader pinned, or DSH's own default.
*
* @param ctx - the Host plugin context.
* @param pinned - the settings dialog's stored route, or null to follow DSH.
* @throws when neither exists: the companion can be turned on without a model
*   configured, and the page words this failure rather than staying silent.
*/
function resolveModel(ctx, pinned) {
	if (pinned !== null) return pinned;
	const fallback = defaultSelection(ctx);
	if (fallback === null) throw new Error("no default model is configured");
	return fallback;
}
/** One opaque id per call, used only as the provider's routing header. */
function sessionId(feature) {
	return `cool-reader-${feature}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
/** Render one failed stream chunk as an error message. */
function failureMessage(chunk) {
	const failure = chunk.reason?.failure;
	const code = failure?.code === void 0 ? "" : ` (${failure.code})`;
	return `${chunk.reason?.kind === "aborted" ? "the model call was cancelled" : "the model call failed"}${code}: ${failure?.message ?? "unknown error"}`;
}
/**
* Run one model call and return its complete text.
*
* The stream is drained into one string; a terminal `error` or `aborted` chunk
* becomes a thrown error, and a stream that ends without a terminal chunk is a
* failure rather than a silent empty answer — a truncated answer that looked
* like a complete one is the failure this drain exists to catch.
*
* @param ctx - the Host plugin context.
* @param pinned - the route the settings dialog stored, or null to follow DSH.
* @param feature - the record prefix for the call's opaque session id.
* @param request - the prompt, its ceiling and its deadline.
* @throws when no model is configured, the call fails, or it times out.
*/
async function complete(ctx, pinned, feature, request) {
	const llm = ctx.get("llm");
	if (llm === void 0) throw new Error("the LLM service is not available");
	const { provider, model, reasoningEffort } = resolveModel(ctx, pinned);
	const controller = new AbortController();
	const timer = setTimeout(() => {
		controller.abort();
	}, request.timeoutMs);
	let text = "";
	let finished = false;
	try {
		for await (const chunk of llm.stream({
			provider,
			model,
			...reasoningEffort === void 0 ? {} : { reasoningEffort },
			system: request.system,
			messages: [{
				role: "user",
				content: [{
					type: "text",
					text: request.user
				}]
			}],
			temperature: request.temperature ?? .2,
			maxTokens: request.maxTokens,
			signal: controller.signal,
			sessionId: sessionId(feature)
		})) {
			if (chunk.type === "text-delta" && typeof chunk.text === "string") text += chunk.text;
			if (chunk.type !== "finish") continue;
			finished = true;
			if (chunk.reason?.kind === "error" || chunk.reason?.kind === "aborted") throw new Error(failureMessage(chunk));
			if (chunk.reason?.kind !== "stop") throw new Error(`the model finished with ${chunk.reason?.kind ?? "an unknown reason"}`);
		}
	} finally {
		clearTimeout(timer);
	}
	if (!finished) throw new Error("the model stream ended before its final chunk");
	return {
		text: text.trim(),
		model: `${provider}/${model}`
	};
}
// src/host/analyse.ts
/**
* The AI reading companion's analysis: one model call per chapter.
*
* The Host asks the model that DSH is already using for its default selection to
* name the passages a reader should slow down on, and turns the answer into the
* character offsets the page draws.
*
* The prompt asks for JSON because the answer is a list of quotations, and the
* parser here is deliberately forgiving in one direction only: a quote that
* cannot be found in the chapter is dropped, and a malformed answer is an error
* rather than an empty set of marks. "The model found nothing" and "the model
* answered something this module could not read" look the same on the page —
* no dashes — and only one of them is worth a reader waiting through twice.
*/
/** Longest one chapter's analysis may run before it is cancelled. */
const ANALYSIS_TIMEOUT_MS = 12e4;
/**
* Upper bound on the model's answer, in tokens.
*
* The answer is a list of short quotations, so a few hundred tokens covers the
* twelve spans the caps allow; the ceiling is generous so a model that thinks
* before answering is not cut off mid-object.
*/
const MAX_TOKENS$1 = 4e3;
/** Characters of the chapter sent to the model. */
const MAX_CHAPTER_CHARS$1 = 4e4;
/**
* The system message: what to quote, and what a useful answer looks like.
*
* It states the caps rather than leaving them to the clip, because a model that
* is told "at most a third" writes fewer, denser passages — and the clip is a
* guard against a bad answer, not a way to shape a good one.
*/
const SYSTEM_PROMPT$1 = [
	"你是阅读辅助工具。读者正在读一章书，你要标出其中最值得放慢速度细读的片段。",
	"只返回 JSON，不要任何解释、代码块标记或前后缀。返回形如：",
	"{\"quotes\": [\"原文片段一\", \"原文片段二\"]}",
	"规则：",
	"1. 每个片段必须是从章节中逐字复制的连续原文，不要改写、不要加省略号、不要拼接不相邻的句子。",
	"2. 片段可以是句子、几个句子或一整段，按内容的重要性决定，通常 1 到 4 个片段。",
	`3. 所有片段的总长度不超过全章文字的 ${Math.round(MAX_FOCUS_SHARE * 100)}%，且不超过 12 个片段。`,
	"4. 只标出真正的关键处：核心论点、转折、定义、因果链、容易被略读但影响理解的地方。不要标每一个段落。",
	"5. 如果这一章没有值得特别标注的部分，返回 {\"quotes\": []}。"
].join("\n");
/**
* The user message: the chapter, with a little context about where it sits.
*
* @param bookTitle - the book's title, for a model that benefits from the frame.
* @param chapter - the chapter to mark.
*/
function userPrompt$1(bookTitle, chapter) {
	const title = chapter.title === "" ? `第 ${chapter.index + 1} 章` : chapter.title;
	const body = chapter.text.length > MAX_CHAPTER_CHARS$1 ? chapter.text.slice(0, MAX_CHAPTER_CHARS$1) : chapter.text;
	return [
		`《${bookTitle}》`,
		`章节：${title}`,
		"",
		"正文：",
		body
	].join("\n");
}
/**
* Pull the quote list out of whatever the model returned.
*
* Models wrap JSON in a code fence, or prefix it with a sentence even when told
* not to, so the first array or object in the answer is what gets parsed. A
* top-level array of strings is accepted beside the documented object shape.
*
* @param raw - the model's complete answer.
* @returns the quotes, or null when the answer carried no readable list.
*/
function parseQuotes(raw) {
	const fenced = raw.replace(/^```(?:json)?\s*/iu, "").replace(/```\s*$/u, "").trim();
	const start = fenced.search(/[[{]/u);
	if (start < 0) return null;
	const end = Math.max(fenced.lastIndexOf("]"), fenced.lastIndexOf("}"));
	if (end <= start) return null;
	let parsed;
	try {
		parsed = JSON.parse(fenced.slice(start, end + 1));
	} catch {
		return null;
	}
	if (Array.isArray(parsed)) return parsed.filter((entry) => typeof entry === "string");
	if (parsed !== null && typeof parsed === "object") {
		const quotes = parsed.quotes;
		if (Array.isArray(quotes)) return quotes.filter((entry) => typeof entry === "string");
	}
	return null;
}
/**
* Ask the default model which passages of one chapter to mark.
*
* @param ctx - the Host plugin context.
* @param pinned - the route the settings dialog stored, or null to follow DSH.
* @param bookTitle - the book's title.
* @param chapter - the chapter to analyse.
* @returns the quotes and the route that produced them.
* @throws when no model is configured, the call fails, or the answer is unreadable.
*/
async function analyseChapter(ctx, pinned, bookTitle, chapter) {
	const { text, model } = await complete(ctx, pinned, "focus", {
		system: SYSTEM_PROMPT$1,
		user: userPrompt$1(bookTitle, chapter),
		maxTokens: MAX_TOKENS$1,
		timeoutMs: ANALYSIS_TIMEOUT_MS
	});
	const quotes = parseQuotes(text);
	if (quotes === null) throw new Error("the model answered without a readable quote list");
	return {
		quotes,
		model
	};
}
/**
* The store record one analysis produces.
*
* Kept here rather than in the route so the location rules stay in one place:
* the route knows about HTTP, and this module knows what a quote means.
*
* @param chapter - the chapter that was analysed.
* @param answer - what the model returned.
*/
function recordOf(chapter, answer) {
	return locateQuotes(chapter, answer.quotes, answer.model);
}
// src/host/translations.ts
/**
* The translation store: one `translation.json` inside each book's directory.
*
* The companion translates a chapter block by block, and the page draws each
* translation under the paragraph it belongs to. Three decisions shape this
* module:
*
* 1. **A block is a line of `Chapter.text`.** The projection this plugin stores
*    already separates paragraphs with newlines, and the page splits the rendered
*    chapter with the same rule, so a block index pairs a translation with its
*    paragraph without either half storing an offset. The pairing is checked
*    against the text hash rather than trusted.
* 2. **The record is cached, keyed by that hash and by the language.** A chapter
*    costs one model call and several seconds; a reader who turns the switch off
*    and on again, or comes back tomorrow, should not pay that twice. Asking for
*    another language does not reuse the old blocks, so the language is part of
*    the key.
* 3. **An answer of the wrong shape is refused, not trimmed.** A block list that
*    does not line up one-to-one with the chapter shifts every translation after
*    the mistake onto the wrong paragraph, and a page where every translation is
*    under the wrong paragraph is worse than a page with none.
*/
/** The version this module writes. */
const TRANSLATION_FILE_VERSION = 1;
/**
* The chapter's blocks, as the page splits them.
*
* `Chapter.text` separates blocks with a single newline and folds every run of
* spaces inside one, so the split is total: every block is non-empty, and joining
* the result with `\n` gives the text back. The page's own split in `reading.tsx`
* states the same rule on the rendered page.
*
* @param text - the chapter's reading-order text.
*/
function blocksOf(text) {
	return text.split("\n").filter((block) => block !== "");
}
/** Hash of the chapter text a record was produced from. */
function textHashOf(text) {
	return createHash("sha256").update(text, "utf8").digest("hex").slice(0, 16);
}
/** Whether a value is a record this version understands. */
function isRecord(value) {
	if (value === null || typeof value !== "object") return false;
	const record = value;
	return Number.isInteger(record.chapterIndex) && typeof record.textHash === "string" && typeof record.language === "string" && typeof record.model === "string" && Array.isArray(record.blocks) && record.blocks.every((block) => typeof block === "string") && typeof record.generatedAt === "string";
}
/**
* Read every translation record this book has.
*
* A document that is missing or malformed reads as "nothing translated yet",
* which costs one model call and never costs the reader the book.
*
* @param bookId - the book to read.
*/
async function readFileOf(bookId) {
	const file = await readJson(translationPath(bookId));
	if (file === null || file.version !== TRANSLATION_FILE_VERSION || !Array.isArray(file.chapters)) return [];
	return file.chapters.filter(isRecord);
}
/**
* One chapter's stored translation, when it was produced from the text on screen
* and in the language asked for.
*
* @param bookId - the book being read.
* @param chapterIndex - the chapter being read.
* @param text - that chapter's current text, hashed to check the record.
* @param language - the language the reader asked for.
* @returns the record, or null when this chapter has none for this text.
*/
async function readTranslation(bookId, chapterIndex, text, language) {
	const record = (await readFileOf(bookId)).find((entry) => entry.chapterIndex === chapterIndex) ?? null;
	if (record === null) return null;
	if (record.language !== language) return null;
	return record.textHash === textHashOf(text) ? record : null;
}
/**
* Write one chapter's translation, replacing whatever this chapter had.
*
* @param bookId - the book being read.
* @param record - the translation to keep.
*/
async function writeTranslation(bookId, record) {
	const records = (await readFileOf(bookId)).filter((entry) => entry.chapterIndex !== record.chapterIndex);
	records.push(record);
	records.sort((left, right) => left.chapterIndex - right.chapterIndex);
	const file = {
		version: TRANSLATION_FILE_VERSION,
		chapters: records
	};
	await writeFileAtomic(translationPath(bookId), JSON.stringify(file));
}
/**
* Turn a model's answer into the record to store.
*
* The answer is one translated block per line rather than JSON: a chapter's own
* text is full of quotes and braces, and a model asked to wrap them in JSON
* produces a document that fails to parse more often than it produces a
* paragraph list. Blank lines are dropped, and the two ways a model annotates a
* list — leading numbering and a leading bullet — are stripped so they do not
* become part of the translation.
*
* @param chapter - the chapter that was translated.
* @param language - the language the reader asked for.
* @param model - the route that produced the blocks, recorded for the file.
* @param raw - the model's complete answer.
* @param expected - how many blocks the chapter has.
* @throws when the answer holds a different number of blocks than the chapter.
*/
function recordTranslation(chapter, language, model, raw, expected) {
	const blocks = raw.replace(/^```(?:[a-z-]+)?\s*/iu, "").replace(/```\s*$/u, "").split("\n").map((line) => line.replace(/^\s*(?:\d+\s*[.、)．]|[-*•])\s*/u, "").trim()).filter((line) => line !== "");
	if (blocks.length !== expected) throw new Error(`the model answered ${blocks.length} paragraphs for a chapter of ${expected}`);
	return {
		chapterIndex: chapter.index,
		textHash: textHashOf(chapter.text),
		language,
		model,
		blocks,
		generatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
// src/host/translate.ts
/**
* Longest one chapter's translation may run before it is cancelled.
*
* Longer than the analysis call's two minutes: a whole chapter is being
* rewritten rather than a dozen quotations located, and a book the reader is
* already reading is worth waiting on.
*/
const TRANSLATION_TIMEOUT_MS = 24e4;
/**
* Upper bound on the answer, in tokens.
*
* A translated chapter is roughly as long as the original in tokens, so the
* ceiling is generous: 40,000 characters of a dense script can need most of this.
*/
const MAX_TOKENS = 16e3;
/** Characters of the chapter sent to the model. */
const MAX_CHAPTER_CHARS = 4e4;
/**
* The system message.
*
* The one-line-per-paragraph rule is what makes the block pairing checkable:
* every output line is one input paragraph, in order, with nothing added or
* dropped. The prompt says so twice — the count and the discipline — because
* "translate these paragraphs" alone invites a model to fold a short dialogue
* line into the narration beside it.
*/
const SYSTEM_PROMPT = [
	"你是翻译工具。读者在读一本书，你要把这一章的若干段文字翻译成读者指定的语言。",
	"输出规则：",
	"1. 输入有多少段，输出就有多少行，一行一段，顺序与输入完全一致。",
	"2. 不要添加原文没有的内容，不要合并段落，不要拆分段落，不要添加解释、标题或编号。",
	"3. 只输出译文本身，不要代码块标记，不要任何前后缀。",
	"4. 人名、地名与专有名词按通行的译法翻译；数字与标点按目标语言的习惯书写。",
	"5. 如果某段本来就是目标语言，原样输出该段。"
].join("\n");
/**
* The user message: the language, then the chapter's blocks one per line.
*
* @param language - the language the reader asked for, as they named it.
* @param chapter - the chapter to translate.
* @param blocks - its blocks, in reading order.
*/
function userPrompt(language, chapter, blocks) {
	const title = chapter.title === "" ? "" : `章节：${chapter.title}\n`;
	return [
		`目标语言：${language}`,
		title,
		`共 ${blocks.length} 段，请逐行翻译：`,
		blocks.join("\n")
	].join("\n").slice(0, MAX_CHAPTER_CHARS);
}
/**
* Translate one chapter.
*
* @param ctx - the Host plugin context.
* @param pinned - the route the settings dialog stored, or null to follow DSH.
* @param language - the language the reader asked for.
* @param chapter - the chapter to translate.
* @returns the record to store.
* @throws when no model is configured, the call fails, or the answer holds a
*   different number of blocks than the chapter.
*/
async function translateChapter(ctx, pinned, language, chapter) {
	const blocks = blocksOf(chapter.text);
	if (blocks.length === 0) throw new Error("this chapter is empty");
	const answer = await complete(ctx, pinned, "translate", {
		system: SYSTEM_PROMPT,
		user: userPrompt(language, chapter, blocks),
		maxTokens: MAX_TOKENS,
		timeoutMs: TRANSLATION_TIMEOUT_MS,
		temperature: .1
	});
	return recordTranslation(chapter, language, answer.model, answer.text, blocks.length);
}
// src/host/settings.ts
/** The version this module writes. */
const SETTINGS_VERSION = 1;
/**
* Read the pinned route.
*
* A document that is missing, malformed, or written for another version reads as
* "no choice yet", which is the state a first-time reader is in: following the
* default costs nothing, and refusing to open the settings dialog because one
* field is odd would cost the reader the feature.
*/
async function readFile$1() {
	const file = await readJson(settingsPath());
	if (file === null || file.version !== SETTINGS_VERSION) return { version: SETTINGS_VERSION };
	return file;
}
/**
* The pinned route, or null while this plugin follows DSH's default.
*
* @returns the stored route, when it is one this version would have written.
*/
async function readPinnedModel() {
	const file = await readFile$1();
	return isFocusModel(file.model) ? file.model : null;
}
/**
* Every answer the settings dialog needs, read together.
*
* The catalog is fetched per open rather than cached: models appear, disappear,
* and become available as providers are configured, and a list read before a
* sign-in would offer routes the Host cannot call.
*
* @param ctx - the Host plugin context.
*/
async function readModelSettings(ctx) {
	const [groups, pinned] = await Promise.all([readModelGroups(ctx), readPinnedModel()]);
	return {
		ok: true,
		model: pinned,
		defaultModel: defaultSelection(ctx),
		groups
	};
}
/**
* Store the pinned route.
*
* @param model - the route to pin.
*/
async function writePinnedModel(model) {
	const file = {
		version: SETTINGS_VERSION,
		model
	};
	await writeFileAtomic(settingsPath(), JSON.stringify(file));
	return {
		ok: true,
		model
	};
}
/**
* The reasoning levels one route offers.
*
* Read on demand by the picker's per-row control, as the adapter resolves effort
* metadata one model at a time.
*
* @param ctx - the Host plugin context.
* @param provider - the registered provider id.
* @param model - the provider-owned model id.
*/
function readEfforts(ctx, provider, model) {
	return readModelEfforts(ctx, provider, model);
}
// src/host/routes.ts
/**
* Longest JSON body any route here accepts.
*
* Sized for the largest body one of them may carry, which is a note: its quote
* is bounded by {@link MAX_QUOTE_CHARS} and its text by {@link MAX_NOTE_CHARS},
* and both travel as UTF-8 rather than as one byte per character. A Chinese
* thought of that length is three bytes a character, so the cap has to cover the
* text and its quote together with room for the anchor around them.
*/
const MAX_JSON_BODY_BYTES = Math.round(72e3) + 16384;
/** Send one JSON answer. */
function sendJson(res, status, body) {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store"
	});
	res.end(JSON.stringify(body));
}
/** Answer 405 unless the request uses one of the allowed methods. */
function methodAllowed(req, res, allowed) {
	if (allowed.includes(req.method ?? "")) return true;
	sendJson(res, 405, {
		ok: false,
		error: "method not allowed"
	});
	return false;
}
/** Read a JSON object body, bounded before it is parsed. */
async function readJsonBody(req, limit) {
	const chunks = [];
	let size = 0;
	for await (const chunk of req) {
		const buffer = Buffer.from(chunk);
		size += buffer.length;
		if (size > limit) throw new Error("body is too large");
		chunks.push(buffer);
	}
	const text = Buffer.concat(chunks).toString("utf8");
	if (text === "") return {};
	const parsed = JSON.parse(text);
	if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("body must be a JSON object");
	return parsed;
}
/** Read a binary body, bounded. */
async function readBinaryBody(req, limit) {
	const chunks = [];
	let size = 0;
	for await (const chunk of req) {
		const buffer = Buffer.from(chunk);
		size += buffer.length;
		if (size > limit) throw new Error(`The file is larger than ${Math.round(limit / 1024 / 1024)} MB.`);
		chunks.push(buffer);
	}
	return Buffer.concat(chunks);
}
/**
* Reject a cross-site request.
*
* These routes read and write this user's own library, so a page on another
* origin has no business asking. A same-origin `fetch` omits `Origin` on some
* requests, so an absent header is allowed.
*/
function sameOrigin(req) {
	const origin = req.headers?.origin;
	if (typeof origin !== "string" || origin === "" || origin === "null") return true;
	const host = req.headers?.host;
	if (typeof host !== "string" || host === "") return false;
	try {
		return new URL(origin).host === host;
	} catch {
		return false;
	}
}
/** Answer the library list. */
async function handleLibrary(res) {
	sendJson(res, 200, {
		ok: true,
		books: await listBooks()
	});
}
/**
* Import one uploaded file.
*
* The file name arrives in the query rather than in a multipart part, because a
* single-body upload needs no boundary parsing and the name is only ever used
* for its suffix and as a fallback title.
*/
async function handleImport(req, res) {
	const name = new URL(typeof req.url === "string" ? req.url : "/", "http://localhost").searchParams.get("name") ?? "";
	if (name.trim() === "") {
		sendJson(res, 400, {
			ok: false,
			error: "a file name is required"
		});
		return;
	}
	let bytes;
	try {
		bytes = await readBinaryBody(req, 67109888);
	} catch (error) {
		sendJson(res, 413, {
			ok: false,
			error: error instanceof Error ? error.message : "the file is too large"
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		results: [await importBook(name, bytes)]
	});
}
/** Open one book: its summary and outline, recording that it was opened. */
async function handleOpen(body, res) {
	const id = body.bookId;
	if (!isBookId(id)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	await flushProgressFor(id);
	const meta = await readMeta(id);
	if (meta === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this book is no longer in the library"
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		book: await markOpened(id) ?? toSummary(meta),
		outline: await readOutline(id)
	});
}
/** Read one chapter. */
async function handleChapter(body, res) {
	const id = body.bookId;
	const index = body.chapterIndex;
	if (!isBookId(id) || typeof index !== "number" || !Number.isInteger(index)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown chapter"
		});
		return;
	}
	const chapter = await readChapter(id, index);
	if (chapter === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this chapter is no longer available"
		});
		return;
	}
	const meta = await readMeta(id);
	const count = meta?.chapterCount ?? index + 1;
	sendJson(res, 200, {
		ok: true,
		chapter,
		chapterCount: count,
		previous: index > 0 ? meta?.outline[index - 1]?.title ?? null : null,
		next: index + 1 < count ? meta?.outline[index + 1]?.title ?? null : null
	});
}
/** Record a reading position. */
async function handleProgress(body, res) {
	const id = body.bookId;
	const chapterIndex = body.chapterIndex;
	const offset = body.offset;
	if (!isBookId(id) || typeof chapterIndex !== "number" || typeof offset !== "number") {
		sendJson(res, 400, {
			ok: false,
			error: "unknown position"
		});
		return;
	}
	if (!Number.isInteger(chapterIndex) || !Number.isFinite(offset)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown position"
		});
		return;
	}
	scheduleProgress(id, {
		chapterIndex,
		offset
	});
	const meta = await readMeta(id);
	if (meta === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this book is no longer in the library"
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		book: {
			...toSummary(meta),
			progress: {
				chapterIndex,
				offset: Math.max(0, Math.trunc(offset))
			}
		}
	});
}
/** Remove one book. */
async function handleDelete(body, res) {
	const id = body.bookId;
	if (!isBookId(id)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	if (!await bookExists(id)) {
		sendJson(res, 404, {
			ok: false,
			error: "this book is no longer in the library"
		});
		return;
	}
	await removeBook(id);
	sendJson(res, 200, { ok: true });
}
/**
* Change what one book is called, who it is by, or whether it has a cover.
*
* The title may not be blanked: a card with no name is not a book, and the
* shelf would draw an empty slot its own search could not find. The author may
* be, because a Markdown or text book never had one. Both limits are the
* contract's, so the dialog's live check and this refusal are the same rule.
*
* Removing the cover is a flag rather than a third route: it is one of the
* three fields the dialog edits, and it belongs in the same write that changes
* the other two, so a save cannot half-apply.
*/
async function handleEdit(body, res) {
	const id = body.bookId;
	if (!isBookId(id)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	const change = {};
	const refused = fieldOf(body.title, 200, true) ?? fieldOf(body.author, 120, false);
	if (refused !== null) {
		sendJson(res, 400, {
			ok: false,
			error: refused
		});
		return;
	}
	if (body.title !== void 0) change.title = body.title;
	if (body.author !== void 0) change.author = body.author;
	const removed = body.removeCover === true;
	const touchesFields = change.title !== void 0 || change.author !== void 0;
	if (!touchesFields && !removed) {
		sendJson(res, 400, {
			ok: false,
			error: "nothing to change"
		});
		return;
	}
	let book = touchesFields ? await editMeta(id, change) : null;
	if (touchesFields && book === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this book is no longer in the library"
		});
		return;
	}
	if (removed) book = await removeCover(id);
	else if (book === null) {
		const meta = await readMeta(id);
		book = meta === null ? null : toSummary(meta);
	}
	if (book === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this book is no longer in the library"
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		book
	});
}
/**
* Read one text field, or report why it cannot be stored.
*
* A field that is absent means "leave it alone"; a field that is present but
* is not a string is a caller that meant to change it and got the shape wrong,
* which is a refusal rather than a silent no-op.
*
* @param value - what the body carried.
* @param limit - the most characters the field may hold.
* @param required - whether the field must keep something after folding.
* @returns the refusal, or null when the value is acceptable.
*/
function fieldOf(value, limit, required) {
	if (value === void 0) return null;
	if (typeof value !== "string") return "the field must be text";
	if ([...value.trim()].length > limit) return `the field is longer than ${limit} characters`;
	if (required && value.trim() === "") return "the title cannot be empty";
	return null;
}
/**
* Answer the notes list, for one book or for the whole library.
*
* One route for both because they differ only by a filter the Host applies: a
* second path would have to repeat the same aggregation and would let the two
* answers drift about ordering.
*/
async function handleNotes(body, res) {
	const bookId = body.bookId;
	if (bookId !== void 0 && bookId !== null && !isBookId(bookId)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		notes: typeof bookId === "string" ? await viewNotesOfBook(bookId) : await listNotes()
	});
}
/**
* Create or update one note.
*
* The body is passed to the store as a draft rather than field by field here:
* every check it needs — the kind, the lengths, the anchor's own consistency —
* belongs with the format that has to honour it, and a second copy of those
* rules in this file is a second place to keep in step.
*/
async function handleNoteSave(body, res) {
	const bookId = body.bookId;
	const kind = body.kind;
	if (!isBookId(bookId)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	if (!isNoteKind(kind)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown note kind"
		});
		return;
	}
	if (body.id !== void 0 && body.id !== null && !isNoteId(body.id)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown note"
		});
		return;
	}
	const written = await saveNote({
		bookId,
		kind,
		anchor: body.anchor,
		text: typeof body.text === "string" ? body.text : "",
		...typeof body.id === "string" ? { id: body.id } : {}
	});
	if (written.ok !== true) {
		sendJson(res, 400, {
			ok: false,
			error: written.error
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		note: written.note,
		dropped: written.dropped
	});
}
/** Remove one note from one book. */
async function handleNoteRemove(body, res) {
	const bookId = body.bookId;
	const noteId = body.noteId;
	if (!isBookId(bookId) || !isNoteId(noteId)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown note"
		});
		return;
	}
	if (!await removeNote(bookId, noteId)) {
		sendJson(res, 404, {
			ok: false,
			error: "this note is no longer there"
		});
		return;
	}
	sendJson(res, 200, { ok: true });
}
/**
* Store one reading session.
*
* The day arrives with the report rather than being derived here: it is the
* reader's own calendar date, and a Host in another time zone that bucketed by
* its own clock would file an evening's reading under the wrong day for every
* reader east of it. See `stats.ts`.
*
* A session that cannot be stored is refused rather than accepted silently: the
* page reports only what it measured, so a malformed one is a page that is out
* of step with this Host, and a zero-length one is a page reporting an idle tab.
*/
async function handleSession(body, res) {
	const bookId = body.bookId;
	if (!isBookId(bookId)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	if (!isDayKey(body.day) || typeof body.startedAt !== "string" || typeof body.endedAt !== "string") {
		sendJson(res, 400, {
			ok: false,
			error: "unknown session"
		});
		return;
	}
	if (!await recordSession({
		bookId,
		day: body.day,
		startedAt: body.startedAt,
		endedAt: body.endedAt,
		activeMs: typeof body.activeMs === "number" ? body.activeMs : 0,
		chapterIndex: typeof body.chapterIndex === "number" ? body.chapterIndex : 0
	})) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown session"
		});
		return;
	}
	sendJson(res, 200, { ok: true });
}
/**
* Serve, or produce, one chapter's AI focus marks.
*
* Two behaviours behind one route because the page asks the same question —
* "what should I slow down on here" — and the difference between "already
* known" and "ask the model" is the Host's business, not the page's. `refresh`
* is what the page sets when the reader has just turned the switch on and the
* stored answer is for an older version of the prompt.
*
* A chapter with nothing worth marking is a successful answer with no spans, and
* it is stored like any other: the model found nothing, and asking again would
* spend another call to find nothing again.
*/
async function handleFocus(ctx, body, res) {
	const id = body.bookId;
	const index = body.chapterIndex;
	if (!isBookId(id) || typeof index !== "number" || !Number.isInteger(index)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown chapter"
		});
		return;
	}
	const chapter = await readChapter(id, index);
	if (chapter === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this chapter is no longer available"
		});
		return;
	}
	if (body.refresh !== true) {
		const stored = await readFocus(id, index, chapter.text);
		if (stored !== null) {
			sendJson(res, 200, {
				ok: true,
				focus: stored
			});
			return;
		}
	}
	const meta = await readMeta(id);
	const record = recordOf(chapter, await analyseChapter(ctx, await readPinnedModel(), meta?.title ?? chapter.title, chapter));
	await writeFocus(id, record);
	sendJson(res, 200, {
		ok: true,
		focus: record
	});
}
/**
* Serve, or produce, one chapter's translation.
*
* The same two behaviours as the focus route, keyed by the language as well as
* the book and chapter: a record for French is not an answer to a request for
* Japanese, so the cache is only used when it names the language asked for. A
* `refresh` skips the cache, which is what the page sets when the reader asked
* for a chapter to be translated again.
*
* The block count is checked against the chapter inside `translateChapter`: an
* answer that does not line up one-to-one with the chapter is refused here with
* the reason, rather than stored in a shape the page would draw under the wrong
* paragraphs.
*/
async function handleTranslate(ctx, body, res) {
	const id = body.bookId;
	const index = body.chapterIndex;
	const language = typeof body.language === "string" ? body.language.trim() : "";
	if (!isBookId(id) || typeof index !== "number" || !Number.isInteger(index)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown chapter"
		});
		return;
	}
	if (language === "" || language.length > 60) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown language"
		});
		return;
	}
	const chapter = await readChapter(id, index);
	if (chapter === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this chapter is no longer available"
		});
		return;
	}
	if (body.refresh !== true) {
		const stored = await readTranslation(id, index, chapter.text, language);
		if (stored !== null) {
			sendJson(res, 200, {
				ok: true,
				translation: stored
			});
			return;
		}
	}
	const record = await translateChapter(ctx, await readPinnedModel(), language, chapter);
	await writeTranslation(id, record);
	sendJson(res, 200, {
		ok: true,
		translation: record
	});
}
/**
* Answer the model settings: what is pinned, what DSH's default is, and every
* route the picker may offer.
*/
async function handleModelSettings(ctx, res) {
	sendJson(res, 200, await readModelSettings(ctx));
}
/**
* Store the model route this plugin calls.
*
* A null is refused rather than treated as "clear": the page has no control that
* unpicks a route, so the only way back to following DSH's default is a fresh
* profile. Accepting the write would leave a route in the contract that nothing
* can reach.
*/
async function handleModelSave(body, res) {
	const raw = body.model;
	if (!isFocusModel(raw)) {
		sendJson(res, 400, {
			ok: false,
			error: "invalid model route"
		});
		return;
	}
	sendJson(res, 200, await writePinnedModel(raw));
}
/** Answer the reasoning levels one model route offers. */
async function handleModelEfforts(ctx, body, res) {
	const provider = body.provider;
	const model = body.model;
	if (typeof provider !== "string" || provider === "" || typeof model !== "string" || model === "") {
		sendJson(res, 400, {
			ok: false,
			error: "invalid model route"
		});
		return;
	}
	sendJson(res, 200, await readEfforts(ctx, provider, model));
}
/** Answer the statistics: per-day reading time and the library's note count. */
async function handleStats(res) {
	sendJson(res, 200, await readStats());
}
/**
* Store a new cover for one book.
*
* The bytes arrive as the body with the book id in the query, the same shape
* the import uses and for the same reason: an image is not JSON, and base64 in
* a JSON body would inflate it by a third and encode it on the page thread
* first. The extension is decided here by sniffing the bytes rather than taken
* from the caller or from a file name, so a name cannot choose where on disk
* the bytes land.
*/
async function handleCoverUpload(req, res) {
	const id = new URL(typeof req.url === "string" ? req.url : "/", "http://localhost").searchParams.get("bookId") ?? "";
	if (!isBookId(id)) {
		sendJson(res, 400, {
			ok: false,
			error: "unknown book"
		});
		return;
	}
	let bytes;
	try {
		bytes = await readBinaryBody(req, MAX_COVER_BYTES);
	} catch (error) {
		sendJson(res, 413, {
			ok: false,
			error: error instanceof Error ? error.message : "the image is too large"
		});
		return;
	}
	if (bytes.length === 0) {
		sendJson(res, 400, {
			ok: false,
			error: "the image is empty"
		});
		return;
	}
	const sniffed = sniffImage(bytes);
	if (sniffed === null) {
		sendJson(res, 415, {
			ok: false,
			error: "the cover must be a PNG, JPEG, GIF, WebP or BMP image"
		});
		return;
	}
	const book = await replaceCover(id, {
		data: bytes,
		extension: sniffed.extension
	});
	if (book === null) {
		sendJson(res, 404, {
			ok: false,
			error: "this book is no longer in the library"
		});
		return;
	}
	sendJson(res, 200, {
		ok: true,
		book
	});
}
/**
* Answer one image request with the stored bytes.
*
* The caller is an `<img>` element, which cannot read a JSON answer and cannot
* send a body, so this takes its ids from the query and answers bytes.
*/
async function handleAsset(req, res, body) {
	const query = new URL(typeof req.url === "string" ? req.url : "/", "http://localhost").searchParams;
	const bookId = query.get("bookId") ?? "";
	const name = query.get("name") ?? "";
	let data;
	let extension;
	if (body) {
		const cover = await readCover(bookId, query.get("slot") === "source" ? "source" : void 0);
		data = cover?.data ?? null;
		extension = cover?.extension ?? "";
	} else {
		data = await readAsset(bookId, name);
		extension = name.slice(name.lastIndexOf("."));
	}
	if (data === null) {
		res.writeHead(404, {
			"content-type": "text/plain; charset=utf-8",
			"cache-control": "no-store"
		});
		res.end("not found");
		return;
	}
	res.writeHead(200, {
		"content-type": mediaTypeOf(extension),
		"content-length": String(data.length),
		"cache-control": "private, max-age=31536000, immutable",
		"content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
		"x-content-type-options": "nosniff"
	});
	res.end(req.method === "HEAD" ? void 0 : Buffer.from(data));
}
/**
* Answer the library as a downloadable archive.
*
* The body is the archive itself rather than JSON, and the filename is set here
* because only the Host knows the day the backup was taken. `no-store` keeps the
* library out of any intermediate cache: it is the reader's whole shelf.
*/
async function handleBackup(res) {
	const bytes = await packBackup();
	const name = backupFileName();
	res.writeHead(200, {
		"content-type": "application/zip",
		"content-length": String(bytes.byteLength),
		"content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
		"cache-control": "no-store"
	});
	res.end(bytes);
}
/**
* Read one uploaded backup back into the library.
*
* The bytes arrive as the body, the same shape an import uses and for the same
* reason: an archive is not JSON, and there is nothing to gain from encoding it
* as one. A file this module refuses is a 400 rather than a 500 — the fault is
* in the file the reader picked, not in the Host.
*/
async function handleRestore(req, res) {
	let bytes;
	try {
		bytes = await readBinaryBody(req, MAX_BACKUP_BYTES);
	} catch (error) {
		sendJson(res, 413, {
			ok: false,
			error: error instanceof Error ? error.message : "the backup is too large"
		});
		return;
	}
	try {
		sendJson(res, 200, await restoreBackup(bytes));
	} catch (error) {
		if (!(error instanceof BackupError)) throw error;
		sendJson(res, 400, {
			ok: false,
			error: error.message
		});
	}
}
/**
* Register every route on the browser HTTP carrier.
*
* @param ctx - the Host plugin context.
* @returns the disposer that removes the routes with the plugin.
*/
function registerRoutes(ctx) {
	const server = ctx.get("webServer");
	if (server === void 0) return () => {};
	const guard = (handler) => (req, res) => {
		if (!sameOrigin(req)) {
			sendJson(res, 403, {
				ok: false,
				error: "cross-origin request refused"
			});
			return;
		}
		return handler(req, res);
	};
	const route = (path, handler) => server.register({
		kind: "exact",
		path,
		handler: guard(handler)
	});
	/** Run one JSON answer and send it, or report why the answer could not run. */
	const handle = async (req, res, run) => {
		if (!methodAllowed(req, res, ["POST"])) return;
		let body;
		try {
			body = await readJsonBody(req, MAX_JSON_BODY_BYTES);
		} catch (error) {
			sendJson(res, 400, {
				ok: false,
				error: error instanceof Error ? error.message : "bad request"
			});
			return;
		}
		try {
			await run(body);
		} catch (error) {
			sendJson(res, 500, {
				ok: false,
				error: error instanceof Error ? error.message : "internal error"
			});
		}
	};
	const disposers = [
		route(API_PATHS.library, (req, res) => {
			if (!methodAllowed(req, res, ["GET", "HEAD"])) return;
			return handleLibrary(res);
		}),
		route(API_PATHS.import, (req, res) => {
			if (!methodAllowed(req, res, ["POST"])) return;
			return handleImport(req, res);
		}),
		route(API_PATHS.open, (req, res) => handle(req, res, (body) => handleOpen(body, res))),
		route(API_PATHS.chapter, (req, res) => handle(req, res, (body) => handleChapter(body, res))),
		route(API_PATHS.progress, (req, res) => handle(req, res, (body) => handleProgress(body, res))),
		route(API_PATHS.edit, (req, res) => handle(req, res, (body) => handleEdit(body, res))),
		route(API_PATHS.remove, (req, res) => handle(req, res, (body) => handleDelete(body, res))),
		route(API_PATHS.notes, (req, res) => handle(req, res, (body) => handleNotes(body, res))),
		route(API_PATHS.note, (req, res) => handle(req, res, (body) => handleNoteSave(body, res))),
		route(API_PATHS.noteRemove, (req, res) => handle(req, res, (body) => handleNoteRemove(body, res))),
		route(API_PATHS.focus, (req, res) => handle(req, res, (body) => handleFocus(ctx, body, res))),
		route(API_PATHS.translate, (req, res) => handle(req, res, (body) => handleTranslate(ctx, body, res))),
		route(API_PATHS.model, (req, res) => {
			if (!methodAllowed(req, res, [
				"GET",
				"HEAD",
				"POST"
			])) return;
			if (req.method === "GET" || req.method === "HEAD") return handleModelSettings(ctx, res).catch((error) => {
				sendJson(res, 500, {
					ok: false,
					error: error instanceof Error ? error.message : "internal error"
				});
			});
			return handle(req, res, (body) => handleModelSave(body, res));
		}),
		route(API_PATHS.modelEfforts, (req, res) => handle(req, res, (body) => handleModelEfforts(ctx, body, res))),
		route(API_PATHS.session, (req, res) => handle(req, res, (body) => handleSession(body, res))),
		route(API_PATHS.stats, (req, res) => {
			if (!methodAllowed(req, res, ["GET", "HEAD"])) return;
			return handleStats(res);
		}),
		route(API_PATHS.backup, async (req, res) => {
			if (!methodAllowed(req, res, ["GET", "HEAD"])) return;
			try {
				await handleBackup(res);
			} catch (error) {
				sendJson(res, 500, {
					ok: false,
					error: error instanceof Error ? error.message : "internal error"
				});
			}
		}),
		route(API_PATHS.restore, async (req, res) => {
			if (!methodAllowed(req, res, ["POST"])) return;
			try {
				await handleRestore(req, res);
			} catch (error) {
				sendJson(res, 500, {
					ok: false,
					error: error instanceof Error ? error.message : "internal error"
				});
			}
		}),
		route(API_PATHS.cover, (req, res) => {
			if (!methodAllowed(req, res, [
				"GET",
				"HEAD",
				"POST"
			])) return;
			return req.method === "POST" ? handleCoverUpload(req, res) : handleAsset(req, res, true);
		}),
		route(API_PATHS.asset, (req, res) => {
			if (!methodAllowed(req, res, ["GET", "HEAD"])) return;
			return handleAsset(req, res, false);
		})
	];
	return () => {
		for (const dispose of disposers) dispose();
	};
}
// src/host/index.ts
/**
* Host entry for dsh-cool-reader.
*
* The browser half owns the reading view; this half owns the bytes. A book is
* parsed, normalized and stored here, and the page only ever receives chapters
* this plugin already sanitized — which is why the reading view can render a
* chapter's HTML directly instead of defending itself against it.
*
* Every read crosses a same-origin HTTP route served by the `webServer` carrier,
* for the same reason the other cool plugins do: an out-of-tree bundle cannot
* generate a `ctx.remote` namespace, and its Client half never sees the Host
* Cordis context.
*
* The parser dependencies (`fflate`, `fast-xml-parser`, `marked`,
* `sanitize-html`) live on this half only. The browser bundle carries none of
* them.
*/
const name = "dsh-cool-reader";
/** The web carrier is a hard dependency: without it there is no route to serve. */
const inject = ["webServer"];
function apply(ctx) {
	ctx.effect(() => registerRoutes(ctx), "dsh-cool-reader: routes");
	ctx.effect(() => () => void flushProgress(), "dsh-cool-reader: progress flush");
}
export { API_PATHS, apply, inject, name };
