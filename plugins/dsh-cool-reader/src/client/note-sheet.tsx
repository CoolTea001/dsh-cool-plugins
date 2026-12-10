/**
 * The small sheet that holds the passage a mark was made on, what the reader
 * wrote about it, and the three things that can be done to it.
 *
 * Clicking a marked passage opens it. The sheet reads top to bottom in the order
 * a reader would: the quotation, then the label with the one action that changes
 * the note, then the thought itself — either as text or as the field being
 * edited — and finally the two ways out, deleting the mark or closing the card.
 *
 * Saving the field writes the words and keeps the mark; deleting the mark
 * removes the record and the words with it. Those are the only two writes, and
 * both belong to the reading view, which owns the notes this card is drawn from.
 *
 * It is deliberately not the shell's `Modal`. That dialog portals to the body,
 * centres over the whole window and traps focus — all of which is right for
 * "edit this book" and wrong here, where the sheet has to sit beside the passage
 * being annotated so the reader can still see the words they are writing about.
 * It does keep the two behaviours a dialog owes a keyboard user: Escape closes
 * it, and closing returns focus to whatever opened it.
 */

import { useEffect, useRef, useState, type ReactElement } from 'react'

import { Button } from '@dsh-cool/ui'

import { MAX_NOTE_CHARS, type NoteView } from '../shared/contract.js'
import type { Translate } from './locales.js'

/** Props the reading view hands the sheet. */
export interface NoteSheetProps {
  t: Translate
  /** The note being shown, with the mark it carries and the words written about it. */
  note: NoteView
  /** The reading view's box, which the sheet is positioned inside. */
  container: HTMLElement | null
  /** Where the passage sits, so the sheet opens beside it. */
  anchorRect: DOMRect
  onClose: () => void
  /** Save a body for the note being shown, or for the one being composed. */
  onSave: (text: string) => Promise<string | null>
  /** Drop the mark and whatever was written about it. */
  onRemove: () => Promise<string | null>
}

/** How far the sheet keeps from the reading view's edges, in CSS pixels. */
const SHEET_MARGIN = 16

/** The widest the sheet gets, in CSS pixels; it shrinks to the pane below this. */
const SHEET_WIDTH = 340

/** Gap left between the sheet and the passage it belongs to. */
const SHEET_GAP = 12

/**
 * Render the note sheet.
 *
 * @param props - the note, the passage, and the two writes.
 */
