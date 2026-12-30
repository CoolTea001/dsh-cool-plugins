/**
 * Terminal state shared by every surface of the plugin.
 *
 * The Conversation tab, the global panel, and the right-sidebar tab are three
 * views of one account. Keeping the workspace consoles, selection, expansion,
 * filter, and saved commands in one external store is what makes a change in
 * one surface visible in the others without a reload.
 */

import { loadCommands, saveCommands, type CommandDef } from './commands.js'
import { readShowAll, writeShowAll } from './sidebar-prefs.js'
import {
  loadAccount,
  loadExpanded,
  loadSelection,
  saveAccount,
  saveExpanded,
  saveSelection,
  type TerminalAccount,
  type TerminalSelection,
} from './terminals.js'

/** One consistent snapshot of the plugin's shared UI state. */
export interface TerminalState {
  readonly account: TerminalAccount
  readonly selection: TerminalSelection | null
  readonly expanded: readonly string[]
  readonly showAll: boolean
  readonly commands: CommandDef[]
}

/** The stable store passed to every terminal surface. */
export interface TerminalStateStore {
  getSnapshot(): TerminalState
  subscribe(listener: () => void): () => void
  setAccount(next: TerminalAccount | ((current: TerminalAccount) => TerminalAccount)): void
  setSelection(
    next: TerminalSelection | null | ((current: TerminalSelection | null) => TerminalSelection | null),
  ): void
  setExpanded(next: readonly string[] | ((current: readonly string[]) => readonly string[])): void
  setShowAll(next: boolean | ((current: boolean) => boolean)): void
  setCommands(next: CommandDef[] | ((current: CommandDef[]) => CommandDef[])): void
}

/**
 * Create one store over the persisted terminal preferences.
 * @returns the store every surface shares for this plugin lifetime.
 */
export function createTerminalStateStore(): TerminalStateStore {
  let snapshot: TerminalState = {
    account: loadAccount(),
    selection: loadSelection(),
    expanded: loadExpanded(),
    showAll: readShowAll(),
    commands: loadCommands(),
  }
  const listeners = new Set<() => void>()

  const publish = (next: TerminalState): void => {
    snapshot = next
    for (const listener of [...listeners]) listener()
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    setAccount(next): void {
      const current = snapshot.account
      const value = typeof next === 'function' ? next(current) : next
      if (value === current) return
      saveAccount(value)
      publish({ ...snapshot, account: value })
    },
    setSelection(next): void {
      const current = snapshot.selection
      const value = typeof next === 'function' ? next(current) : next
      if (value === current) return
      saveSelection(value)
      publish({ ...snapshot, selection: value })
    },
    setExpanded(next): void {
      const current = snapshot.expanded
      const value = typeof next === 'function' ? next(current) : next
      if (value === current) return
      saveExpanded(value)
      publish({ ...snapshot, expanded: value })
    },
    setShowAll(next): void {
      const current = snapshot.showAll
      const value = typeof next === 'function' ? next(current) : next
      if (value === current) return
      writeShowAll(value)
      publish({ ...snapshot, showAll: value })
    },
    setCommands(next): void {
      const current = snapshot.commands
      const value = typeof next === 'function' ? next(current) : next
      if (value === current) return
      saveCommands(value)
      publish({ ...snapshot, commands: value })
    },
  }
}
