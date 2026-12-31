/**
 * The archive-then-purge deletion flow shared by the Session menu and the
 * Settings list.
 *
 * DSH's hard delete has no restore path, but archive is a durable reversible
 * state. A delete therefore archives first, keeps the queued Session hidden for
 * an undo window, and only asks the Host to remove artifacts once the window
 * closes. Undo unarchives (and re-pins) the queued Sessions; a Session the user
 * restored during the window is left alone at purge time.
 *
 * The queue lives outside React because the menu unmounts on click and the
 * Settings panel can close while a timer is still running.
 */

import { useSyncExternalStore } from 'react'
import type { DeleteManyPayload, Failure } from '../shared/contract.js'
import type { ArchiveResult } from './archive.js'

/**
 * Full-opacity hold of the undo Toast; a new delete restarts it. Matches the
 * Workspace's own archive notice so the two feedbacks stay on screen equally long.
 */
export const UNDO_TOAST_HOLD_MS = 6000

/**
 * The shell Toast fades for 1000ms after its hold; the undo window closes once
 * the message has fully disappeared and the queued Sessions are purged.
 */
export const UNDO_WINDOW_MS = UNDO_TOAST_HOLD_MS + 1000

/** One Session's state at the moment its delete was requested. */
export interface DeleteFlowTarget {
  readonly id: string
  /** Whether the Session was already archived before this delete. */
  readonly archived: boolean
  /** Whether the Session was pinned before the archive dropped the pin. */
  readonly pinned: boolean
}

/** A failure the Toast reports after the undo window has closed. */
type NoticeInput =
  | {
    readonly kind: 'purge-failed'
    readonly count: number
    readonly failure?: Failure
    readonly error?: string
  }
  | {
    readonly kind: 'undo-failed'
    readonly count: number
    readonly error?: string
  }

export type DeleteFlowNotice = NoticeInput & { readonly id: number }

/** The flow's observable state. */
export interface DeleteFlowState {
  /** Sessions archived and waiting for the undo window to close. */
  readonly pending: readonly DeleteFlowTarget[]
  /** Sessions whose purge request is in flight. */
  readonly purging: readonly string[]
  /** Sessions whose deletion request (archive step) is in flight. */
  readonly working: readonly string[]
  /** Sessions removed during this client lifetime, kept hidden until the catalog catches up. */
  readonly removed: readonly string[]
  readonly notice: DeleteFlowNotice | null
}

/** The services and callbacks the flow borrows from the client entry. */
export interface DeleteFlowAdapters {
  readonly locate: (sessionId: string) => DeleteFlowTarget | undefined
  readonly archive: (sessionId: string) => Promise<ArchiveResult>
  readonly unarchive: (sessionId: string) => Promise<void>
  readonly pin: (sessionId: string) => Promise<void>
  readonly deleteMany: (sessionIds: readonly string[]) => Promise<DeleteManyPayload>
  readonly isArchived: (sessionId: string) => boolean
  readonly onPurged: (sessionId: string) => void
  readonly onRestored: () => void
  readonly onNeedsConfirm: (sessionId: string) => void
}

const EMPTY: DeleteFlowState = {
  pending: [],
  purging: [],
  working: [],
  removed: [],
  notice: null,
}

let adapters: DeleteFlowAdapters | null = null
let state: DeleteFlowState = EMPTY
let timer: ReturnType<typeof setTimeout> | null = null
let noticeSeq = 0
/** Invalidates archive requests that were in flight when the user pressed Undo. */
let epoch = 0
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of [...listeners]) listener()
}

function setState(patch: Partial<DeleteFlowState>): void {
  state = { ...state, ...patch }
  emit()
}

function isQueued(sessionId: string): boolean {
  return state.pending.some(item => item.id === sessionId) || state.purging.includes(sessionId)
}

function clearTimer(): void {
  if (timer === null) return
  clearTimeout(timer)
  timer = null
}

function armTimer(): void {
  clearTimer()
  timer = setTimeout(() => {
    timer = null
    void purgePending()
  }, UNDO_WINDOW_MS)
}

function showNotice(notice: NoticeInput): void {
  noticeSeq += 1
  setState({ notice: { ...notice, id: noticeSeq } })
}

