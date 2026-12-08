/**
 * Host entry for dsh-cool-reader.
 *
 * The browser half owns the reading view; this half owns the bytes. A book is
 * parsed, normalized and stored here, and the page only ever receives chapters
 * this plugin already sanitized — which is why the reading view can render a
 * chapter's HTML directly instead of defending itself against it.
 *
 * Every read crosses a same-origin HTTP route served by the `webServer` carrier,
 * for the same reason the other cool plugins do: an out-of-tree bundle cannot
 * generate a `ctx.remote` namespace, and its Client half never sees the Host
 * Cordis context.
 *
 * The parser dependencies (`fflate`, `fast-xml-parser`, `marked`,
 * `sanitize-html`) live on this half only. The browser bundle carries none of
 * them.
 */

import { registerRoutes } from './routes.js'
import { flushProgress } from './library.js'

export const name = 'dsh-cool-reader'

/** The web carrier is a hard dependency: without it there is no route to serve. */
export const inject = ['webServer']

/** The route table, exported so a probe or test can address the routes by name. */
export { API_PATHS } from '../shared/contract.js'

export function apply(ctx: any): void {
  // Tied to the plugin's fiber, so stopping or reloading the plugin takes its
  // routes down with it instead of leaving them answering for a dead instance.
  ctx.effect(() => registerRoutes(ctx), 'dsh-cool-reader: routes')

  // A position the reader reached inside the debounce window is the one worth
  // keeping, so disposal writes it rather than dropping it.
  ctx.effect(() => () => void flushProgress(), 'dsh-cool-reader: progress flush')
}
