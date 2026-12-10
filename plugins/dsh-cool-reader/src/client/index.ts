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

import { DICTIONARIES, NS, type LocaleId, type Translate } from './locales.js'
import { LibraryPanelIcon } from './panel-icon.js'
import { ReaderView } from './library.js'
import { insertReaderStyles } from './styles.js'

export const name = 'dsh-cool-reader/client'

/**
 * The locale service is a required collaborator rather than an optional one:
 * the row and the page are worded entirely from its dictionaries, so a
 * composition without the service could only draw the wrong language.
 */
export const inject = ['slots', 'locale']

/** The slice of DSH's locale service this plugin uses. */
interface LocaleService {
  /** Register one namespace's dictionaries for the shipped locales. */
  register(ns: string, dicts: Readonly<Record<LocaleId, Readonly<Record<string, string>>>>): () => void
  /** Bind a namespace to a stable translate function reading the active locale. */
  bind(ns: string): Translate
}

/**
 * The panel id shared by the sidebar row and the main panel.
 *
 * It is fresh rather than the id of a shipped panel, so the row is added beside
 * Plugins and Automated Tasks instead of replacing either of them.
 */
const PANEL_ID = 'reader'

export function apply(ctx: any): void {
  const slots = ctx.get('slots')
  if (slots === undefined) return
  const locale: LocaleService = ctx.get('locale')

  ctx.effect(() => insertReaderStyles(), 'dsh-cool-reader: styles')
  // The registration's lifetime is the plugin's, so a reload or an HMR update
  // replaces the dictionaries rather than leaving two of them behind.
  // All eight ids, so a language picked in Settings reaches this page without a
  // second registration. The call is one effect: the registration's lifetime is
  // the plugin's, so a reload or an HMR update replaces the dictionaries rather
  // than leaving two sets behind.
  ctx.effect(() => locale.register(NS, DICTIONARIES), 'dsh-cool-reader: dictionaries')
  const t = locale.bind(NS)

  // The page has no Session binding: the layout hands a non-conversation panel
  // the framework props only, and this registration asks for nothing else.
  slots.inject('main', () =>
    slots.register(
      {
        name: 'main',
        key: PANEL_ID,
        locale: NS,
      },
      ReaderView,
    ),
  )

  // `order: 30` puts the row after the shipped Automated Tasks entry (10) and
  // after Daily Post (20), at the end of the panel list.
  //
  // The icon fills the sidebar's own glyph box; the shell owns the button, the
  // label, the tooltip, and the selected state around it.
  slots.inject('sidebar.panellist', () =>
    slots.register(
      {
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 30,
        locale: NS,
        label: () => t('view.reader'),
      },
      LibraryPanelIcon,
    ),
  )
}
