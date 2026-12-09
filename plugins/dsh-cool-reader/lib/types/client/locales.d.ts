/**
 * The copy of the Reader tab, in the two locales DSH ships.
 *
 * The two dictionaries must carry exactly the same keys: `zh` is typed as
 * `typeof en`, so a key added to one and forgotten in the other is a compile
 * error rather than a page that falls back mid-sentence.
 */
/** The dictionary namespace this plugin owns. */
export declare const NS = "coolReader";
/** The translate seat the tab label and the page draw through. */
export type Translate = (key: string) => string;
/** The English copy, which is also the fallback every lookup ends at. */
export declare const en: {
    readonly 'view.reader': "Reader";
    readonly 'library.title': "Bookshelf";
    readonly 'library.description': "Every book stays on this machine.";
    readonly 'library.search': "Search…";
    readonly 'library.progress': "Reading progress";
    readonly 'library.search.empty': "No book matches “{query}”.";
    readonly 'library.empty.title': "Your shelf is empty";
    readonly 'library.empty.body': "Drag in a file, or use the import button, to add a book.";
    readonly 'library.import': "Import";
    readonly 'library.importing': "Importing…";
    readonly 'library.count.one': "1 book";
    readonly 'library.count.many': "{count} books";
    readonly 'library.continue': "Continue reading";
    readonly 'library.open': "Open";
    readonly 'library.remove': "Remove from shelf";
    readonly 'library.remove.confirm': "Remove “{title}” from the shelf (the source file on disk is not deleted)?";
    readonly 'library.remove.action': "Remove";
    readonly 'library.cancel': "Cancel";
    readonly 'library.more': "More actions";
    readonly 'library.edit': "Edit";
    readonly 'edit.title': "Edit book";
    readonly 'edit.description': "Change the cover, title or author. The book itself is not touched.";
    readonly 'edit.close': "Close";
    readonly 'edit.cancel': "Cancel";
    readonly 'edit.save': "Save";
    readonly 'edit.saving': "Saving…";
    readonly 'edit.field.title': "Title";
    readonly 'edit.field.author': "Author";
    readonly 'edit.cover.choose': "Choose a cover image";
    readonly 'edit.cover.upload': "Upload";
    readonly 'edit.cover.replace': "Replace";
    readonly 'edit.cover.remove': "Remove";
    readonly 'edit.cover.failed': "The text was saved, but the cover was not: {error}";
    readonly 'edit.error.title': "A book needs a title.";
    readonly 'edit.error.titleLong': "A title can be at most {max} characters.";
    readonly 'edit.error.authorLong': "An author can be at most {max} characters.";
    readonly 'edit.error.coverLarge': "A cover image can be at most {max} MB.";
    readonly 'library.unread': "Not started";
    readonly 'library.finished': "Finished";
    readonly 'library.drop': "Drop to import";
    readonly 'library.formats': "Supported";
    readonly 'import.added': "Added “{title}”";
    readonly 'import.addedMany': "Added {count} books";
    readonly 'import.duplicate': "“{name}” is already on the shelf.";
    readonly 'import.duplicateMany': "{count} of these books are already on the shelf.";
    readonly 'import.moreFailed': "And {count} more failed.";
    readonly 'import.failed': "“{name}” could not be imported: {error}";
    readonly 'reader.back': "Back";
    readonly 'reader.contents': "Contents";
    readonly 'reader.toolbar': "Reading controls";
    readonly 'reader.progress': "Progress in this chapter";
    readonly 'reader.previous': "Previous page";
    readonly 'reader.next': "Next page";
    readonly 'reader.chapterOf': "{index} of {count}";
    readonly 'reader.loading': "Loading…";
    readonly 'reader.empty': "This chapter is empty.";
    readonly 'reader.by': "by {author}";
    readonly 'reader.unknownAuthor': "Unknown author";
    readonly 'reader.format.epub': "EPUB";
    readonly 'reader.format.markdown': "Markdown";
    readonly 'reader.format.text': "Text";
    readonly 'reader.error.chapter': "This chapter could not be read.";
    readonly 'reader.error.book': "This book could not be opened.";
    readonly 'font.smaller': "Decrease font size";
    readonly 'font.larger': "Increase font size";
    readonly 'mode.scroll': "Scroll";
    readonly 'mode.paged': "Pages";
};
/** The Chinese copy. Typed against `en`, so a missing key fails the build. */
export declare const zh: Record<keyof typeof en, string>;
//# sourceMappingURL=locales.d.ts.map