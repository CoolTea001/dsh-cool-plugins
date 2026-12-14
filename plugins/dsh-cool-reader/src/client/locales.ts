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

import { zh } from './locales/zh.js'
import { en } from './locales/en.js'
import { ja } from './locales/ja.js'
import { es } from './locales/es.js'
import { fr } from './locales/fr.js'
import { de } from './locales/de.js'
import { ru } from './locales/ru.js'
import { pt } from './locales/pt.js'

export { zh, en, ja, es, fr, de, ru, pt }

/** The dictionary namespace this plugin owns. */
export const NS = 'coolReader'

/** One locale id this package translates. */
export type LocaleId = 'zh' | 'en' | 'ja' | 'es' | 'fr' | 'de' | 'ru' | 'pt'

/** Every dictionary, in the shape the locale service registers. */
export const DICTIONARIES: Readonly<Record<LocaleId, Readonly<Record<string, string>>>> = {
  zh, en, ja, es, fr, de, ru, pt,
}

/**
 * The messages whose wording follows a count.
 *
 * Each base owns a `.one` and an `.other` entry; nothing else may be drawn from
 * it, so a missing plural spelling is a compile error like any other key.
 *
 * Only the book count is a pair: the other count-bearing sentences ("3 notes
 * could not be placed") are worded once and interpolate `{count}`, because the
 * dictionaries that inflect for number do so on the noun rather than on the
 * sentence, and a pair there would force every locale to spell the same
 * sentence twice for no visible difference.
 */
export type PluralBase = 'library.count'

