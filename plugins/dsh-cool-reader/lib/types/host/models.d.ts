/**
 * The Host half's model catalog, as the reading companion reads it.
 *
 * Three questions live here because the settings dialog asks all three: which
 * route this plugin is pinned to, which route DSH's current default is, and which
 * routes the picker may offer. The answers are read from DSH's own services on
 * every request rather than copied into this plugin's settings file, so a model
 * added, removed, or made current by the rest of the app shows up the next time
 * the dialog opens and the next time a chapter is analysed.
 *
 * `agentDefaultModel` is the deployment's current default selection. DSH's
 * Session model picker saves through that service whenever the user switches
 * models, which is why it is also the model the user last chose in a session.
 *
 * Nothing here writes that selection. A book's companion is not the
 * conversation's model, and a plugin that moved the app's default because a
 * reader chose one for a chapter would be changing a setting in a place the
 * reader did not change it.
 */
import type { FocusEffortsPayload, FocusModel, FocusModelGroup } from '../shared/contract.js';
/**
 * Read DSH's current default model selection.
 *
 * The service is optional because a composition can be built without it, and its
 * answer is untrusted because it is a Config-backed read: a selection naming no
 * provider or no model is the same answer as no service at all, which is what the
 * dialog words as "no default model".
 *
 * @param ctx - the Host plugin context.
 * @returns the route to call, or null when there is none.
 */
export declare function defaultSelection(ctx: any): FocusModel | null;
/**
 * Read every registered provider's model catalog for the picker.
 *
 * One provider at a time, because the catalog is adapter-owned: a provider whose
 * endpoint is unreachable, whose credential is missing, or whose adapter answers
 * with an unusable list is left out rather than taking every other provider's
 * rows with it. The dialog can still be used — the default and every provider
 * that did answer remain selectable — and an empty catalog is drawn as its own
 * empty state rather than as a failed request.
 *
 * @param ctx - the Host plugin context.
 * @returns provider groups in registration order, each in catalog order.
 */
export declare function readModelGroups(ctx: any): Promise<FocusModelGroup[]>;
/**
 * Read the reasoning levels one exact route offers.
 *
 * Effort metadata is adapter-owned and resolved per model, which is why the
 * picker asks when a row's control is opened rather than shipping every model's
 * list with the catalog. A failed read is reported instead of flattened into an
 * empty list: a row that could not be asked must not look like a model offering
 * nothing to choose.
 *
 * @param ctx - the Host plugin context.
 * @param provider - the registered provider route.
 * @param model - the provider-owned model id.
 */
export declare function readModelEfforts(ctx: any, provider: string, model: string): Promise<FocusEffortsPayload>;
/** Whether a value is a route this plugin would have stored. */
export declare function isFocusModel(value: unknown): value is FocusModel;
//# sourceMappingURL=models.d.ts.map