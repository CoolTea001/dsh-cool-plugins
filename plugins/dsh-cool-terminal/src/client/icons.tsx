/**
 * The plugin's icon seats.
 *
 * Every glyph comes from `@dsh-cool/icons`; these wrappers only add the shared
 * `.dsh-ct-svg` seat when a caller does not supply its own class, so existing
 * menu and toolbar layouts keep their 16px square.
 */

import * as React from 'react'
import {
  IconChevronDown as BaseChevronDown,
  IconCopy as BaseCopy,
  IconEdit as BaseEdit,
  IconList as BaseList,
  IconMoreHorizontal as BaseMore,
  IconPlus as BasePlus,
  IconRefreshCw as BaseRefresh,
  IconTrash as BaseTrash,
} from '@dsh-cool/icons'

/** Props accepted by the seated icon components. */
export interface DshCtIconProps {
  /** Square edge length in px; the seat's stylesheet normally owns this. */
  size?: number
  /** Extra class for layout placement; defaults to the shared 16px seat. */
  className?: string
  /** Accessible name; omitted for the decorative default. */
  title?: string
}

/** Build one icon that defaults to the terminal's shared 16px seat. */
function seat(Icon: (props: DshCtIconProps) => React.ReactElement): (props: DshCtIconProps) => React.ReactElement {
  return function SeatedIcon(props: DshCtIconProps): React.ReactElement {
    return <Icon {...props} className={props.className ?? 'dsh-ct-svg'} />
  }
}

/** Sidebar group disclosure arrow; rotated by the stylesheet when collapsed. */
export const IconChevronDown = seat(BaseChevronDown)

/** Row overflow trigger glyph. */
export const IconMore = seat(BaseMore)

/** Add a console. */
export const IconPlus = seat(BasePlus)

/** Rename a console. */
export const IconEdit = seat(BaseEdit)

/** Command autostart. */
export const IconAutostart = seat(BaseRefresh)

/** Delete a console. */
export const IconTrash = seat(BaseTrash)

/** Copy a command to the clipboard. */
export const IconCopy = seat(BaseCopy)

/** Common-commands entry. */
export const IconList = seat(BaseList)
