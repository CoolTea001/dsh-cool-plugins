/**
 * A terminal window with a prompt, at the set's lighter stroke.
 *
 * The same idea as `IconSquareTerminal` in a different hand: the box is inset to
 * 2.75..21.25 instead of 3..21 and the stroke is 1.5 instead of 2, so it sits at
 * the weight of the shell's own `…Regular` glyphs rather than beside them.
 */
import type { ReactElement } from 'react'
import { IconBase, type IconProps } from './icon.js'

export function IconTerminalRegular(props: IconProps): ReactElement {
  return (
    <IconBase {...props} viewBox="0 0 24 24">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
        <rect width="18.5" height="16.5" x="2.75" y="3.75" rx="2.5" />
        <path d="m7.25 9.25l3 2.75l-3 2.75m5.5.25h4" />
      </g>
    </IconBase>
  )
}
