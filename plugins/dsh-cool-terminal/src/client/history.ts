/**
 * Per-console command history for Windows cmd.exe, whose own history lives
 * only in memory for one shell process. Entries persist in localStorage under
 * the console id so reopening a console restores the commands it ran.
 */

/** Commands kept per console; older entries fall off after this many. */
export const HISTORY_LIMIT = 500

const HISTORY_KEY = 'dsh-cool-terminal.history.v1:'

/** The console's history list plus the current Up/Down traversal position. */
export interface HistoryState {
  readonly entries: readonly string[]
  /** 0..entries.length; entries.length means editing the live draft. */
  readonly index: number
  /** What was typed before Up started traversing the history. */
  readonly draft: string
}

/** One Up/Down step: the new state and the line text it recalls. */
export interface HistoryMove {
  readonly state: HistoryState
  readonly text: string
}

/** True for the Windows shell whose history has to be kept by the client. */
export function usesClientHistory(windows: boolean, shell: string): boolean {
  return windows && /^cmd(?:\.exe)?$/i.test(shell)
}

/** A history positioned at the live draft, with nothing recalled yet. */
export function createHistory(entries: readonly string[] = []): HistoryState {
  return { entries: entries.slice(-HISTORY_LIMIT), index: Math.min(entries.length, HISTORY_LIMIT), draft: '' }
}

/**
 * Up recalls older commands. An edited recalled line becomes the draft that
 * Down restores, matching the line editors' history behaviour. Null when there
 * is nothing to recall, so the caller can let the shell handle the key.
 */
export function historyUp(state: HistoryState, currentText: string): HistoryMove | null {
  const { entries } = state
  if (entries.length === 0) return null
  let { index, draft } = state
  if (index < entries.length && entries[index] !== currentText) {
    draft = currentText
    index = entries.length
  }
  if (index === entries.length) {
    draft = currentText
    index = entries.length - 1
  } else if (index > 0) {
    index -= 1
  }
  return { state: { entries, index, draft }, text: entries[index] }
}

/**
 * Down moves towards the live draft and finally restores it. Null while
 * already on the draft, where the shell may handle Down itself.
 */
export function historyDown(state: HistoryState, currentText: string): HistoryMove | null {
  const { entries, index } = state
  if (index >= entries.length) return null
  const draft = entries[index] === currentText ? state.draft : currentText
  const next = index + 1
  const text = next === entries.length ? draft : entries[next]
  return { state: { entries, index: next, draft }, text }
}

/** Record a submitted command and leave any history traversal. */
export function rememberCommand(state: HistoryState, text: string): HistoryState {
  const command = text.trim()
  if (command === '') return resetHistory(state)
  const last = state.entries[state.entries.length - 1]
  const entries = last === command
    ? state.entries
    : [...state.entries, command].slice(-HISTORY_LIMIT)
  return { entries, index: entries.length, draft: '' }
}

/** Stop browsing old entries and point at an empty live draft. */
export function resetHistory(state: HistoryState): HistoryState {
  return { entries: state.entries, index: state.entries.length, draft: '' }
}

/** Read one console's persisted entries, tolerating absent or damaged storage. */
export function loadConsoleHistory(consoleId: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY + consoleId) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((entry): entry is string => typeof entry === 'string' && entry.trim() !== '')
      .slice(-HISTORY_LIMIT)
  } catch {
    return []
  }
}

/** Persist one console's entries; storage failures degrade to session memory. */
export function saveConsoleHistory(consoleId: string, entries: readonly string[]): void {
  try {
    localStorage.setItem(HISTORY_KEY + consoleId, JSON.stringify(entries.slice(-HISTORY_LIMIT)))
  } catch {
    /* quota or privacy-mode failures leave the in-memory state usable */
  }
}
