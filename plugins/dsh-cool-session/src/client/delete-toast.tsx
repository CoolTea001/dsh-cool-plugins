/**
 * The shell Toast presentation of the archive-then-purge deletion flow: the
 * undo message while a purge is pending, and the failure notice when an undo
 * or purge request fails.
 *
 * It lives in `shell.overlay` so the Toast and its timer survive the Settings
 * panel closing and the Session menu unmounting. Each new delete remounts the
 * Toast through its key, which restarts the hold the purge timer mirrors.
 */

import { useEffect, type ReactElement, type ReactNode } from 'react'
import { Toast } from '@dsh-cool/ui'
import {
  dismissDeleteNotice,
  undoPendingDeletes,
  useDeleteFlow,
  UNDO_TOAST_HOLD_MS,
} from './delete-flow.js'
import { countKey, type Translate } from './locales.js'
import { reasonOf } from './reason.js'

/** The locale seat the Toast words its messages through. */
export interface SessionDeleteToastProps {
  readonly t: Translate
}

/**
 * The shell Toast renders its `text` as React children even though the prop is
 * typed as a string. The inline undo button and its trailing words need that
 * slot because `actions` only appends a button at the end of the sentence.
 */
function toastText(node: ReactNode): string {
  return node as unknown as string
}

/**
 * Render the undo Toast or the failure notice, whichever is current.
 *
 * @param props - the locale seat.
 * @returns the Toast, or null while there is nothing to report.
 */
export function SessionDeleteToast({ t }: SessionDeleteToastProps): ReactElement | null {
  const flow = useDeleteFlow()
  const notice = flow.notice

  useEffect(() => {
    if (notice === null) return
    const timer = setTimeout(() => { dismissDeleteNotice(notice.id) }, 8000)
    return () => { clearTimeout(timer) }
  }, [notice])

  if (flow.pending.length > 0) {
    const count = flow.pending.length
    return (
      <Toast
        key={flow.pending.map(item => item.id).join('|')}
        text={toastText(
          <>
            {t(countKey('delete.deleted', count), { count })}
            <button
              type="button"
              className="dsh-cs-toast-action"
              onClick={() => { void undoPendingDeletes() }}
            >
              {t('delete.undo')}
            </button>
            {t('delete.undoSuffix')}
          </>,
        )}
        tone="success"
        holdMs={UNDO_TOAST_HOLD_MS}
        onDone={() => {}}
      />
    )
  }
  if (notice === null) return null

  return (
    <Toast
      key={`notice-${notice.id}`}
      text={notice.kind === 'purge-failed'
        ? t(countKey('delete.purgeFailed', notice.count), {
            count: notice.count,
            detail: reasonOf(t, { failure: notice.failure, error: notice.error }, 'error.delete-failed'),
          })
        : t(countKey('delete.restoreFailed', notice.count), {
            count: notice.count,
            detail: notice.error ?? t('sessions.actionFailed'),
          })}
      holdMs={6000}
      onDone={() => { dismissDeleteNotice(notice.id) }}
    />
  )
}
