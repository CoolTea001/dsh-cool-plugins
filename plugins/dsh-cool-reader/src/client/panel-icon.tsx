/**
 * The sidebar row's glyph.
 *
 * The shell owns the row — the button, the label, the tooltip, and the hover and
 * selected fills — and hands this slot a `size` and the active flag inside a
 * fixed 16px glyph box. This component draws only the glyph, so it stays a plain
 * icon: the reading state a row could mark (a book in progress) is not a *new*
 * count, and a badge implying unread articles would be a different feature than
 * this one.
 */

import * as React from 'react'
import { IconBookOpen } from '@dsh-cool/icons'

/** Props the sidebar hands a `sidebar.panellist` occupant. */
export interface LibraryPanelIconProps {
  /** Glyph edge in px: 16 in the expanded column, 18 in the collapsed rail. */
  size?: number
  /** Whether this panel is the selected one; the shell also paints the row. */
  active?: boolean
}

/**
 * Render the entry's book glyph.
 *
 * @param props - the glyph size the shell asks for.
 * @returns the glyph in the shell's own box.
 */
export function LibraryPanelIcon({ size }: LibraryPanelIconProps): React.ReactElement {
  return <IconBookOpen size={size} />
}
