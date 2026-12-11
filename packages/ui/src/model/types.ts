/**
 * The shapes the model picker draws with.
 *
 * Declared here rather than imported from a plugin so the component stays a
 * component: a picker that read its own types out of one caller's contract would
 * be that caller's picker wearing a shared name. Each plugin's wire contract is
 * its own; these are the four shapes any of them has to produce to use this.
 */

/**
 * One selectable model route.
 *
 * `provider` is the registered adapter and `model` its own id; the pair is what
 * `ctx.llm.stream` takes. `reasoningEffort` is the level this route pins, or
 * absent for the adapter's own default.
 */
export interface ModelRoute {
  /** Registered provider id. */
  readonly provider: string
  /** Provider-owned model id. */
  readonly model: string
  /** Adapter-owned reasoning level, when the route pins one. */
  readonly reasoningEffort?: string
}

/** One model inside a provider group. */
export interface ModelOption {
  /** Provider-owned model id, as `llm.stream` takes it. */
  readonly id: string
  /** Human-readable name for the picker. */
  readonly name: string
}

/** One provider's models, in the adapter's own catalog order. */
export interface ModelGroup {
  /** Registered provider id. */
  readonly provider: string
  /** Human-readable provider name. */
  readonly name: string
  /** The provider's models. */
  readonly models: readonly ModelOption[]
}

/** The reasoning levels one route offers, or the failure to report. */
export interface ModelEfforts {
  /** Whether the read succeeded. */
  readonly ok: boolean
  /** Raw diagnostic text: a transport or adapter message. */
  readonly error?: string
  /** The adapter's level ids, in its own order. */
  readonly efforts?: readonly string[]
}

/**
 * The key one route is stored under, so two providers cannot collide.
 *
 * The two identifiers are joined by NUL because neither a provider id nor a model
 * id can carry one, so the key splits back into exactly the two values the host
 * stored. The effort is deliberately not part of it: a row names a model, and the
 * level is chosen inside that row — two rows for the same model would make the
 * search and the folded groups say the model exists twice.
 *
 * @param route - the route to key.
 * @returns the picker value.
 */
export function routeKey(route: Pick<ModelRoute, 'provider' | 'model'>): string {
  return `${route.provider}\u0000${route.model}`
}
