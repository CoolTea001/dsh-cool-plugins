/**
 * The sidebar row's glyph for the terminal panel.
 *
 * The shell owns the row — the button, the label, the tooltip, and the hover and
 * selected fills — and hands this slot a `size` and the active flag inside a
 * fixed 16px glyph box. This component draws only the glyph.
 *
 * It imports the shared icon directly rather than going through `icons.tsx`'s
 * `seat`: that wrapper's default class pins every glyph to 16px, which would
 * override the 18 the sidebar asks for in the collapsed rail. Passing no class
 * lets `IconBase` write the requested `width`/`height`, the same way the Reader
 * and Daily panel icons do it.
 */

import * as React from 'react'
import { IconTerminalRegular } from '@dsh-cool/icons'

/** Props the sidebar hands a `sidebar.panellist` occupant. */
export interface TerminalPanelIconProps {
  /** Glyph edge in px: 16 in the expanded column, 18 in the collapsed rail. */
  size?: number
  /** Whether this panel is the selected one; the shell also paints the row. */
  active?: boolean
}

/**
 * Render the entry's terminal glyph.
 *
 * @param props - the glyph size the shell asks for.
 * @returns the glyph in the shell's own box.
 */
export function TerminalPanelIcon({ size }: TerminalPanelIconProps): React.ReactElement {
  return <IconTerminalRegular size={size} />
}
