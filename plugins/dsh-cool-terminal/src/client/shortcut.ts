/**
 * The terminal panel's keyboard toggle.
 *
 * One command, `⌘J` on macOS and `Ctrl+J` on Windows, that opens the panel the
 * sidebar row opens and closes it again on a second press — so a reader can
 * reach a shell without the pointer leaving the keyboard, and get back to the
 * transcript just as directly.
 *
 * Two collaborators are read rather than required. The `shortcuts` service owns
 * the registry, and `layout` owns the panel selection; a composition without
 * either keeps the sidebar row and simply has no key for it, which is the same
 * bargain the Workspace and locale collaborators strike elsewhere in this
 * plugin.
 *
 * The path the panel takes matters: it selects the panel without touching the
 * Session, so pressing the key in one session and pressing it again returns to
 * that same conversation. (On a viewport narrow enough to drawer the sidebar it
 * also folds the drawer shut — `selectPanel` does that for any panel entry.)
 *
 * Two platforms are deliberately left unbound, for different reasons; see
 * `DEFAULTS` and the Web note below. Both still list the command in the
 * keyboard settings, where a reader can assign a combination this package
 * cannot know is free.
 *
 * No Web defaults are declared because `bindingIssue` rejects a single primary
 * modifier on any key a browser may own, and `isWebBindingAllowed` admits only a
 * fixed short list — so a `Ctrl+J` default would fail registration in the served
 * page rather than merely being unavailable.
 */

import type { Translate } from './locales.js'

/**
 * The command's identity in the shortcut registry.
 *
 * It is the plugin's own id with the action after it, so the row is recognisable
 * in the settings list beside the shipped commands without colliding with any of
 * them.
 */
export const SHORTCUT_ID = 'cool-terminal.toggle'

/**
 * The supported physical codes and modifiers, spelled out locally.
 *
 * These are the exact unions the Client `shortcuts` protocol applies, declared
 * here for the same reason `LocaleServiceLike` and `WorkspaceSourceLike` are:
 * this package takes no module dependency on another Client package. What they
 * buy is the part a bare `string` loses — a mistyped `modifiers: ['⌘']` or a
 * `'desktop:mac'` profile key is a compile error here rather than a binding that
 * silently never matches, because `normalizeBinding` only ever validates codes.
 */
type ShortcutModifier = 'primary' | 'control' | 'alt' | 'shift' | 'meta'

/** The device profile one default applies to, as `runtime:platform`. */
type ShortcutProfile =
  | 'desktop:macos' | 'desktop:windows' | 'desktop:linux'
  | 'web:macos' | 'web:windows' | 'web:linux'

/** Where local input was found to come from. */
type ShortcutRegion = 'page' | 'editable' | 'terminal'

/** One physical combination, before it is expanded per platform. */
interface ShortcutBindingLike {
  readonly code: string
  readonly secondCode?: string
  readonly modifiers: readonly ShortcutModifier[]
}

/** The slice of the Client `shortcuts` service this module uses. */
interface ShortcutsLike {
  register(command: {
    readonly id: string
    readonly label: () => string
    readonly aliases: readonly string[]
    readonly defaults: Readonly<Partial<Record<ShortcutProfile, ShortcutBindingLike>>>
    readonly regions: readonly ShortcutRegion[]
    readonly modals: readonly string[]
    resolve(context: { readonly region: ShortcutRegion; readonly modal: string | null }):
      | { status: 'handled'; run(): void }
      | { status: 'blocked'; reason: string }
      | { status: 'pass' }
  }): () => void
}

/** The slice of the Client `layout` service this module uses. */
interface LayoutLike {
  readonly panelInfo: { getSnapshot(): { readonly activePanelId: string | null } }
  selectPanel(id: string | null): void
}

/** Everything {@link installTerminalShortcut} needs from the plugin. */
export interface TerminalShortcutOptions {
  /** The id shared by the sidebar row and the panel this command toggles. */
  readonly panelId: string
  /** Translator for the command's name, which the settings list draws. */
  readonly t: Translate
  /**
   * Whether the panel's `main` entry is currently registered.
   *
   * The entry is registered on the layout's declaration, which may collapse and
   * return; selecting a key that is not registered throws in `layout.selectPanel`,
   * so the command asks first instead of turning a keypress into an exception.
   */
  readonly isPanelAvailable: () => boolean
}

