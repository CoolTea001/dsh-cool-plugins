/**
 * Where the terminal plugin exposes its entry points.
 *
 * Each location is an independent switch because a reader may want the
 * workspace panel without a conversation tab, or a conversation tab without a
 * right-sidebar shortcut. The defaults keep every existing entry visible.
 */

/** One toggle in the plugin details page. */
export type EntryLocation = 'leftSidebar' | 'conversationTab' | 'rightSidebar'

/** The chosen entry locations. */
export interface EntryPrefs {
  readonly leftSidebar: boolean
  readonly conversationTab: boolean
  readonly rightSidebar: boolean
}

/** The storage key owned by this preference. */
const STORAGE_KEY = 'dsh-cool-terminal.entries.v1'

/** Every location shown while nothing has been saved. */
export const DEFAULT_ENTRY_PREFS: EntryPrefs = {
  leftSidebar: true,
  conversationTab: true,
  rightSidebar: true,
}

let snapshot: EntryPrefs | undefined
const listeners = new Set<() => void>()

/** Read the stored switches, falling back per field for malformed data. */
function load(): EntryPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return DEFAULT_ENTRY_PREFS
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return {
      leftSidebar: typeof parsed.leftSidebar === 'boolean' ? parsed.leftSidebar : DEFAULT_ENTRY_PREFS.leftSidebar,
      conversationTab: typeof parsed.conversationTab === 'boolean'
        ? parsed.conversationTab
        : DEFAULT_ENTRY_PREFS.conversationTab,
      rightSidebar: typeof parsed.rightSidebar === 'boolean' ? parsed.rightSidebar : DEFAULT_ENTRY_PREFS.rightSidebar,
    }
  } catch {
    return DEFAULT_ENTRY_PREFS
  }
}

/**
 * Read the current switches, loading them once.
 * @returns the same object until a switch changes.
 */
export function getEntryPrefs(): EntryPrefs {
  if (snapshot === undefined) snapshot = load()
  return snapshot
}

/**
 * Change one switch and persist the whole set.
 * @param location - the switch to update.
 * @param enabled - whether the entry should be shown there.
 */
export function setEntryLocation(location: EntryLocation, enabled: boolean): void {
  const current = getEntryPrefs()
  if (current[location] === enabled) return
  snapshot = { ...current, [location]: enabled }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch {
    /* persistence is a convenience, never a precondition */
  }
  for (const listener of [...listeners]) listener()
}

/** Subscribe to switch changes. */
export function subscribeEntryPrefs(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