/** One Session's restore attempt; a failure returns its diagnostic text. */
async function restoreTarget(io: DeleteFlowAdapters, target: DeleteFlowTarget): Promise<string | undefined> {
  try {
    if (!target.archived) await io.unarchive(target.id)
    if (target.pinned) await io.pin(target.id)
    return undefined
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}

/**
 * Subscribe the flow to the client's services.
 *
 * @param next - service adapters resolved from the client context.
 */
export function configureDeleteFlow(next: DeleteFlowAdapters): void {
  adapters = next
}

/** Drop the timer and state when the plugin is disposed. */
export function disposeDeleteFlow(): void {
  clearTimer()
  adapters = null
  state = EMPTY
  emit()
}

/** The current snapshot, for `useSyncExternalStore`. */
export function deleteFlowSnapshot(): DeleteFlowState {
  return state
}

/** Subscribe to flow changes. */
export function subscribeDeleteFlow(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** React binding for the flow's state. */
export function useDeleteFlow(): DeleteFlowState {
  return useSyncExternalStore(subscribeDeleteFlow, deleteFlowSnapshot, deleteFlowSnapshot)
}

/**
 * Mark a Session removed outside this flow (batch delete or the fallback
 * confirmation) so the Settings list hides it before the catalog refresh lands.
 *
 * @param sessionId - the Session whose artifacts were removed.
 */
export function noteSessionRemoved(sessionId: string): void {
  if (state.removed.includes(sessionId)) return
  setState({ removed: [...state.removed, sessionId] })
}

/**
 * Request an undoable delete: archive first, then queue the Session for the
 * deferred purge. A Session with running work falls back to the confirmation
 * dialog, where stopping that work is an explicit choice.
 *
 * @param sessionId - the Session to delete.
 */
export async function requestSessionDelete(sessionId: string): Promise<void> {
  const io = adapters
  if (io === null) return
  if (state.working.includes(sessionId) || isQueued(sessionId)) return

  const target = io.locate(sessionId) ?? { id: sessionId, archived: false, pinned: false }
  const startEpoch = epoch
  setState({ working: [...state.working, sessionId] })

  let result: ArchiveResult
  try {
    result = await io.archive(sessionId)
  } catch (error) {
    result = { ok: false, message: error instanceof Error ? error.message : String(error) }
  }
  setState({ working: state.working.filter(id => id !== sessionId) })

  if (result.ok !== true) {
    io.onNeedsConfirm(sessionId)
    return
  }
  if (epoch !== startEpoch) {
    // Undo was pressed while the archive request was in flight.
    const error = await restoreTarget(io, target)
    if (error !== undefined) {
      showNotice({ kind: 'undo-failed', count: 1, error })
      io.onRestored()
    }
    return
  }
  if (isQueued(sessionId)) return

  setState({ pending: [...state.pending, target] })
  armTimer()
}

/** Cancel the pending purge and restore every queued Session to its prior state. */
export async function undoPendingDeletes(): Promise<void> {
  const io = adapters
  if (io === null || state.pending.length === 0) return

  clearTimer()
  epoch += 1
  const items = state.pending
  setState({ pending: [] })

  let failed = 0
  let firstError: string | undefined
  for (const item of items) {
    const error = await restoreTarget(io, item)
    if (error === undefined) continue
    failed += 1
    firstError ??= error
  }

  io.onRestored()
  if (failed > 0) {
    showNotice({ kind: 'undo-failed', count: failed, ...(firstError === undefined ? {} : { error: firstError }) })
  }
}

/** Dismiss one failure notice if it is still the visible one. */
export function dismissDeleteNotice(id: number): void {
  if (state.notice?.id === id) setState({ notice: null })
}

/** Purge every queued Session still archived when the undo window closes. */
async function purgePending(): Promise<void> {
  const io = adapters
  if (io === null) return
  if (state.purging.length > 0) {
    if (state.pending.length > 0) armTimer()
    return
  }
  if (state.pending.length === 0) return

  // A Session the user restored during the window is no longer a delete target.
  const targets = state.pending.filter(item => io.isArchived(item.id))
  setState({ pending: [] })
  if (targets.length === 0) {
    io.onRestored()
    return
  }

  const ids = targets.map(target => target.id)
  setState({ purging: ids })

  let payload: DeleteManyPayload
  try {
    payload = await io.deleteMany(ids)
  } catch (error) {
    payload = { ok: false, error: error instanceof Error ? error.message : String(error) }
  }

  const results = payload.results ?? []
  const removed: string[] = []
  const failures: { readonly failure?: Failure; readonly error?: string }[] = []
  for (const id of ids) {
    const result = results.find(entry => entry.sessionId === id)
    if (result?.ok === true) {
      removed.push(id)
      io.onPurged(id)
      continue
    }
    const error = result?.error ?? payload.error
    failures.push({
      ...(result?.failure === undefined ? {} : { failure: result.failure }),
      ...(error === undefined ? {} : { error }),
    })
  }

  const merged = [...state.removed]
  for (const id of removed) {
    if (!merged.includes(id)) merged.push(id)
  }
  setState({ purging: [], removed: merged })
  io.onRestored()

  if (failures.length > 0) {
    const first = failures[0]
    showNotice({
      kind: 'purge-failed',
      count: failures.length,
      ...(first?.failure === undefined ? {} : { failure: first.failure }),
      ...(first?.error === undefined ? {} : { error: first.error }),
    })
  }
}