/**
 * The physical combinations the command is bound to by default.
 *
 * macOS and Windows Desktop only, and that is a deliberate limit rather than a
 * gap. Those two platforms deliver keys through the native bridge, which calls
 * `preventDefault` in the main process for a matched binding, so the key never
 * reaches the page at all.
 *
 * Linux Desktop takes the other path — the DOM keyboard adapter — and there a
 * `Ctrl+J` pressed inside a shell is consumed by xterm before the adapter's
 * window listener sees it: xterm's key table turns Ctrl+letter into a control
 * byte (`KeyJ` becomes `\n`) and then calls a cancel that is
 * `preventDefault` + `stopPropagation` (see `_keyDown` and
 * `evaluateKeyboardEvent` in xterm's `lib/xterm.js`). Declaring the binding
 * would therefore both fail to toggle and send a linefeed to the shell, where
 * readline reads it as `accept-line` — the current command line would run.
 *
 * Linux keeps the command unbound, and its settings row can assign something
 * xterm does not claim.
 */
const DEFAULTS = {
  'desktop:macos': { code: 'KeyJ', modifiers: ['primary'] },
  'desktop:windows': { code: 'KeyJ', modifiers: ['primary'] },
} as const satisfies Partial<Record<ShortcutProfile, ShortcutBindingLike>>

/**
 * Register the toggle command.
 *
 * @param ctx - the client plugin context, read for the two optional services.
 * @param options - the panel identity, copy, and the registration probe.
 * @returns disposer removing the command; call it from `ctx.effect`.
 */
export function installTerminalShortcut(ctx: any, options: TerminalShortcutOptions): () => void {
  const { panelId, t, isPanelAvailable } = options
  const shortcuts: ShortcutsLike | undefined = ctx.get('shortcuts')
  // No registry, no command: the sidebar row is still the pointer's route in.
  if (shortcuts === undefined) return () => {}

  return shortcuts.register({
    id: SHORTCUT_ID,
    label: () => t('shortcut.toggle'),
    // Words the settings search matches on. English on purpose: the shipped
    // commands ship static English aliases too, unlike `label`, which is a
    // thunk so the row itself follows a language switch.
    aliases: ['terminal', 'toggle terminal', 'terminal panel', 'shell'],
    defaults: DEFAULTS,
    // Every region is listed so the served Web page's gating admits the key.
    // On Desktop macOS/Windows the registry bypasses regions entirely, so this
    // is not what makes the key work inside a shell there — the native bridge
    // does, by consuming the combination before the page sees it.
    regions: ['page', 'editable', 'terminal'],
    // No modal identifiers, and the dialog rule is enforced in `resolve`
    // instead: the registry skips `modals` on Desktop macOS/Windows (see
    // `dispatch` in the shipped registry), which is where this binding fires.
    modals: [],
    resolve: (context) => {
      const layout: LayoutLike | undefined = ctx.get('layout')
      // A composition without the layout service has no panel selection to
      // flip; passing lets the key mean whatever else it would have meant.
      if (layout === undefined) return { status: 'pass' }
      // A dialog that owns the keyboard keeps it. The registry normally enforces
      // this through `modals`, but it skips that check on Desktop macOS/Windows
      // — the two platforms that deliver this binding at all — so the rule is
      // stated here, where it holds everywhere. Without it the key would toggle
      // the panel behind the shortcut editor or any `role="dialog"`.
      if (context.modal !== null) return { status: 'pass' }
      // The panel entry is registered on the layout's declaration and leaves
      // with it. `selectPanel` throws for a key that is not registered, so this
      // passes rather than turning a keypress into an exception — and because
      // nothing draws a `blocked` reason for a keyboard source, a refusal the
      // reader never sees would be indistinguishable from a dead key anyway.
      if (!isPanelAvailable()) return { status: 'pass' }
      const active = layout.panelInfo.getSnapshot().activePanelId
      return {
        status: 'handled',
        run: () => {
          try {
            // Toggling rather than opening: a second press is the way back, and
            // returning to the Conversation is what `null` selects.
            layout.selectPanel(active === panelId ? null : panelId)
          } catch {
            /* the panel entry went away between the probe and the selection */
          }
        },
      }
    },
  })
}
