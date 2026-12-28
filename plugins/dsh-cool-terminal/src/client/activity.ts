/**
 * Sidebar-facing command activity.
 *
 * The Host is the source of truth. This module only validates payloads,
 * normalizes command previews, and keeps a small localStorage cache so a page
 * refresh does not flash every card back to “never ran” before the snapshot
 * arrives.
 */

/** One console's command phase. */
export type TerminalActivityPhase = 'running' | 'idle' | 'never'

/** One console's phase plus the command that should be previewed. */
export interface TerminalActivity {
  readonly phase: TerminalActivityPhase
  readonly command?: string
}

/** The value used until the Host has answered for a console. */
export const NEVER_ACTIVITY: TerminalActivity = Object.freeze({ phase: 'never' })

/** At most this many console entries are kept in the local cache. */
const CACHE_LIMIT = 200

const CACHE_KEY = 'dsh-cool-terminal.activity.v1'

/** Validate an untrusted activity payload. */
export function parseActivity(value: unknown): TerminalActivity | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined
  const record = value as Record<string, unknown>
  if (record.phase !== 'running' && record.phase !== 'idle' && record.phase !== 'never') return undefined
  const command = typeof record.command === 'string' && record.command.trim() !== ''
    ? record.command
    : undefined
  if (record.phase === 'idle' && command === undefined) return undefined
  return command === undefined ? { phase: record.phase } : { phase: record.phase, command }
}

/** Read the cached map; malformed entries are simply ignored. */
export function loadActivityCache(): Record<string, TerminalActivity> {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(CACHE_KEY) ?? '{}')
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return {}
    const cached: Record<string, TerminalActivity> = {}
    for (const [consoleId, value] of Object.entries(raw as Record<string, unknown>)) {
      const activity = parseActivity(value)
      if (activity !== undefined) cached[consoleId] = activity
    }
    return cached
  } catch {
    return {}
  }
}

/** Persist the map, keeping the most recently inserted entries. */
export function saveActivityCache(activities: Readonly<Record<string, TerminalActivity>>): void {
  try {
    const entries = Object.entries(activities)
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries.slice(-CACHE_LIMIT))))
  } catch {
    /* the Host snapshot still works when storage is unavailable */
  }
}

/**
 * Collapse a command onto one readable line.
 *
 * Preview formatting is deliberately cosmetic: the untouched command stays in
 * the Host's record and in a title tooltip. Newlines become a visible return
 * marker rather than silently concatenating two commands into one word.
 */
export function previewCommand(command: string): string {
  return command
    .replace(/\r\n?/g, '\n')
    .replace(/\s+$/, '')
    .replace(/[ \t]*\n[ \t]*/g, ' ↵ ')
    .replace(/\s+/g, ' ')
    .trim()
}
