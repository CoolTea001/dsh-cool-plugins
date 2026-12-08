/**
 * Client entry for dsh-cool-terminal.
 *
 * The Workspace controller is an OPTIONAL collaborator: the tab must keep
 * working in a composition that never provides it, so it is attached through a
 * child fiber (`ctx.inject`) instead of a hard `inject` entry on this plugin,
 * and it only feeds the sidebar its live workspace list.
 */

import { createTerminalView } from './terminal.js'
import { startAutostartConsoles } from './autostart.js'
import { createWorkspaceBridge } from './terminals.js'
import { insertTerminalStyles } from './styles.js'
import { TerminalPanelIcon } from './panel-icon.js'
import { installTerminalShortcut } from './shortcut.js'
import {
  DICTIONARIES,
  NS,
  browserTranslate,
  serviceTranslate,
  type LocaleServiceLike,
  type Translate,
} from './locales.js'

export const name = 'dsh-cool-terminal/client'

export const inject = ['slots']

/**
 * The id shared by the sidebar row and the main panel it opens.
 *
 * It is fresh rather than the id of a shipped panel, so the row is added beside
 * Plugins and Automated Tasks instead of replacing either of them.
 */
const PANEL_ID = 'cool-terminal'

export function apply(ctx: any) {
  const slots = ctx.get('slots')
  if (slots === undefined) return

  ctx.effect(() => insertTerminalStyles(), 'dsh-cool-terminal: styles')

  // The GUI's locale service owns the language switch, and it is an OPTIONAL
  // collaborator here exactly like the Workspace controller below: read rather
  // than hard-injected, so a composition that never provides it still opens the
  // tab in the browser's own language instead of dropping the tab entirely.
  //
  // Reading it is also what answers synchronously, and that answer decides
  // whether the slot entry below may name a locale namespace: the renderer
  // REFUSES an entry that declares one when no locale face is installed. An
  // unconditional `locale` would therefore turn a composition without the
  // service into a crashed View; conditional, the only cost in that
  // composition is that the outlet stops repainting on a language switch it
  // cannot perform anyway.
  let translate: Translate = browserTranslate()
  const locale: LocaleServiceLike | undefined = ctx.get('locale')
  if (locale !== undefined) {
    ctx.effect(() => locale.register(NS, DICTIONARIES), 'dsh-cool-terminal: dictionaries')
    translate = serviceTranslate(locale)
  } else if (typeof ctx.inject === 'function') {
    // A host that seats the locale service after this plugin: the dictionaries
    // and the binding still arrive, one activation later. The entry was
    // registered without a namespace by then, so this path translates without
    // the outlet's own locale subscription — the tab label, which the shell
    // re-reads through its thunk, still follows a switch.
    ctx.inject(['locale'], (localeCtx: any) => {
      const late: LocaleServiceLike | undefined = localeCtx.get('locale')
      if (late === undefined) return
      localeCtx.effect(() => late.register(NS, DICTIONARIES), 'dsh-cool-terminal: dictionaries')
      translate = serviceTranslate(late)
    })
  }

  // One stable translator over the live binding: the React half and every
  // out-of-tree callback (stream handlers, the failure banner) read the
  // language in force when they run, never the one installed at apply time.
  const t: Translate = (key, params) => translate(key, params)

  const bridge = createWorkspaceBridge()
  // Optional collaborator: a client runtime without `ctx.inject` keeps the tab
  // and simply shows no workspace groups.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['workspaces'], (workspaceCtx: any) => {
      const workspaces = workspaceCtx.get('workspaces')
      if (workspaces === undefined || workspaces.list === undefined) return
      workspaceCtx.effect(
        () => bridge.attach(workspaces.list),
        'dsh-cool-terminal: workspace subscription',
      )
    })
  }

  // `conversation.view` is a list slot, and a list slot sorts by `priority`
  // first and `order` second (packages/client/ui-slots, `entries()`).
  //
  // Do NOT pass `priority`: leaving it unset keeps the default 0, the rank the
  // shipped Chat (0) and Trajectory (10) entries carry. A dynamic plugin cannot
  // match this — the browser-half guard overwrites `priority` with a
  // page-allocated lower rank, which sorts it ahead of every shipped entry.
  //
  // `order: 11` places the tab immediately after Trajectory, making it third.
  //
  // The label is a thunk, not a string: the conversation shell re-reads it on
  // every locale change (`refreshViews` subscribes to the locale service), so
  // the tab renames itself in place when the user switches language.
  //
  // The view owns real PTYs and xterm instances held outside React's tree, so
  // unloading this plugin (reload or HMR) closes every shell instead of
  // orphaning it.
  const { View, Panel, dispose } = createTerminalView(bridge, t)
  ctx.effect(() => () => dispose(), 'dsh-cool-terminal: terminal teardown')

  // Command autostart: `apply` runs when the page boots, while the Terminal
  // tab (and therefore any console's PTY) exists only after it is selected.
  // Starting the enabled consoles here is what makes their commands run after
  // DSH opens instead of waiting for the user to click into the tab. It is
  // fire-and-forget; failures stay inside each console's own scrollback.
  startAutostartConsoles()

  const entry: Record<string, unknown> = {
    name: 'conversation.view',
    id: 'cool-terminal',
    order: 11,
    label: () => t('view.tab'),
  }
  // Naming the namespace is what subscribes this outlet to locale revisions,
  // so every string inside the tab repaints on a switch. Safe only because the
  // probe above saw the service that installs the face — see the comment there.
  if (locale !== undefined) entry.locale = NS

  slots.inject('conversation.view', () => slots.register(entry, View))

  // The panel form of the same page: the sidebar row and the main panel it
  // opens. Both carry one id, because the row addresses the panel by it, and a
  // selection with no matching `main` entry throws without changing the view.
  //
  // These are two registrations rather than one because they live in different
  // slots: `sidebar.panellist` is a list the shell draws rows from, and `main`
  // is keyed by the id the layout selects.
  //
  // `order: 40` puts the row after the shipped Plugins (0) and Automated
  // Tasks (10) entries and after Daily Post (20) and Reader (30), at the end of
  // the panel list. The id is fresh rather than a shipped panel's, so the row
  // is added beside them instead of claiming one of them.
  const panelEntry: Record<string, unknown> = {
    name: 'main',
    key: PANEL_ID,
  }
  // The shell refuses a `main` entry that names a locale namespace no face is
  // installed for, so the same probe that guards the tab guards this panel.
  if (locale !== undefined) panelEntry.locale = NS
  slots.inject('main', () => slots.register(panelEntry, Panel))

  const rowEntry: Record<string, unknown> = {
    name: 'sidebar.panellist',
    id: PANEL_ID,
    order: 40,
    // The tab's own word: both seats are "Terminal", so naming this row
    // anything else would invent a distinction the product does not make.
    label: () => t('view.tab'),
  }
  if (locale !== undefined) rowEntry.locale = NS
  slots.inject('sidebar.panellist', () => slots.register(rowEntry, TerminalPanelIcon))

  // The keyboard route to the same panel: `⌘J` / `Ctrl+J` opens it, and closes
  // it again on a second press. See `shortcut.ts` for why no Web defaults are
  // declared.
  //
  // The availability probe reads the live registry rather than a flag this
  // plugin keeps: the `main` entry is registered on the layout's declaration and
  // disappears with it, and the probe is what keeps a keypress from selecting a
  // panel that is not there.
  const probeMain = (): boolean => {
    try {
      return slots.entries('main').some((candidate: any) => candidate.options.key === PANEL_ID)
    } catch {
      return false
    }
  }
  // The `shortcuts` service is an OPTIONAL collaborator, and it may be seated
  // after this plugin: reading it through a child fiber is what lets the command
  // register whenever the registry appears, instead of being dropped because
  // `apply` ran first.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['shortcuts'], (shortcutCtx: any) => {
      shortcutCtx.effect(
        () => installTerminalShortcut(shortcutCtx, { panelId: PANEL_ID, t, isPanelAvailable: probeMain }),
        'dsh-cool-terminal: toggle shortcut',
      )
    })
  }
}
