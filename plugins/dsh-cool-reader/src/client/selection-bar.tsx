/**
 * The bar that appears over a selected passage.
 *
 * It is drawn by the reading view rather than by the page's dock because it
 * belongs to the selection: it is raised where the reader's pointer finished,
 * it goes away when the selection does, and it never exists without one.
 *
 * The buttons are words, not glyphs. Three icons for "underline", "wavy" and
 * "highlighter" would each have to be learned, while the three phrases say what
 * they do — and this bar is the first thing a reader meets in the feature, so it
 * is the wrong place for a legend.
 *
 * Placement is computed against the reading view's own box rather than the
 * window's, because the view is a panel that other chrome sits around: a bar
 * positioned by viewport coordinates would drift by however much that chrome
 * occupies, which on macOS is the title-bar clearance.
 */

import { Fragment, useLayoutEffect, useRef, useState, type ReactElement } from 'react'

import type { NoteKind } from '../shared/contract.js'
import type { MessageKey, Translate } from './locales.js'

/** Gap between the selection's first line and the bar, in CSS pixels. */
const BAR_GAP = 10

/** Smallest distance the bar keeps from the reading view's edges. */
const BAR_MARGIN = 12

/** Props the reading view hands the bar. */
export interface SelectionBarProps {
  t: Translate
  /** The selection's first line, in viewport coordinates. */
  rect: DOMRect
  /** The reading view's own box, which the bar is positioned inside. */
  container: HTMLElement | null
  /** Mark the passage, without writing anything about it. */
  onMark: (kind: NoteKind) => void
  /** The reader dismissed the bar without choosing. */
  onDismiss: () => void
}

/** The three marks the bar offers, in the order it draws them. */
const MARKS: readonly { kind: NoteKind; label: MessageKey }[] = [
  { kind: 'underline', label: 'note.bar.underline' },
  { kind: 'wavy', label: 'note.bar.wavy' },
  { kind: 'highlight', label: 'note.bar.highlight' },
]

/**
 * Where to put the bar, in the container's coordinates.
 *
 * @param rect - the selection's first line.
 * @param box - the container's box.
 * @param width - the bar's measured width.
 * @param height - the bar's measured height.
 */
function place(
  rect: DOMRect,
  box: DOMRect,
  width: number,
  height: number,
): { top: number; left: number } {
  // Centred on the line, then kept inside the view: a selection near the right
  // edge would otherwise hang its last button off the page.
  const centred = rect.left - box.left + rect.width / 2 - width / 2
  const left = Math.min(Math.max(BAR_MARGIN, centred), Math.max(BAR_MARGIN, box.width - width - BAR_MARGIN))
  // Above the line by default. Below it only when there is no room above, which
  // is the case for a selection on the chapter's first line.
  const above = rect.top - box.top - height - BAR_GAP
  const top = above >= BAR_MARGIN ? above : rect.bottom - box.top + BAR_GAP
  return { top, left }
}

/**
 * Render the selection bar.
 *
 * @param props - the selection, the container, and the mark command.
 */
export function SelectionBar({ t, rect, container, onMark, onDismiss }: SelectionBarProps): ReactElement {
  const barRef = useRef<HTMLDivElement | null>(null)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

  // The bar's own size decides where it goes, so it is measured after the first
  // paint and placed on a second one. Placing it first would need a guessed
  // width, and a guess that is wrong by a button's worth puts half the bar off
  // the page for exactly the selections near the edge.
  useLayoutEffect(() => {
    const bar = barRef.current
    if (bar === null || container === null) return
    const box = container.getBoundingClientRect()
    const self = bar.getBoundingClientRect()
    setPosition(place(rect, box, self.width, self.height))
  }, [container, rect])

  // A press anywhere else is the reader changing their mind. Every control in
  // the bar stops its own press from reaching this, so only a press on the page
  // or the shell gets here.
  useLayoutEffect(() => {
    const onPointerDown = (event: PointerEvent): void => {
      const bar = barRef.current
      if (bar !== null && event.target instanceof Node && bar.contains(event.target)) return
      onDismiss()
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [onDismiss])

  useLayoutEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onDismiss()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onDismiss])

  return (
    <div
      ref={barRef}
      className="dsh-cr-selbar"
      role="toolbar"
      aria-label={t('note.bar.label')}
      style={position === null
        ? { visibility: 'hidden' }
        : { top: position.top, left: position.left }}
      // A press inside the bar must not clear the selection the buttons are
      // about to read, and must not start a second one of its own.
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.preventDefault()}
    >
      {MARKS.map(({ kind, label }, index) => (
        <Fragment key={kind}>
          {index === 0 ? null : <span className="dsh-cr-selbar-sep" aria-hidden="true" />}
          <button type="button" className="dsh-cr-selbar-btn" data-kind={kind} onClick={() => onMark(kind)}>
            {t(label)}
          </button>
        </Fragment>
      ))}
    </div>
  )
}