export function NoteSheet({ t, note, container, anchorRect, onClose, onSave, onRemove }: NoteSheetProps): ReactElement {
  /** Whether the field is open, which is the state the header's action switches. */
  const [writing, setWriting] = useState(false)
  const [text, setText] = useState(note.text)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const sheetRef = useRef<HTMLDivElement | null>(null)
  const fieldRef = useRef<HTMLTextAreaElement | null>(null)

  // The card does not move while it is open, and the prose behind it must not
  // either: the passage is what the thought is written about, so scrolling it
  // out from under the card would leave a quotation about words that are no
  // longer there. The scrim is what carries that — it takes the wheel, the
  // touch drag and the page's own scroll keys for as long as the card is up —
  // and it also says the reader is in a modal, not in the prose.
  //
  // Following the passage instead was tried and removed. It costs a scroll
  // listener, a frame budget for every wheel tick, and a card that slides under
  // the reader's hand while they are typing into it; and a passage scrolled out
  // of the pane still has no side to sit on, so the card would have had to be
  // clamped to the pane's edge anyway — which is where it already is.

  useEffect(() => {
    // Focus follows what the card is for: the field when there is something to
    // type, otherwise the card itself, so Escape and Tab behave as they would
    // from any focused dialog.
    if (writing) fieldRef.current?.focus()
    else sheetRef.current?.focus()
  }, [writing])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // The prose behind the card is what the quotation is about, so it must not
  // move while the card is open. The scrim stops a wheel or a touch drag from
  // reaching the pane, but a scrollbar, a trackpad gesture over the card and
  // the page's own scroll keys all reach it another way, so the port the prose
  // lives in is told not to scroll for as long as this card exists.
  //
  // `overflow` is restored by longhand rather than by writing the shorthand
  // back: the pane is `@dsh-cool/ui`'s component and may carry its own inline
  // `overflow-y`, which clearing the shorthand would delete — leaving the reader
  // unable to scroll the chapter at all after one visit to a note.
  useEffect(() => {
    const scroller = container?.querySelector<HTMLElement>('.dsh-cr-reading') ?? null
    if (scroller === null) return
    const previousX = scroller.style.overflowX
    const previousY = scroller.style.overflowY
    scroller.style.overflowX = 'hidden'
    scroller.style.overflowY = 'hidden'
    return () => {
      scroller.style.overflowX = previousX
      scroller.style.overflowY = previousY
    }
  }, [container])

  const submit = async (): Promise<void> => {
    if (busy || text.trim() === '') return
    setBusy(true)
    setProblem(null)
    const failure = await onSave(text)
    setBusy(false)
    if (failure !== null) {
      setProblem(failure)
      return
    }
    setWriting(false)
  }

  const drop = async (): Promise<void> => {
    if (busy) return
    setBusy(true)
    setProblem(null)
    const failure = await onRemove()
    setBusy(false)
    if (failure === null) return
    setProblem(failure)
  }

  // The sheet is placed beside the passage rather than over it: a thought is
  // written with the words it reacts to in sight. It prefers the side opposite
  // the bar, and falls back to below the passage when the pane is too narrow to
  // put anything beside it.
  const box = container?.getBoundingClientRect() ?? null
  const style: React.CSSProperties = box === null
    ? { left: SHEET_MARGIN, top: SHEET_MARGIN }
    : place(box, anchorRect)

  const written = note.text !== ''

  return (
    <div
      ref={sheetRef}
      className="dsh-cr-note"
      role="dialog"
      aria-label={t('note.view.title')}
      tabIndex={-1}
      style={style}
    >
      <blockquote className="dsh-cr-note-quote">{note.anchor.quote}</blockquote>

      <div className="dsh-cr-note-head">
        <span className="dsh-cr-note-label-name">{t('note.field.thought')}</span>
        <span className="dsh-cr-note-spacer" />
        {writing ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="dsh-cr-note-text"
              data-tone="plain"
              onClick={() => {
                setText(note.text)
                setWriting(false)
              }}
              disabled={busy}
            >
              {t('note.cancel')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="dsh-cr-note-text"
              data-tone="brand"
              onClick={() => void submit()}
              disabled={busy || text.trim() === ''}
            >
              {busy ? t('note.saving') : t('note.save')}
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="dsh-cr-note-text"
            data-tone="brand"
            onClick={() => {
              setText(note.text)
              setWriting(true)
            }}
            disabled={busy}
          >
            {written ? t('note.editThought') : t('note.write')}
          </Button>
        )}
      </div>

      {writing ? (
        <textarea
          ref={fieldRef}
          className="dsh-cr-note-field"
          value={text}
          placeholder={t('note.compose.placeholder')}
          maxLength={MAX_NOTE_CHARS}
          spellCheck={false}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // The convention a comment box everywhere else follows: the modifier
            // key posts, and Enter alone is a line break.
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              void submit()
            }
          }}
        />
      ) : (
        // A mark says the passage mattered and nothing about why. Saying that the
        // space is empty — rather than leaving it blank — is what tells the reader
        // the difference between a marked passage and one they thought about.
        <p className={written ? 'dsh-cr-note-body' : 'dsh-cr-note-empty'}>
          {written ? note.text : t('note.field.nothing')}
        </p>
      )}

      {problem === null ? null : <p className="dsh-cr-note-problem">{problem}</p>}

      <div className="dsh-cr-note-actions">
        <Button
          variant="ghost"
          size="sm"
          className="dsh-cr-note-text"
          data-tone="danger"
          onClick={() => void drop()}
          disabled={busy}
        >
          {t('note.removeMark')}
        </Button>
        <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
          {t('note.close')}
        </Button>
      </div>
    </div>
  )
}

/**
 * Where to put the sheet, in the container's coordinates.
 *
 * The card is clamped to the pane rather than allowed to leave it: the passage
 * can sit near either edge, and a card positioned from it alone would hang off
 * the reading view — half of it over the shell's chrome and half outside the
 * window.
 *
 * @param box - the reading view's box.
 * @param rect - the passage's first line.
 */
function place(box: DOMRect, rect: DOMRect): React.CSSProperties {
  const width = Math.min(SHEET_WIDTH, Math.max(220, box.width - SHEET_MARGIN * 2))
  // Beside the passage when the pane is wide enough for a readable column of
  // prose and a sheet next to it; below it otherwise, where beside would mean
  // covering the text.
  if (box.width >= 720) {
    const beside = rect.left - box.left + rect.width + SHEET_GAP + width <= box.width - SHEET_MARGIN
      ? rect.left - box.left + rect.width + SHEET_GAP
      : Math.max(SHEET_MARGIN, rect.left - box.left - width - SHEET_GAP)
    const top = Math.max(SHEET_MARGIN, rect.top - box.top)
    return { left: beside, top: Math.min(top, box.height - SHEET_MARGIN - 120), width }
  }
  const below = rect.bottom - box.top + SHEET_GAP
  return {
    left: Math.max(SHEET_MARGIN, Math.min(rect.left - box.left, box.width - width - SHEET_MARGIN)),
    top: Math.min(below, Math.max(SHEET_MARGIN, box.height - 260)),
    width,
  }
}