/** Every key the page draws from. */
export type MessageKey =
  // A product name: the same in every dictionary, like Daily Post's `panel`.
  | 'view.reader'
  // The shelf.
  | 'library.title'
  | 'library.description'
  | 'library.search'
  | 'library.progress'
  | 'library.search.empty'
  | 'library.empty.title'
  | 'library.empty.body'
  | 'library.import'
  | 'library.importing'
  | 'library.continue'
  | 'library.open'
  | 'library.remove'
  | 'library.remove.confirm'
  | 'library.remove.action'
  | 'library.cancel'
  | 'library.more'
  | 'library.edit'
  | 'library.unread'
  | 'library.finished'
  | 'library.drop'
  | 'library.formats'
  // The shelf's status tabs.
  | 'library.filter.status'
  | 'library.status.all'
  | 'library.status.reading'
  | 'library.status.unread'
  | 'library.status.finished'
  | 'library.empty.reading'
  | 'library.empty.unread'
  | 'library.empty.finished'
  // The shelf's settings dialog.
  | 'shelf.settings.open'
  | 'shelf.settings.title'
  | 'shelf.settings.description'
  | 'shelf.settings.close'
  | 'shelf.hideTitles'
  | 'shelf.hideTitles.hint'
  | 'shelf.language'
  | 'shelf.language.hint'
  | 'shelf.language.placeholder'
  | 'shelf.model'
  | 'shelf.model.loading'
  | 'shelf.model.unknown'
  | 'shelf.model.search'
  | 'shelf.model.searchEmpty'
  | 'shelf.model.empty'
  | 'shelf.model.unavailable'
  | 'shelf.model.effort'
  | 'shelf.model.effortLoading'
  | 'shelf.model.effortFailed'
  | 'shelf.model.failed'
  | 'shelf.backup'
  | 'shelf.backup.hint'
  | 'shelf.backup.export'
  | 'shelf.backup.exporting'
  | 'shelf.backup.import'
  | 'shelf.backup.importing'
  | 'shelf.backup.done'
  | 'shelf.backup.failed'
  | 'shelf.restore.done'
  | 'shelf.restore.rejected'
  | 'shelf.restore.failed'
  | `${PluralBase}.one`
  | `${PluralBase}.other`
  // The book editor.
  | 'edit.title'
  | 'edit.description'
  | 'edit.close'
  | 'edit.cancel'
  | 'edit.save'
  | 'edit.saving'
  | 'edit.field.title'
  | 'edit.field.author'
  | 'edit.cover.choose'
  | 'edit.cover.upload'
  | 'edit.cover.replace'
  | 'edit.cover.remove'
  | 'edit.cover.failed'
  | 'edit.error.title'
  | 'edit.error.titleLong'
  | 'edit.error.authorLong'
  | 'edit.error.coverLarge'
  // Import results.
  | 'import.added'
  | 'import.addedMany'
  | 'import.duplicate'
  | 'import.duplicateMany'
  | 'import.moreFailed'
  | 'import.failed'
  // The reading view.
  | 'reader.back'
  | 'reader.contents'
  | 'reader.toolbar'
  | 'reader.progress'
  | 'reader.previous'
  | 'reader.next'
  | 'reader.chapterOf'
  | 'reader.loading'
  | 'reader.empty'
  | 'reader.by'
  | 'reader.unknownAuthor'
  | 'reader.format.epub'
  | 'reader.format.markdown'
  | 'reader.format.text'
  | 'reader.error.chapter'
  | 'reader.error.book'
  // The AI reading companion.
  | 'focus.label'
  | 'focus.error'
  | 'focus.focusLabel'
  | 'focus.focusHint'
  | 'focus.translateLabel'
  | 'focus.translateHint'
  | 'focus.translateHintLanguage'
  // The translated page.
  | 'translate.view'
  | 'translate.mode.only'
  | 'translate.mode.original'
  | 'translate.mode.both'
  | 'translate.error'
  // The selection bar and the note sheet.
  | 'note.bar.label'
  | 'note.bar.underline'
  | 'note.bar.wavy'
  | 'note.bar.highlight'
  | 'note.compose.placeholder'
  | 'note.view.title'
  | 'note.field.thought'
  | 'note.field.nothing'
  | 'note.write'
  | 'note.editThought'
  | 'note.removeMark'
  | 'note.close'
  | 'note.kind.underline'
  | 'note.kind.wavy'
  | 'note.kind.highlight'
  | 'note.save'
  | 'note.saving'
  | 'note.cancel'
  | 'note.remove'
  | 'note.error.missed'
  // The notes page.
  | 'notes.title'
  | 'notes.description'
  | 'notes.open'
  | 'notes.back'
  | 'notes.search'
  | 'notes.filter.kind'
  | 'notes.kind.all'
  | 'notes.book.all'
  | 'notes.empty.title'
  | 'notes.empty.body'
  | 'notes.empty.filtered'
  | 'notes.clear'
  | 'notes.locate'
  | 'notes.delete'
  | 'notes.deleted'
  | 'notes.loading'
  | 'notes.chapter'
  | 'notes.bookRef'
  | 'notes.more'
  | 'notes.less'
  // The statistics page.
  | 'stats.open'
  | 'stats.back'
  | 'stats.title'
  | 'stats.description'
  | 'stats.loading'
  | 'stats.empty.title'
  | 'stats.empty.body'
  | 'stats.period.today'
  | 'stats.period.week'
  | 'stats.period.month'
  | 'stats.period.year'
  | 'stats.duration.none'
  | 'stats.duration.minutes'
  | 'stats.duration.hours'
  | 'stats.duration.hoursExact'
  | 'stats.heatmap.title'
  | 'stats.heatmap.less'
  | 'stats.heatmap.more'
  | 'stats.day'
  // Reading preferences.
  | 'font.smaller'
  | 'font.larger'
  | 'mode.scroll'
  | 'mode.paged'

/** The translate seat the tab label and the page draw through. */
export type Translate = (key: MessageKey) => string

/**
 * Pick the singular or plural spelling of a count-bearing message.
 *
 * @param base - the message family, whose `.one` and `.other` entries exist.
 * @param count - the number the sentence reports.
 * @returns the key to translate.
 */
export function countKey(base: PluralBase, count: number): MessageKey {
  return `${base}.${count === 1 ? 'one' : 'other'}` as MessageKey
}
