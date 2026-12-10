/**
 * English dictionary.
 *
 * Checked complete against the `MessageKey` union, like every other locale.
 */

import type { MessageKey } from '../locales.js'

export const en = {
  'view.reader': 'Reader',

  'library.title': 'Bookshelf',
  // Maugham, *The Book Bag*: the line names what reading gives a person rather
  // than what the shelf does with files, so both locales quote the same thought.
  'library.description': 'Reading is a refuge you carry with you.',
  'library.search': 'Search…',
  'library.progress': 'Reading progress',
  'library.search.empty': 'No book matches “{query}”.',
  'library.empty.title': 'Your shelf is empty',
  'library.empty.body': 'Drag in a file, or use the import button, to add a book.',
  'library.import': 'Import',
  'library.importing': 'Importing…',
  'library.count.one': '1 book',
  'library.count.other': '{count} books',
  'library.continue': 'Continue reading',
  'library.open': 'Open',
  'library.remove': 'Remove from shelf',
  'library.remove.confirm': 'Remove “{title}” from the shelf? Its reading position and every note in it are removed too. The source file on disk is not deleted.',
  'library.remove.action': 'Remove',
  'library.cancel': 'Cancel',
  'library.more': 'More actions',
  'library.edit': 'Edit',

  'edit.title': 'Edit book',
  'edit.description': 'Change the cover, title or author. The book itself is not touched.',
  'edit.close': 'Close',
  'edit.cancel': 'Cancel',
  'edit.save': 'Save',
  'edit.saving': 'Saving…',
  'edit.field.title': 'Title',
  'edit.field.author': 'Author',
  'edit.cover.choose': 'Choose a cover image',
  'edit.cover.upload': 'Upload',
  'edit.cover.replace': 'Replace',
  'edit.cover.remove': 'Remove',
  'edit.cover.failed': 'The text was saved, but the cover was not: {error}',
  'edit.error.title': 'A book needs a title.',
  'edit.error.titleLong': 'A title can be at most {max} characters.',
  'edit.error.authorLong': 'An author can be at most {max} characters.',
  'edit.error.coverLarge': 'A cover image can be at most {max} MB.',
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

  'note.bar.label': 'Selection actions',
  'note.bar.underline': 'Underline',
  'note.bar.wavy': 'Wavy line',
  'note.bar.highlight': 'Highlight',

  'note.compose.placeholder': 'What do you make of this?',

  'note.view.title': 'Note',
  'note.field.thought': 'My thought',
  'note.field.nothing': 'Nothing yet',
  'note.write': 'Write a thought',
  'note.editThought': 'Edit thought',
  'note.removeMark': 'Remove mark',
  'note.close': 'Close',

  'note.kind.underline': 'Underline',
  'note.kind.wavy': 'Wavy line',
  'note.kind.highlight': 'Highlight',

  'note.save': 'Save',
  'note.saving': 'Saving…',
  'note.cancel': 'Cancel',
  'note.remove': 'Delete',

  'note.error.missed': '{count} note(s) could not be placed in this chapter.',

  'notes.title': 'My notes',
  'notes.description': 'Every passage you have marked or written about in your books.',
  'notes.open': 'My notes',
  'notes.back': 'Back to shelf',
  'notes.search': 'Search notes…',
  'notes.filter.kind': 'Type',
  'notes.kind.all': 'All',
  'notes.book.all': 'All books',
  'notes.empty.title': 'No notes yet',
  'notes.empty.body': 'Select a passage while reading to underline it, mark it, or write a thought.',
  'notes.empty.filtered': 'No note matches this filter.',
  'notes.clear': 'Clear filters',
  'notes.locate': 'Show in book',
  'notes.delete': 'Delete',
  'notes.deleted': 'Note deleted',
  'notes.loading': 'Loading…',
  'notes.chapter': 'Chapter {index}',
  'notes.bookRef': '“{title}”',
  // A verb, not a description: the control sits inside the clamped paragraph, so
  // its width is the width the text gives up on every row.
  'notes.more': 'Show more',
  'notes.less': 'Show less',

  'font.smaller': 'Decrease font size',
  'font.larger': 'Increase font size',
  'mode.scroll': 'Scroll',
  'mode.paged': 'Pages',
} satisfies Record<MessageKey, string>
