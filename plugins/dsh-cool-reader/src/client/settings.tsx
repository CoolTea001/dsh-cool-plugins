/**
 * The shelf's settings dialog.
 *
 * It holds the things a reader can change about the shelf itself rather than
 * about a book: which model the companion calls, whether titles are drawn under
 * the covers, which language it translates into, and whether the library is
 * carried away as one archive and brought back. All four are the shell's own
 * `Modal` and controls, so the mask, the focus trap, Escape and the action row
 * are the product's; what this module owns is the sections and what each one
 * does with a refusal.
 *
 * The title switch writes through immediately. It is a display preference on
 * this machine, so there is nothing to lose by leaving the dialog with it, and
 * an OK button on a one-field form would only be a second click for the same
 * change. The backup pair is different: exporting downloads a file, so it says
 * so while it runs, and importing rewrites the shelf, so it is the one action
 * here that reports a result.
 */

import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import { IconCheck, IconDownload, IconUpload } from '@dsh-cool/icons'
import { Button, Input, Modal, ModelPicker, Switch } from '@dsh-cool/ui'

import {
  fetchBackup,
  fetchModelEfforts,
  fetchModelSettings,
  restoreBackup,
  saveModelSettings,
} from './api.js'
import type { MessageKey, Translate } from './locales.js'
import { BACKUP_EXTENSION, MAX_TRANSLATION_LANGUAGE_CHARS, type FocusModel, type RestorePayload } from '../shared/contract.js'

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

/**
 * The picker's sentences, read from this plugin's dictionary.
 *
 * `@dsh-cool/ui` has no locale seat of its own, so the component is handed its
 * copy rather than shipping a second language setting beside the page's.
 */
function pickerLabels(t: Translate): {
  label: string
  unknown: string
  search: string
  searchEmpty: string
  empty: string
  unavailable: string
  effort: string
  effortLoading: string
  effortFailed: string
} {
  return {
    label: t('shelf.model'),
    unknown: t('shelf.model.unknown'),
    search: t('shelf.model.search'),
    searchEmpty: t('shelf.model.searchEmpty'),
    empty: t('shelf.model.empty'),
    unavailable: t('shelf.model.unavailable'),
    effort: t('shelf.model.effort'),
    effortLoading: t('shelf.model.effortLoading'),
    effortFailed: t('shelf.model.effortFailed'),
  }
}

/** The props the shelf hands the dialog. */
export interface ShelfSettingsProps {
  t: Translate
  /** Whether shelf titles are currently hidden. */
  hideTitles: boolean
  /** Called with the state the switch asks for, and remembered by the page. */
  onHideTitles: (next: boolean) => void
  /** The language the companion translates into, or the empty string to follow DSH. */
  language: string
  /** Called with the language the field now names, trimmed and bounded. */
  onLanguage: (next: string) => void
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
  const { t, hideTitles, onHideTitles, language, onLanguage, onRestored, onClose } = props
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  /** The one line the backup section reports, and how it reads. */
  const [notice, setNotice] = useState<Notice | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  /**
   * The model the AI companion calls, as the dialog found it.
   *
   * `null` is a state rather than "not loaded": it is how the colophon follows
   * DSH's current default until a reader pins a route. `settings` being null is
   * the separate "not read yet" state, which is what keeps an empty picker from
   * claiming the deployment has no models before it has been asked.
   */
  const [settings, setSettings] = useState<{
    model: FocusModel | null
    defaultModel: FocusModel | null
    groups: readonly { provider: string; name: string; models: readonly { id: string; name: string }[] }[]
  } | null>(null)
  /** The one line the model section reports when a write fails. */
  const [modelError, setModelError] = useState<string | null>(null)
  const [savingModel, setSavingModel] = useState(false)

