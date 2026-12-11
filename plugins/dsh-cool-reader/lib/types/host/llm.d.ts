/**
 * The one model call the AI reading companion makes.
 *
 * Both features behind the companion — marking the passages worth a slower read,
 * and translating a chapter — are one prompt and one answer, so the transport
 * lives here rather than once per feature: the streaming drain, the timeout, the
 * failure wording and the route resolution would otherwise be two copies that
 * have to be kept in step.
 *
 * The call goes through `ctx.llm` directly rather than through a Session, so a
 * chapter costs one request and leaves no conversation behind.
 */
import type { FocusModel } from '../shared/contract.js';
/** One call's shape: what to ask, and how long it may take. */
export interface CompletionRequest {
    system: string;
    user: string;
    maxTokens: number;
    timeoutMs: number;
    temperature?: number;
}
/** One model call's answer, plus the route that produced it. */
export interface Completion {
    text: string;
    /** `provider/model`, recorded in the stored record. */
    model: string;
}
/**
 * Run one model call and return its complete text.
 *
 * The stream is drained into one string; a terminal `error` or `aborted` chunk
 * becomes a thrown error, and a stream that ends without a terminal chunk is a
 * failure rather than a silent empty answer — a truncated answer that looked
 * like a complete one is the failure this drain exists to catch.
 *
 * @param ctx - the Host plugin context.
 * @param pinned - the route the settings dialog stored, or null to follow DSH.
 * @param feature - the record prefix for the call's opaque session id.
 * @param request - the prompt, its ceiling and its deadline.
 * @throws when no model is configured, the call fails, or it times out.
 */
export declare function complete(ctx: any, pinned: FocusModel | null, feature: string, request: CompletionRequest): Promise<Completion>;
//# sourceMappingURL=llm.d.ts.map