/**
 * The Git conversation view.
 *
 * The page is the whole of the tab: a sidebar carrying the changed-path list
 * above the commit history, and a diff pane taking every remaining pixel.
 * Changed paths come from `git status`, the history from `git log`, and the
 * diff pane shows one side of one path's change — the index against HEAD, or the
 * worktree against the index — or one commit's whole patch (see `api.ts` for the
 * routes and `diff.ts` for the patch parser). The pane stacks the conflicts
 * above the index's half and the worktree's, each a disclosure of its own; a
 * conflicted path opens the conflict pane instead of a patch, because that pane
 * is where it is resolved.
 * A row's trailing `+` or `−` moves its path between the two lists. The
 * sidebar's second row is the commit form — a message field and one button, whose
 * scope is the index or the whole tree, chosen in the toolbar's More menu — and
 * the two panes stack under it. Both of the sidebar's boundaries —
 * its right edge and the divider between the two lists — are the reader's to
 * drag, and both sizes are remembered between visits (see `layout.tsx`).
 *
 * The page owns no repository state of its own: every answer is a plain value
 * fetched from the Host, and the only local state is which row is selected, which
 * answer is current, which failure the dialog is stating, which operation is in
 * flight — a checkout, one half of a remote round trip, the commit the
 * changed-path list asks for, or the undo that takes it back — each of which is
 * what disables the other controls, the commit form's scope, and where the two
 * boundaries were left.
 * That keeps a manual refresh honest — it re-reads `status` and `log`, and the
 * diff pane re-reads whatever it is showing.
 *
 * One consequence of that ownership is `cache.ts`'s business: the shell renders
 * one View at a time, so switching tabs unmounts this page and its answers with
 * it. The last repository answer is therefore cached per Workspace, the commit
 * form's scope is kept there too — it is a Workspace preference rather than a
 * conversation's, so a reload and every session in that Workspace open the form
 * the way it was left — and the reading position the reader chose is kept per
 * session below, so a return to this tab paints what they left and re-reads the
 * repository behind it instead of starting again from its loading rows.
 *
 * Every failure the page can meet is reported in one place: the error dialog. A
 * refused branch switch, a pull or push the remote turned down, a read the Host
 * could not answer, and a transport that never reached the Host all open that
 * dialog, so there is one failure shape no matter how a request went wrong. The
 * one exception is `no-repo`: a directory that is not a repository is the panes'
 * own empty state, not a failure, and it never opens a dialog.
 *
 * The page is full-bleed, the same way the terminal tab is: the root class gives
 * the stylesheet a handle on this subtree, the root declares the shell's
 * composer-overlay hook (which drops the transcript width handles), and the
 * mounted View suppresses the composer seat the shell mounts for every View —
 * see `chrome.ts`.
 */
import { type ReactElement } from 'react';
import type { Translate } from './locales.js';
import type { PluginDetailsBridge } from './plugin-details.js';
/**
 * Render the Git tab's body.
 *
 * @param props - the standard conversation-View props; the session id is used,
 *   and `t` is the locale seat the framework hands every entry that declares a
 *   dictionary namespace.
 * @returns the Git page element.
 */
export declare function GitView(props: {
    readonly sessionId?: unknown;
    readonly t: Translate;
    readonly pluginDetails: PluginDetailsBridge;
    readonly rightbar?: boolean;
}): ReactElement;
/**
 * Bind the details-page navigation bridge to the conversation view.
 *
 * @param pluginDetails - late-bound navigation to this plugin's details page.
 * @returns the conversation-View component.
 */
export declare function createGitView(pluginDetails: PluginDetailsBridge): (props: {
    readonly sessionId?: unknown;
    readonly t: Translate;
}) => ReactElement;
/**
 * Bind the details-page navigation bridge to the right-sidebar view.
 *
 * The right sidebar has no Conversation shell around it, so the root omits the
 * composer-overlay opt-in and the stylesheet's rightbar rules replace the tab
 * page's full-bleed assumptions.
 *
 * @param pluginDetails - late-bound navigation to this plugin's details page.
 * @returns the right-sidebar tab component.
 */
