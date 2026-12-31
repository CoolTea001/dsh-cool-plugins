/**
 * Client entry for dsh-cool-session.
 *
 * Contributes one native Session-menu row, the frame-wide delete surfaces, and
 * the Sessions section of the Settings panel. The row lives in
 * `sidebar.workspaces.session.menu.item`; the undo Toast and the fallback
 * confirmation live in `shell.overlay`, because the menu unmounts as soon as it
 * closes and cannot own state that must outlive that click; the section lives
 * in `settings.section`, which the settings shell projects into its
 * navigation.
 *
 * The section reads the shell's Session and Workspace stores directly and
 * archives through the Workspace controller, so only deletion — the operation
 * the client face does not expose — needs this package's own Host route. An
 * idle Session is archived first and purged only after the undo window; the
 * confirmation remains the fallback for a Session whose work is still running.
 */

import { IconTrashOutlineRegular } from '@dsh-cool/ui'
import { requestConfirmedDelete, retireLegacyDeleteRow, SessionDeleteDialog, SessionDeleteMenuItem } from './session-menu.js'
import { SessionsSection } from './settings-section.js'
import { toggleSessionArchived } from './archive.js'
import { SessionDeleteToast } from './delete-toast.js'
import {
  configureDeleteFlow,
  disposeDeleteFlow,
  noteSessionRemoved,
  requestSessionDelete,
  type DeleteFlowTarget,
} from './delete-flow.js'
import { deleteSessions } from './api.js'
import { SESSION_SECTION_ID, SessionNavIcon } from './nav-icon.js'
import { DICTIONARIES, NS, type LocaleId, type Translate } from './locales.js'
import { insertStyles } from './styles.js'

export const name = 'dsh-cool-session/client'

/**
 * The locale service is a required collaborator rather than an optional one.
 *
 * The confirmation is worded entirely from this package's dictionaries, so a
 * composition without the service could only draw the wrong language: declaring
 * the dependency is what makes the framework apply this plugin once the service
 * is there, and what makes `ctx.get('locale')` below answer. DSH mounts the
 * service with the web client tree itself (`@deepseek-ai/dsh-web-app`), so
 * nothing this menu row can run in is without it.
 */
export const inject = ['slots', 'locale']

/**
 * The slice of DSH's locale service this plugin uses.
 *
 * The two methods are the ones documented for plugin authors: register the
 * dictionaries, then bind the namespace to a translate function. The bound
 * function reads the active language at call time, which is what lets the row
 * and dialog follow a switch that happened after this plugin was applied.
 */
interface LocaleService {
  /** Register one namespace's dictionaries for the shipped locales. */
  register(ns: string, dicts: Readonly<Record<LocaleId, Readonly<Record<string, string>>>>): () => void
  /** Bind a namespace to a stable translate function reading the active locale. */
  bind(ns: string): Translate
}

