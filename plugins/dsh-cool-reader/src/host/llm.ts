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

import type { FocusModel } from '../shared/contract.js'
import { defaultSelection } from './models.js'

/** The slice of the Host LLM service this module uses. */
interface LlmService {
  stream(options: {
    provider: string
    model: string
    system?: string
    messages: Array<{ role: 'user'; content: Array<{ type: 'text'; text: string }> }>
    temperature?: number
    reasoningEffort?: string
    maxTokens?: number
    signal?: AbortSignal
    sessionId?: string
  }): AsyncIterable<StreamChunkLike>
}

/** The chunk fields this module reads. */
interface StreamChunkLike {
  type: string
  text?: string
  reason?: {
    kind: string
    failure?: { message?: string; code?: string }
  }
}

/** One call's shape: what to ask, and how long it may take. */
export interface CompletionRequest {
  system: string
  user: string
  maxTokens: number
  timeoutMs: number
  temperature?: number
}

/** One model call's answer, plus the route that produced it. */
export interface Completion {
  text: string
  /** `provider/model`, recorded in the stored record. */
  model: string
}

/**
 * The route to call: the one the reader pinned, or DSH's own default.
 *
 * @param ctx - the Host plugin context.
 * @param pinned - the settings dialog's stored route, or null to follow DSH.
 * @throws when neither exists: the companion can be turned on without a model
 *   configured, and the page words this failure rather than staying silent.
 */
function resolveModel(ctx: any, pinned: FocusModel | null): FocusModel {
  if (pinned !== null) return pinned
  const fallback = defaultSelection(ctx)
  if (fallback === null) throw new Error('no default model is configured')
  return fallback
}

/** One opaque id per call, used only as the provider's routing header. */
function sessionId(feature: string): string {
  return `cool-reader-${feature}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

/** Render one failed stream chunk as an error message. */
function failureMessage(chunk: StreamChunkLike): string {
  const failure = chunk.reason?.failure
  const code = failure?.code === undefined ? '' : ` (${failure.code})`
  return `${chunk.reason?.kind === 'aborted' ? 'the model call was cancelled' : 'the model call failed'}${code}: ${failure?.message ?? 'unknown error'}`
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
export async function complete(
  ctx: any,
  pinned: FocusModel | null,
  feature: string,
  request: CompletionRequest,
): Promise<Completion> {
  const llm = ctx.get('llm') as LlmService | undefined
  if (llm === undefined) throw new Error('the LLM service is not available')
  const { provider, model, reasoningEffort } = resolveModel(ctx, pinned)

  const controller = new AbortController()
  const timer = setTimeout(() => { controller.abort() }, request.timeoutMs)
  let text = ''
  let finished = false
  try {
    for await (const chunk of llm.stream({
      provider,
      model,
      ...(reasoningEffort === undefined ? {} : { reasoningEffort }),
      system: request.system,
      messages: [{ role: 'user', content: [{ type: 'text', text: request.user }] }],
      temperature: request.temperature ?? 0.2,
      maxTokens: request.maxTokens,
      signal: controller.signal,
      sessionId: sessionId(feature),
    })) {
      if (chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
      if (chunk.type !== 'finish') continue
      finished = true
      if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') throw new Error(failureMessage(chunk))
      if (chunk.reason?.kind !== 'stop') throw new Error(`the model finished with ${chunk.reason?.kind ?? 'an unknown reason'}`)
    }
  } finally {
    clearTimeout(timer)
  }
  if (!finished) throw new Error('the model stream ended before its final chunk')
  return { text: text.trim(), model: `${provider}/${model}` }
}