export declare function createGitRightbar(pluginDetails: PluginDetailsBridge): (props: {
    readonly sessionId?: unknown;
    readonly t: Translate;
}) => ReactElement;
/**
 * The plugin-details settings form: the model and prompt that write a
 * Workspace's commit messages.
 *
 * The two settings are asked together because they describe one call: Generate
 * sends the changes to this model, told to answer in this prompt's terms, and a
 * Workspace that wants a different voice usually wants it from a different model
 * too. Save writes both; the page reads both on every Generate, so nothing has
 * to be refreshed or reloaded for the next generated message to use them.
 *
 * The model list is the deployment's catalog, read when the form loads rather
 * than at mount: models appear, disappear, and become available as providers are
 * configured, and a list cached before a sign-in would offer routes the Host
 * cannot call. It is drawn as the plugin's own picker rather than a native
 * `select`, because a route is three answers and a `select` can only hold one: a
 * row per model, a search field over the whole list, provider groups that fold
 * away, and a per-row effort control do not exist in the platform's select.
 *
 * The platform has no `Popover` component to hand, but it does expose the parts
 * its own menus are built from, and the panel uses them: CSS anchor positioning
 * keeps it against the field while the page scrolls or resizes, the platform's
 * outside-pointer rule closes it on a click elsewhere (restated below, because
 * the effort menu's portaled rows are the panel's own business), and
 * `useModalLayer` puts it on the page's layer stack — so Escape closes the list
 * first, Tab stays inside the open list, and focus
 * returns to the field when the list closes. The panel is portaled to
 * `document.body` because the dialog's body is a scrollport that would clip it.
 *
 * The panel is a sheet of its own height rather than a box that hugs its rows:
 * the search sits above a scrolling list, and narrowing the catalog to two
 * matches leaves the surface the same size as before instead of flickering
 * shorter under the pointer. The provider rows fold their models away and carry
 * that mark at the far right of the row, opposite the name; the row itself stays
 * at the top of the list while its own models scroll under it, so a model is
 * never read without the provider it belongs to.
 *
 * A row names a model, and its right-hand control names the reasoning effort the
 * route pins — `Default` when it pins none, so the adapter's own level applies.
 * That control opens the platform's `Menu` on the adapter's levels, read when the
 * control is first opened, one model at a time: it is adapter-owned metadata, and
 * resolving every model as the dialog opens would charge the reader for lists
 * they never look at. The ids are shown as the adapter spells them (`high`,
 * `medium`, …) because that is exactly what a saved route stores.
 *
 * The field speaks the effective route: the saved one, or — while the plugin
 * has saved none — DSH's current default model, the one the user last chose in a
 * session. The list holds only routes that can be saved, so it has no row for
 * "the default" itself: choosing a model is what pins one, and until a reader does
 * that the Workspace goes on following DSH. A field that shows the default route
 * but no row claiming to be it is the honest shape of that state.
 *
 * The prompt field opens on the effective prompt: the Workspace's own text when
 * it has one, and the built-in text otherwise, so the default is readable before
 * it is changed. Whatever the field holds when Save is pressed is what the Host
 * stores and what every later Generate is told — the built-in text included,
 * which is the point of opening on it: the box is the answer, and a reader who
 * left it as it stood asked for those words. Only an empty box drops the override
 * and puts the Workspace back on the built-in prompt, so clearing it — not
 * retyping it — is how a later revision of the default reaches this Workspace.
 * "Restore default" fills the box back in with today's text.
 *
 * The form lives on this plugin's details page rather than in a Modal. Both
 * fields are written automatically: choosing a model saves at once, and a prompt
 * edit saves shortly after typing stops and on blur. The form therefore has no
 * Save control, and a failed write is stated in the form itself so the draft
 * stays where it is for a retry.
 *
 * @param t - the plugin's translate seat.
 * @returns the component registered in `plugins.bundle.config`.
 */
export declare function createGitSettings(t: Translate): () => ReactElement;
//# sourceMappingURL=git.d.ts.map