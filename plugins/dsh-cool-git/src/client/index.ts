/**
 * Client entry for dsh-cool-git.
 *
 * Contributes the 'conversation.view' entry that becomes a tab in the session's
 * tab bar, and a matching tab in the right sidebar. Both read the session's
 * repository over this package's own same-origin routes (see the Host half) and
 * can be switched independently from the plugin's details page. The shell's
 * composer seat and transcript width handles step aside while the conversation
 * tab is mounted — the handles through the root's composer-overlay hook, the
 * seat through the View itself plus the stylesheet below.
 *
 * The tab's copy enters through the locale service, which owns the active
 * language and re-renders this entry when it changes: the dictionaries are
 * registered here, the slot entry declares the namespace it reads, and the
 * framework hands the rendered View the `t` seat bound to it. Nothing here
 * reads a sentence the View will not draw afterwards, so the whole page follows
 * a language switch without a reload.
 */

import { en, NS, zh, type Translate } from './locales.js'
import {
  getEntryPrefs,
  subscribeEntryPrefs,
  type EntryLocation,
} from './entry-prefs.js'
import { createGitRightbar, createGitSettings, createGitView } from './git.js'
import { GitArtworkIcon } from './plugin-icon.js'
import { createPluginDetailsBridge } from './plugin-details.js'
import { insertGitStyles } from './styles.js'

export const name = 'dsh-cool-git/client'

/**
 * The locale service is a required collaborator rather than an optional one.
 *
 * The tab is worded entirely from its dictionaries, so a composition without
 * the service could only draw the wrong language: declaring the dependency is
 * what makes the framework apply this plugin once the service is there, and
 * what makes `ctx.get('locale')` below answer. DSH mounts the service with the
 * web client tree itself (`@deepseek-ai/dsh-web-app`), so nothing a Git tab can
 * run in is without it.
 */
export const inject = ['slots', 'locale']

/**
 * The slice of DSH's locale service this plugin uses.
 *
 * The two methods are the ones documented for plugin authors: register the
 * dictionaries, then bind the namespace to a translate function. The bound
 * function reads the active language at call time, which is what lets the tab's
 * own label follow a switch that happened after this plugin was applied.
 */
interface LocaleService {
  /** Register one namespace's dictionaries for the shipped locales. */
  register(ns: string, dicts: Readonly<Record<'zh' | 'en', Readonly<Record<string, string>>>>): () => void
  /** Bind a namespace to a stable translate function reading the active locale. */
  bind(ns: string): Translate
}

/** The id shared by the right-sidebar tab type and its pane registration. */
const RIGHTBAR_TAB_ID = 'dsh-cool-git'
const RIGHTBAR_TAB_KIND = 'cool-git'

/**
 * Keep one slot registration alive while its entry-location switch is on.
 * @param location - the preference that decides whether the entry exists.
 * @param register - install the registration and return its disposer.
 * @returns a disposer that removes both the subscription and the entry.
 */
function bindEntry(location: EntryLocation, register: () => () => void): () => void {
  let dispose: (() => void) | undefined
  const sync = (): void => {
    if (getEntryPrefs()[location]) {
      if (dispose === undefined) dispose = register()
    } else if (dispose !== undefined) {
      dispose()
      dispose = undefined
    }
  }
  const unsubscribe = subscribeEntryPrefs(sync)
  sync()
  return () => {
    unsubscribe()
    dispose?.()
    dispose = undefined
  }
}

