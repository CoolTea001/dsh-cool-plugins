/**
 * The shelf's settings dialog.
 *
 * It holds exactly the two things a reader can change about the shelf itself
 * rather than about a book: whether titles are drawn under the covers, and
 * whether the library is carried away as one archive and brought back. Both are
 * the shell's own `Modal` and controls, so the mask, the focus trap, Escape and
 * the action row are the product's; what this module owns is the two sections
 * and what each one does with a refusal.
 *
 * The title switch writes through immediately. It is a display preference on
 * this machine, so there is nothing to lose by leaving the dialog with it, and
 * an OK button on a one-field form would only be a second click for the same
 * change. The backup pair is different: exporting downloads a file, so it says
 * so while it runs, and importing rewrites the shelf, so it is the one action
 * here that reports a result.
 */

import { useRef, useState, type ReactElement } from 'react'
import { IconCheck, IconDownload, IconUpload } from '@dsh-cool/icons'
import { Button, Modal, Switch } from '@dsh-cool/ui'

import { fetchBackup, restoreBackup } from './api.js'
import type { Translate } from './locales.js'
import { BACKUP_EXTENSION, type RestorePayload } from '../shared/contract.js'

/**
 * One line of feedback under the backup pair, and how it reads.
 *
 * The tone is what the line is painted in: a finished job is the shell's success
 * state with a check beside it, a refusal is its error state and carries no
 * glyph because the red text already says so.
 */
interface Notice {
  text: string
  tone: 'success' | 'bad'
}

/** The props the shelf hands the dialog. */
export interface ShelfSettingsProps {
  t: Translate
  /** Whether shelf titles are currently hidden. */
  hideTitles: boolean
  /** Called with the state the switch asks for, and remembered by the page. */
  onHideTitles: (next: boolean) => void
  /**
   * Called after a restore answers, with what it did. The shelf re-reads only
   * when a book was written; see `library.tsx`.
   */
  onRestored: (payload: RestorePayload) => void
  onClose: () => void
}

/**
 * Hand one blob to the browser's own download machinery.
 *
 * @param blob - the archive.
 * @param fileName - the name the Host chose for it.
 */
function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  try {
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    anchor.rel = 'noopener'
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
  } finally {
    // Revoked on the next task: an immediate revoke can cancel a download the
    // browser has not started reading yet.
    setTimeout(() => { URL.revokeObjectURL(url) }, 0)
  }
}

/**
 * One line of feedback under the backup pair.
 *
 * A job that finished is one word and nothing else. The counts were reported
 * first — how many were written, how many were skipped — and they read as a
 * receipt for a chore rather than as "done": three books already on the shelf is
 * not something a reader who just pressed Import needs to be told, and "skipped"
 * in particular sounds like a refusal even when nothing went wrong. A backup of
 * this library is either taken or it is not.
 *
 * The counts survive where they are news: books the archive carried but this
 * version could not store are named, because the reader's library is not
 * complete and they are the only one who can act on it.
 *
 * @param t - the plugin's translate seat.
 * @param outcome - the Host's answer: the payload, or the one failure shape.
 */
function describeRestore(
  t: Translate,
  outcome: RestorePayload | { ok: false; error: string },
): Notice {
  if (outcome.ok !== true) return { text: t('shelf.restore.failed').replace('{error}', outcome.error), tone: 'bad' }
  const rejected = outcome.failed.length
  const done = t('shelf.restore.done')
  if (rejected === 0) return { text: done, tone: 'success' }
  return {
    text: `${done} · ${t('shelf.restore.rejected').replace('{count}', String(rejected))}`,
    tone: 'bad',
  }
}

/**
 * Render the shelf's settings dialog.
 *
 * @param props - the current preference, the two commands and the close seat.
 * @returns the modal, open for as long as it is mounted.
 */
export function ShelfSettings(props: ShelfSettingsProps): ReactElement {
  const { t, hideTitles, onHideTitles, onRestored, onClose } = props
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  /** The one line the backup section reports, and how it reads. */
  const [notice, setNotice] = useState<Notice | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const busy = exporting || importing

  const exportNow = async (): Promise<void> => {
    if (busy) return
    setExporting(true)
    setNotice(null)
    const answer = await fetchBackup()
    setExporting(false)
    if (answer.ok !== true) {
      setNotice({ text: t('shelf.backup.failed').replace('{error}', answer.error), tone: 'bad' })
      return
    }
    saveBlob(answer.blob, answer.fileName)
    setNotice({ text: t('shelf.backup.done'), tone: 'success' })
  }

  const importPicked = async (file: File | undefined): Promise<void> => {
    if (file === undefined || busy) return
    setImporting(true)
    setNotice(null)
    const answer = await restoreBackup(file)
    setImporting(false)
    setNotice(describeRestore(t, answer))
    if (answer.ok !== true) return
    // A restore that wrote nothing is still a complete answer — every book was
    // already on the shelf — so the page is re-read either way.
    onRestored(answer)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('shelf.settings.title')}
      description={t('shelf.settings.description')}
      closeLabel={t('shelf.settings.close')}
      className="dsh-cr-settings-dialog"
      footer={(
        <Button variant="outline" data-modal-autofocus onClick={onClose}>
          {t('shelf.settings.close')}
        </Button>
      )}
    >
      <div className="dsh-cr-settings">
        <section className="dsh-cr-settings-section">
          <div className="dsh-cr-settings-row">
            <div className="dsh-cr-settings-copy">
              <span className="dsh-cr-settings-label">{t('shelf.hideTitles')}</span>
              <span className="dsh-cr-settings-hint">{t('shelf.hideTitles.hint')}</span>
            </div>
            <Switch
              checked={hideTitles}
              label={t('shelf.hideTitles')}
              onChange={onHideTitles}
            />
          </div>
        </section>

        <section className="dsh-cr-settings-section">
          <span className="dsh-cr-settings-label">{t('shelf.backup')}</span>
          <span className="dsh-cr-settings-hint">{t('shelf.backup.hint')}</span>
          <div className="dsh-cr-settings-actions">
            {/* The glyphs follow what happens to the file, not the button's
                side of the dialog: an export sends the archive out, which is
                `IconUpload`, and an import brings one in, which is
                `IconDownload` — the same pairing the shelf's own Import button
                and `dsh-cool-theme`'s share actions use. */}
            <Button
              variant="outline"
              size="sm"
              icon={<IconUpload size={14} />}
              disabled={busy}
              onClick={() => { void exportNow() }}
            >
              {exporting ? t('shelf.backup.exporting') : t('shelf.backup.export')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<IconDownload size={14} />}
              disabled={busy}
              onClick={() => fileRef.current?.click()}
            >
              {importing ? t('shelf.backup.importing') : t('shelf.backup.import')}
            </Button>
          </div>
          {notice === null ? null : (
            <p
              className="dsh-cr-settings-notice"
              data-tone={notice.tone}
              role={notice.tone === 'bad' ? 'alert' : 'status'}
            >
              {notice.tone === 'success'
                ? <span className="dsh-cr-settings-notice-glyph"><IconCheck size={13} /></span>
                : null}
              <span>{notice.text}</span>
            </p>
          )}
        </section>

        <input
          ref={fileRef}
          type="file"
          accept={`${BACKUP_EXTENSION},application/zip`}
          hidden
          onChange={(event) => {
            void importPicked(event.target.files?.[0])
            // Clearing the value lets the same file be picked again after a
            // refusal the reader has since fixed.
            event.target.value = ''
          }}
        />
      </div>
    </Modal>
  )
}
