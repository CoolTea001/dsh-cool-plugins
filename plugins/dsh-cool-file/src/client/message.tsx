/**
 * One floating message over the pane.
 *
 * These are statements about the view rather than about the document: the page
 * is only the head of the file, the link the reader just followed points at
 * nothing, a write was refused. None of them is a row of the file, so none of
 * them may push the file down — a strip in the flow would move the first line
 * and the scroll position every time one appeared, and would read as a heading
 * the document does not have. Floating them over the top of the body keeps the
 * rows where they were and puts the sentence where the eye already is.
 *
 * Each one can be closed. A reader who has read the sentence is done with it,
 * and the condition behind it is not one they can act on by staring at it. The
 * caller decides what a dismissal means by giving each message an identity: the
 * page notice belongs to a file, while a failed write belongs to one attempt, so
 * the same failure after a second ⌘S says its piece again.
 */

import type { ReactElement } from 'react'
import { IconAlertCircle, IconX } from '@dsh-cool/icons'

/** A button a message offers next to its text, such as "Reload". */
export interface MessageAction {
  /** The button's text. */
  readonly label: string
  /** What the button does when pressed. */
  readonly onClick: () => void
}

/** What {@link Message} takes. */
export interface MessageProps {
  /** The sentence to draw. */
  readonly text: string
  /**
   * Which voice the sentence speaks in.
   *
   * `error` adds the alert glyph and the error colour; `info` is the quiet
   * default, for a fact the reader only has to know.
   *
   * @default 'info'
   */
  readonly tone?: 'info' | 'error'
  /** A button beside the text, when the message offers a next step. */
  readonly action?: MessageAction | undefined
  /** The accessible name of the close button. */
  readonly dismissLabel: string
  /** Called when the reader closes the message. */
  readonly onDismiss: () => void
}

/**
 * Draw one floating message.
 *
 * @param props - the sentence, its tone, its optional action, and its dismissal.
 * @returns the message element.
 */
export function Message({ text, tone = 'info', action, dismissLabel, onDismiss }: MessageProps): ReactElement {
  const error = tone === 'error'
  return (
    <div
      className={error ? 'dsh-cf-message dsh-cf-message-error' : 'dsh-cf-message'}
      // A failure interrupts, a fact does not: the alert is spoken as soon as it
      // exists, the quiet one when the reader next reaches the region.
      role={error ? 'alert' : 'status'}
    >
      {error ? <IconAlertCircle className="dsh-cf-message-icon" size={14} /> : null}
      <span className="dsh-cf-message-text">{text}</span>
      {action === undefined ? null : (
        <button type="button" className="dsh-cf-message-action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
      <button
        type="button"
        className="dsh-cf-message-close"
        aria-label={dismissLabel}
        title={dismissLabel}
        onClick={onDismiss}
      >
        <IconX size={12} />
      </button>
    </div>
  )
}