export function apply(ctx: any): void {
  const slots = ctx.get('slots')
  if (slots === undefined) return
  const locale: LocaleService = ctx.get('locale')

  ctx.effect(() => insertGitStyles(), 'dsh-cool-git: styles')
  // The registration's lifetime is the plugin's, so a reload or an HMR update
  // replaces the dictionaries rather than leaving two of them behind.
  ctx.effect(() => locale.register(NS, { zh, en }), 'dsh-cool-git: dictionaries')
  const t = locale.bind(NS)
  const pluginDetails = createPluginDetailsBridge('dsh-cool-git')
  const gitView = createGitView(pluginDetails)
  const gitRightbar = createGitRightbar(pluginDetails)

  if (typeof ctx.inject === 'function') {
    ctx.inject(['pluginNavigation'], (navigationCtx: any) => {
      const navigation = navigationCtx.get('pluginNavigation')
      if (navigation === undefined) return
      navigationCtx.effect(
        () => pluginDetails.attach(navigation),
        'dsh-cool-git: plugin details navigation',
      )
    })
  }

  slots.inject('plugins.bundle.config', () =>
    slots.register({
      name: 'plugins.bundle.config',
      key: 'dsh-cool-git',
      locale: NS,
    }, createGitSettings(t)),
  )

  // `conversation.view` is a list slot, and a list slot sorts by `order`
  // first (chat 0, trajectory 10, terminal 11), so `order: 12` puts Git last in
  // the tab bar.
  //
  // Do NOT pass `priority`: a dynamic plugin cannot win a priority contest
  // against the shipped entries, which would hide this tab entirely.
  //
  // Contributing through `slots.inject` ties the registration's lifetime to
  // the owner's declaration, so unloading this plugin (reload or HMR) removes
  // the tab with it.
  //
  // `locale` names the dictionary the entry reads: the framework then passes a
  // `t` seat bound to it and re-renders the tab on a language switch. The label
  // is a thunk for the same reason — it is read at draw time, not at
  // registration time.
  const conversationEntry = {
    name: 'conversation.view',
    id: 'git',
    order: 12,
    locale: NS,
    label: () => t('view.git'),
  }
  ctx.effect(
    () => bindEntry('conversationTab', () =>
      slots.inject('conversation.view', () => slots.register(conversationEntry, gitView))),
    'dsh-cool-git: conversation view entry',
  )

  // The right sidebar gets the same Git page over the same Host routes. Its
  // registration is optional: a composition without the right sidebar simply
  // leaves the switch inert.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['sidebarRight', 'sidebarRightTabs'], (rightbarCtx: any) => {
      const sidebarRight = rightbarCtx.get('sidebarRight')
      const rightbarTabs = rightbarCtx.get('sidebarRightTabs')
      const rightbarSlots = rightbarCtx.get('slots')
      if (sidebarRight === undefined || rightbarTabs === undefined || rightbarSlots === undefined) return
      rightbarCtx.effect(() => bindEntry('rightSidebar', () => {
        const disposers: (() => void)[] = []
        disposers.push(rightbarTabs.register({
          id: RIGHTBAR_TAB_ID,
          kind: RIGHTBAR_TAB_KIND,
          keepMounted: true,
          title: () => t('view.git'),
          guide: [{
            id: 'cool-git',
            order: 50,
            title: () => t('view.git'),
            description: () => t('rightbar.description'),
            icon: GitArtworkIcon,
          }],
        }))
        disposers.push(rightbarSlots.inject(
          'sidebar.right.pane.tab',
          () => rightbarSlots.register({
            name: 'sidebar.right.pane.tab',
            key: RIGHTBAR_TAB_ID,
            locale: NS,
          }, gitRightbar),
        ))
        return () => {
          // Hiding the entry should not leave its already-open tabs behind
          // without a registered type. closeIn is optional on older sidebars.
          try {
            if (typeof sidebarRight.closeIn === 'function') {
              for (const open of sidebarRight.openTabs.getSnapshot()) {
                if (open.kind === RIGHTBAR_TAB_KIND) sidebarRight.closeIn(open.sessionId, open.tabId)
              }
            }
          } catch {
            /* the rightbar inventory may be unavailable while tearing down */
          }
          for (const dispose of disposers.reverse()) dispose()
        }
      }), 'dsh-cool-git: right sidebar entries')
    })
  }
}
