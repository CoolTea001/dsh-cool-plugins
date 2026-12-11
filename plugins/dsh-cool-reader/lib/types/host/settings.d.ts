/**
 * The plugin's own settings, and the model catalog the picker draws.
 *
 * One document, `settings.json`, beside the books: the choices here are about
 * the plugin and not about any book, so they survive a shelf being emptied and
 * are carried by nothing that copies a book directory.
 *
 * What is stored is only the model route, and only when the reader pinned one.
 * An absent route means "follow DSH's current default", which is read live from
 * `agentDefaultModel` rather than copied here: the default changes whenever the
 * user switches models in a session, and a copy would freeze the companion on
 * yesterday's choice. The catalog is read live for the same reason.
 *
 * This module deliberately does not write DSH's own selection. A book's companion
 * is not the conversation's model, and a plugin that moved the app's default just
 * because a reader chose one for a chapter would be changing a setting in a place
 * the reader did not change it.
 */
import type { FocusEffortsPayload, FocusModel, ModelSettingsPayload, ModelSettingsSaved } from '../shared/contract.js';
/**
 * The pinned route, or null while this plugin follows DSH's default.
 *
 * @returns the stored route, when it is one this version would have written.
 */
export declare function readPinnedModel(): Promise<FocusModel | null>;
/**
 * Every answer the settings dialog needs, read together.
 *
 * The catalog is fetched per open rather than cached: models appear, disappear,
 * and become available as providers are configured, and a list read before a
 * sign-in would offer routes the Host cannot call.
 *
 * @param ctx - the Host plugin context.
 */
export declare function readModelSettings(ctx: any): Promise<ModelSettingsPayload>;
/**
 * Store the pinned route.
 *
 * @param model - the route to pin.
 */
export declare function writePinnedModel(model: FocusModel): Promise<ModelSettingsSaved>;
/**
 * The reasoning levels one route offers.
 *
 * Read on demand by the picker's per-row control, as the adapter resolves effort
 * metadata one model at a time.
 *
 * @param ctx - the Host plugin context.
 * @param provider - the registered provider id.
 * @param model - the provider-owned model id.
 */
export declare function readEfforts(ctx: any, provider: string, model: string): Promise<FocusEffortsPayload>;
//# sourceMappingURL=settings.d.ts.map