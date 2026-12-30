/**
 * Late-bound access to DSH's cross-plugin navigation service.
 *
 * `pluginNavigation` exists only while the current Peer may read the plugin
 * inventory. The bridge lets the terminal's More menu show its settings row
 * only while that service is present, without depending on the plugin-manager
 * package.
 */

/** The slice of the Client `pluginNavigation` service this package uses. */
export interface PluginNavigationLike {
  openBundle(packageName: string): void
}

/** Presence-aware navigation to this plugin's details page. */
export interface PluginDetailsBridge {
  attach(source: PluginNavigationLike): () => void
  subscribe(listener: () => void): () => void
  isAvailable(): boolean
  open(): void
}

/**
 * Create the bridge for one package's details page.
 * @param packageName - npm package name of this plugin.
 * @returns a bridge safe to read before any service has attached.
 */
export function createPluginDetailsBridge(packageName: string): PluginDetailsBridge {
  let source: PluginNavigationLike | undefined
  const listeners = new Set<() => void>()

  const notify = (): void => {
    for (const listener of [...listeners]) listener()
  }

  return {
    attach(next: PluginNavigationLike): () => void {
      source = next
      notify()
      return () => {
        if (source !== next) return
        source = undefined
        notify()
      }
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    isAvailable(): boolean {
      return source !== undefined
    },
    open(): void {
      source?.openBundle(packageName)
    },
  }
}
