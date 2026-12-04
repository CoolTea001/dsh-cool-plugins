/**
 * Two check marks: read and delivered, or everything chosen.
 */
import type { ReactElement } from 'react'
import { IconBase, type IconProps } from './icon.js'

export function IconCheckCheck(props: IconProps): ReactElement {
  return (
    <IconBase {...props} viewBox="0 0 24 24">
      <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 6L7 17l-5-5m20-2l-7.5 7.5L13 16" />
    </IconBase>
  )
}