export function apply(ctx: any): void {
  const slots = ctx.get('slots')
  if (slots === undefined) return
  const locale: LocaleService = ctx.get('locale')

  ctx.effect(() => insertStyles(), 'dsh-cool-session: styles')
  // The registration's lifetime is the plugin's, so a reload or an HMR update
  // replaces the dictionaries rather than leaving two of them behind. All eight
  // ship together: the service picks the active one per call, and a language
  // this package has no dictionary for falls back to English.
  ctx.effect(() => locale.register(NS, DICTIONARIES), 'dsh-cool-session: dictionaries')
  const t = locale.bind(NS)

  // A deleted Session must not stay in the shell's main view or in either
  // client store. Each lookup is optional: the row still deletes when a
  // composition does not mount that collaborator.
  const afterDelete = (sessionId: string): void => {
    noteSessionRemoved(sessionId)
    const uiWorkspace: any = ctx.get('uiWorkspace')
    try {
      if (uiWorkspace?.mainReference?.sessionId === sessionId) uiWorkspace.clearMain?.()
    } catch { /* optional shell navigation */ }
    try { void (ctx.get('sessions') as any)?.refresh?.() } catch { /* optional client store */ }
    try { void (ctx.get('workspaces') as any)?.refresh?.() } catch { /* optional client store */ }
  }

  // Archive and listing already exist on the browser's Workspace and Session
  // services, so the section borrows them instead of adding routes. The service
  // is resolved per call: this plugin must not fail to load just because the
  // Workspace controller mounted later than it did.
  const setArchived = (sessionId: string, currentlyArchived: boolean, stopActivity: boolean) =>
    toggleSessionArchived(ctx.get('workspaces'), sessionId, currentlyArchived, stopActivity)
  const refreshSessions = (): void => {
    try { void (ctx.get('sessions') as any)?.refresh?.() } catch { /* optional client store */ }
  }
  const refreshLists = (): void => {
    refreshSessions()
    try { void (ctx.get('workspaces') as any)?.refresh?.() } catch { /* optional client store */ }
  }

  // Snapshot what an undo has to restore before archiving changes the archive
  // set or drops the pin. An unknown row still degrades to its id.
  const locateDeleteTarget = (sessionId: string): DeleteFlowTarget | undefined => {
    try {
      const workspaces: any = ctx.get('workspaces')
      const workspaceState = workspaces?.list?.getSnapshot?.()
      if (workspaceState === undefined) return undefined
      return {
        id: sessionId,
        archived: Array.isArray(workspaceState.archivedSessionIds)
          && workspaceState.archivedSessionIds.includes(sessionId),
        pinned: Array.isArray(workspaceState.pinnedSessionIds)
          && workspaceState.pinnedSessionIds.includes(sessionId),
      }
    } catch {
      return undefined
    }
  }
  const isArchivedSession = (sessionId: string): boolean => {
    try {
      const snapshot: any = (ctx.get('workspaces') as any)?.list?.getSnapshot?.()
      return Array.isArray(snapshot?.archivedSessionIds) && snapshot.archivedSessionIds.includes(sessionId)
    } catch {
      return false
    }
  }
  const unarchiveSession = async (sessionId: string): Promise<void> => {
    const result = await toggleSessionArchived(ctx.get('workspaces'), sessionId, true, false)
    if (!result.ok) {
      throw new Error(result.message ?? (result.failure === undefined ? 'unarchive failed' : result.failure.code))
    }
  }
  const pinSession = async (sessionId: string): Promise<void> => {
    const workspaces: any = ctx.get('workspaces')
    if (typeof workspaces?.pinSession !== 'function') throw new Error('pin unavailable')
    await workspaces.pinSession(sessionId)
  }

  ctx.effect(() => {
    configureDeleteFlow({
      locate: locateDeleteTarget,
      archive: sessionId => toggleSessionArchived(ctx.get('workspaces'), sessionId, false, false),
      unarchive: unarchiveSession,
      pin: pinSession,
      deleteMany: sessionIds => deleteSessions(sessionIds),
      isArchived: isArchivedSession,
      onPurged: afterDelete,
      onRestored: refreshLists,
      onNeedsConfirm: (sessionId) => { requestConfirmedDelete(sessionId) },
    })
    return () => { disposeDeleteFlow() }
  }, 'dsh-cool-session: undoable delete flow')

  // The Settings panel is a projection of this list slot. The section is
  // ordered between Models (10) and Built-in plugins (15); its label is a thunk
  // so the shell can re-read it after a language switch.
  slots.inject('settings.section', () =>
    slots.register({
      name: 'settings.section',
      id: SESSION_SECTION_ID,
      order: 12,
      label: () => t('settings.nav'),
      locale: NS,
      inject: () => ({ setArchived, refresh: refreshSessions, onDeleted: afterDelete }),
    }, SessionsSection))

  // The shell addresses navigation glyphs by section id and keeps its gear for
  // an id it does not know, so the archive glyph is contributed into
  // `settings.section.icon` under this section's own id.
  slots.inject('settings.section.icon', () =>
    slots.register({ name: 'settings.section.icon', id: SESSION_SECTION_ID }, SessionNavIcon))

  // The native sidebar menu has two extension paths. Builds that ship
  // `ui-context-menu` render plain-data actions in order, and the shipped
  // Archive row lives in the menu's footer group (`afterContent`, order 600):
  // a legacy Slot row always renders *above* that footer, so the Slot this
  // plugin used to fill can never sit below Archive. The menu service is what
  // lets Delete be the last row, so Delete becomes its footer action as soon as
  // the service is mounted.
  //
  // The Slot row stays registered for older builds, which have no menu service
  // and where Archive is an ordinary order-400 row that a 500 row already
  // follows. `retireLegacyDeleteRow` keeps the two paths from drawing twice.
  slots.inject('sidebar.workspaces.session.menu.item', () =>
    slots.register({
      name: 'sidebar.workspaces.session.menu.item',
      id: 'dsh-cool-session.delete',
      order: 500,
      locale: NS,
    }, SessionDeleteMenuItem))

  // `ctx.inject` waits for the optional service instead of gating on module
  // activation order, and ties the registrations below to the service's
  // lifetime. A profile without `ui-context-menu` never enters this callback.
  ctx.effect(() => ctx.inject(['contextMenus'], (menuCtx: any) => {
    retireLegacyDeleteRow()

    // Footer rows draw their glyph through this keyed Slot, so the trash icon is
    // contributed next to the action that names it. The component receives the
    // action's `icon` metadata, as the shipped footer rows do.
    menuCtx.slots.inject('contextMenu.icon', () =>
      menuCtx.slots.register(
        { name: 'contextMenu.icon', key: 'dsh-cool-session.delete' },
        IconTrashOutlineRegular,
      ))

    // Order 700 places Delete after Archive (600) inside the footer group, and
    // `separatorBefore` opens the destructive group under it. `danger` carries
    // the same red treatment the Slot row used to paint with its own CSS.
    menuCtx.effect(() => menuCtx.contextMenus.register({
      id: 'dsh-cool-session.delete',
      target: 'session',
      order: 700,
      // Re-resolve on a language switch so the label follows the active locale,
      // and drop the contribution with the service like the menu's own rows.
      observe: () => [locale],
      resolve: ({ sessionId }: { sessionId: string }) => [{
        id: 'delete',
        label: t('action.delete'),
        icon: { key: 'dsh-cool-session.delete' },
        afterContent: true,
        separatorBefore: true,
        danger: true,
        run: () => { void requestSessionDelete(sessionId) },
      }],
    }), 'dsh-cool-session: session menu action')
  }).dispose, 'dsh-cool-session: session menu service')

  slots.inject('shell.overlay', () =>
    slots.register({
      name: 'shell.overlay',
      id: 'dsh-cool-session.delete-dialog',
      locale: NS,
      inject: () => ({ onDeleted: afterDelete }),
    }, SessionDeleteDialog))

  slots.inject('shell.overlay', () =>
    slots.register({
      name: 'shell.overlay',
      id: 'dsh-cool-session.delete-toast',
      locale: NS,
    }, SessionDeleteToast))
}
