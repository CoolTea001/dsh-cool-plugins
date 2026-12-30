/**
 * Coordination between the primary terminal page and its right-sidebar mirror.
 *
 * Both surfaces connect to the same Host PTY by console id. The PTY has one
 * geometry, while each surface has its own container, so the primary surface
 * chooses the geometry and the right-sidebar surface renders at that geometry
 * instead of fighting it with a second resize.
 */

/** One terminal grid size. */
export interface TerminalSize {
  readonly cols: number
  readonly rows: number
}

/** Shared presence and geometry state for the two terminal surfaces. */
export interface TerminalViewSync {
  setPrimary(id: symbol, active: boolean): void
  isPrimaryActive(): boolean
  subscribePrimary(listener: () => void): () => void
  publishGeometry(id: string, size: TerminalSize): void
  geometryOf(id: string): TerminalSize | undefined
  geometrySnapshot(): Readonly<Record<string, TerminalSize>>
  subscribeGeometry(listener: () => void): () => void
}

/**
 * Create the coordination store shared by the main and rightbar terminal views.
 * @returns the store used for the plugin lifetime.
 */
export function createTerminalViewSync(): TerminalViewSync {
  const primaryPages = new Set<symbol>()
  let primaryActive = false
  let geometry: Readonly<Record<string, TerminalSize>> = {}
  const primaryListeners = new Set<() => void>()
  const geometryListeners = new Set<() => void>()

  return {
    setPrimary(id: symbol, active: boolean): void {
      const before = primaryPages.size > 0
      if (active) primaryPages.add(id)
      else primaryPages.delete(id)
      const after = primaryPages.size > 0
      if (after === before) return
      primaryActive = after
      for (const listener of [...primaryListeners]) listener()
    },
    isPrimaryActive: () => primaryActive,
    subscribePrimary(listener: () => void): () => void {
      primaryListeners.add(listener)
      return () => {
        primaryListeners.delete(listener)
      }
    },
    publishGeometry(id: string, size: TerminalSize): void {
      const current = geometry[id]
      if (current !== undefined && current.cols === size.cols && current.rows === size.rows) return
      geometry = { ...geometry, [id]: size }
      for (const listener of [...geometryListeners]) listener()
    },
    geometryOf: (id: string) => geometry[id],
    geometrySnapshot: () => geometry,
    subscribeGeometry(listener: () => void): () => void {
      geometryListeners.add(listener)
      return () => {
        geometryListeners.delete(listener)
      }
    },
  }
}
