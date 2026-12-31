/**
 * The native Session menu's delete row and its fallback confirmation overlay.
 *
 * The row is contributed to `sidebar.workspaces.session.menu.item` by builds
 * that have no `contextMenus` service; the client entry registers a plain-data
 * action instead wherever that service exists, because the shipped Archive row
 * is a footer action and only a footer action can follow it. Menus unmount as
 * soon as they close, so either row only records a request; the frame-wide
 * `shell.overlay` entry owns the dialog's state and the Host call.
 *
 * An idle Session goes through the undoable archive-first flow in
 * `delete-flow.ts`. This confirmation is the fallback for a Session whose
 * archive was refused (running work, or an archive service unavailable): the
 * Host stops that work and removes the artifacts, and the dialog disables
 * itself while that happens.
 */

import { useEffect, useState, useSyncExternalStore, type ReactElement } from 'react'
import { Button, IconTrashOutlineRegular, MenuItemButton, Modal } from '@dsh-cool/ui'
import { deleteSession } from './api.js'
import { requestSessionDelete } from './delete-flow.js'
import { reasonOf } from './reason.js'
import type { Translate } from './locales.js'

/** One pending delete, raised by the menu row and consumed by the overlay. */
interface DeleteRequest {
  readonly sessionId: string
}

let pendingDelete: DeleteRequest | null = null
const deleteListeners = new Set<() => void>()

function emitDelete(): void {
  for (const listener of [...deleteListeners]) listener()
}

function subscribeDelete(listener: () => void): () => void {
  deleteListeners.add(listener)
  return () => {
    deleteListeners.delete(listener)
  }
}

function deleteSnapshot(): DeleteRequest | null {
  return pendingDelete
}

/**
 * Open the delete confirmation for one Session.
 *
 * @param sessionId - the Session the menu row belongs to.
 */
export function requestConfirmedDelete(sessionId: string): void {
  pendingDelete = { sessionId }
  emitDelete()
}

/** Dismiss the confirmation without deleting. */
export function clearConfirmedDelete(): void {
  if (pendingDelete === null) return
  pendingDelete = null
  emitDelete()
}

/** Whether the menu service has taken over the Delete row. */
let serviceOwnsRow = false

/**
 * Stop drawing the legacy Slot row.
 *
 * The client entry installs that row when `apply` runs before `contextMenus` is
 * mounted; the service then contributes Delete as a footer action so it can
 * follow Archive. This flag keeps the two paths from drawing the row twice.
 */
export function retireLegacyDeleteRow(): void {
  serviceOwnsRow = true
}

/** The menu row's owner share and the slot's menu-open hook. */
interface DeleteMenuItemProps {
  readonly sessionId: string
  readonly useMenuOpenState: () => readonly [boolean, (open: boolean) => void]
  readonly t: Translate
}

/**
 * The legacy delete row for builds without `contextMenus`, placed after Copy
 * Session ID and separated from the shipped group. Selecting it closes the menu
 * and starts the undoable delete flow.
 *
 * @param props - the row identity, menu hook, and locale seat.
 * @returns the menu row, or null once the menu service owns it.
 */
export function SessionDeleteMenuItem({
  sessionId,
  useMenuOpenState,
  t,
}: DeleteMenuItemProps): ReactElement | null {
  // The hook runs first unconditionally: the flag can flip between renders, and
  // React requires the same hook order on every one of them.
  const [, setMenuOpen] = useMenuOpenState()
  if (serviceOwnsRow) return null
  return (
    <MenuItemButton
      separatorBefore
      icon={<span className="dsh-cs-menu-delete-icon"><IconTrashOutlineRegular /></span>}
      onSelect={() => {
        setMenuOpen(false)
        void requestSessionDelete(sessionId)
      }}
    >
      <span className="dsh-cs-menu-delete-label">{t('action.delete')}</span>
    </MenuItemButton>
  )
}

/** The dialog's injected callback, supplied by the client entry. */
interface DeleteDialogProps {
  readonly t: Translate
  /** Called after a successful deletion so the shell can clear its main view. */
  readonly onDeleted?: (sessionId: string) => void
}

/**
 * The frame-wide confirmation entry, drawn with DSH's own `Modal` primitive so
 * its chrome, blurred mask, focus trap, and Escape handling match the rest of
 * the product instead of being re-implemented here.
 *
 * @param props - the locale seat and the post-delete callback.
 * @returns the dialog, or null while no delete is pending.
 */
export function SessionDeleteDialog({ t, onDeleted }: DeleteDialogProps): ReactElement | null {
  const request = useSyncExternalStore(subscribeDelete, deleteSnapshot, deleteSnapshot)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | undefined>(undefined)

  // A new request starts a new attempt: the refusal and pending state belong to
  // the Session that was named before.
  useEffect(() => {
    if (request === null) return
    setBusy(false)
    setError(undefined)
  }, [request])

  const close = (): void => {
    if (!busy) clearConfirmedDelete()
  }

  const confirm = async (): Promise<void> => {
    if (busy || request === null) return
    setBusy(true)
    setError(undefined)
    const payload = await deleteSession(request.sessionId)
    if (payload.ok !== true) {
      setError(reasonOf(t, payload, 'error.delete-failed'))
      setBusy(false)
      // A partial delete may already have removed descendants; refresh the
      // shell's Session lists so those rows do not linger behind the error.
      if ((payload.deletedSessions?.length ?? 0) > 0) onDeleted?.(request.sessionId)
      return
    }
    if (payload.warnings !== undefined && payload.warnings.length > 0) {
      console.warn('[dsh-cool-session] delete cleanup warnings:', payload.warnings)
    }
    clearConfirmedDelete()
    onDeleted?.(request.sessionId)
  }

  return (
    <Modal
      open={request !== null}
      onClose={close}
      title={t('delete.title')}
      description={t('delete.description')}
      closeLabel={t('action.close')}
      footer={(
        <>
          {/* Initial focus belongs on the safe action, which is why the cancel
              button carries the primitive's autofocus marker. */}
          <Button variant="outline" data-modal-autofocus disabled={busy} onClick={close}>
            {t('action.cancel')}
          </Button>
          <Button
            variant="outline"
            className="dsh-cs-delete-action"
            disabled={busy}
            onClick={() => { void confirm() }}
          >
            {busy ? t('delete.pending') : t('delete.confirm')}
          </Button>
        </>
      )}
    >
      {/* `undefined` keeps the primitive from drawing its empty body region;
          a refusal needs that region for the reason. */}
      {error === undefined ? undefined : <div className="dsh-cs-delete-error" role="alert">{error}</div>}
    </Modal>
  )
}
