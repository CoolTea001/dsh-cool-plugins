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
import type { Translate } from './locales.js';
/**
 * The command's identity in the shortcut registry.
 *
 * It is the plugin's own id with the action after it, so the row is recognisable
 * in the settings list beside the shipped commands without colliding with any of
 * them.
 */
export declare const SHORTCUT_ID = "cool-terminal.toggle";
/** Everything {@link installTerminalShortcut} needs from the plugin. */
export interface TerminalShortcutOptions {
    /** The id shared by the sidebar row and the panel this command toggles. */
    readonly panelId: string;
    /** Translator for the command's name, which the settings list draws. */
    readonly t: Translate;
    /**
     * Whether the panel's `main` entry is currently registered.
     *
     * The entry is registered on the layout's declaration, which may collapse and
     * return; selecting a key that is not registered throws in `layout.selectPanel`,
     * so the command asks first instead of turning a keypress into an exception.
     */
    readonly isPanelAvailable: () => boolean;
}
/**
 * Register the toggle command.
 *
 * @param ctx - the client plugin context, read for the two optional services.
 * @param options - the panel identity, copy, and the registration probe.
 * @returns disposer removing the command; call it from `ctx.effect`.
 */
export declare function installTerminalShortcut(ctx: any, options: TerminalShortcutOptions): () => void;
//# sourceMappingURL=shortcut.d.ts.map