  // Read once per opening. A dialog that was closed mid-read leaves its answer
  // unclaimed rather than writing it into the next opening's state.
  useEffect(() => {
    let live = true
    void fetchModelSettings().then((answer) => {
      if (!live) return
      if (answer.ok !== true) {
        setModelError(t('shelf.model.failed').replace('{error}', answer.error))
        return
      }
      setSettings({ model: answer.model, defaultModel: answer.defaultModel, groups: answer.groups })
    })
    return () => {
      live = false
    }
  }, [t])

  /**
   * Write the chosen route, and keep the field on what the Host stored.
   *
   * The write is optimistic in neither direction: the field shows the new route
   * only after the Host has answered, so a refused save leaves the picker naming
   * the route that is actually in force.
   */
  const chooseModel = useCallback((next: FocusModel): void => {
    setSavingModel(true)
    setModelError(null)
    void saveModelSettings(next).then((answer) => {
      setSavingModel(false)
      if (answer.ok !== true) {
        setModelError(t('shelf.model.failed').replace('{error}', answer.error))
        return
      }
      setSettings((current) => (current === null ? current : { ...current, model: answer.model }))
    })
  }, [t])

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
          <span className="dsh-cr-settings-label">{t('shelf.model')}</span>
          {settings === null
            ? <p className="dsh-cr-settings-hint">{t('shelf.model.loading')}</p>
            : (
              <ModelPicker
                id="dsh-cr-settings-model"
                labels={pickerLabels(t)}
                groups={settings.groups}
                value={settings.model}
                defaultRoute={settings.defaultModel}
                disabled={savingModel}
                onChange={(route) => chooseModel(route)}
                onReadEfforts={async (route) => {
                  const answer = await fetchModelEfforts(route.provider, route.model)
                  if (answer.ok === false) return { ok: false, error: answer.error }
                  return answer
                }}
              />
            )}
          {modelError === null ? null : (
            <p className="dsh-cr-settings-notice" data-tone="bad" role="alert">{modelError}</p>
          )}
        </section>

        <section className="dsh-cr-settings-section">
          <div className="dsh-cr-settings-row">
            <div className="dsh-cr-settings-copy">
              <span className="dsh-cr-settings-label">{t('shelf.hideTitles')}</span>
              <span className="dsh-cr-settings-hint">{t('shelf.hideTitles.hint')}</span>
            </div>
            <div className="dsh-cr-settings-controls">
              <Switch
                checked={hideTitles}
                label={t('shelf.hideTitles')}
                onChange={onHideTitles}
              />
            </div>
          </div>
        </section>

        <section className="dsh-cr-settings-section">
          <div className="dsh-cr-settings-row dsh-cr-settings-row-wrap">
            <label className="dsh-cr-settings-copy" htmlFor="dsh-cr-settings-language">
              <span className="dsh-cr-settings-label">{t('shelf.language')}</span>
              <span className="dsh-cr-settings-hint">{t('shelf.language.hint')}</span>
            </label>
            {/* A free-text field rather than a list: the model is asked in prose,
                so a reader who wants a dialect, a script or a tag can say so. The
                value is written on every keystroke — it is a preference, not a
                form — and trimmed by the page, which is where the bound lives.
                It sits beside its copy rather than under it because the value is
                one or two words; a full-width field would invite a paragraph. */}
            <div className="dsh-cr-settings-controls">
              <Input
                id="dsh-cr-settings-language"
                className="dsh-cr-settings-field"
                value={language}
                placeholder={t('shelf.language.placeholder')}
                maxLength={MAX_TRANSLATION_LANGUAGE_CHARS}
                onChange={(event) => onLanguage(event.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="dsh-cr-settings-section">
          <div className="dsh-cr-settings-row dsh-cr-settings-row-wrap">
            <div className="dsh-cr-settings-copy">
              <span className="dsh-cr-settings-label">{t('shelf.backup')}</span>
              <span className="dsh-cr-settings-hint">{t('shelf.backup.hint')}</span>
            </div>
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
