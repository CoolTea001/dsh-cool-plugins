/**
 * The archive glyph on the Settings panel's Sessions entry.
 *
 * A section registration carries a label, not an icon, so the shell draws the
 * glyph it knows for a section id and falls back to the settings gear for every
 * id it does not. `settings.section.icon` is the seat that answers this: an
 * entry whose id equals the section's, rendered by the shell as the decorative
 * child of the row it belongs to. Disposing the contribution restores the gear.
 */

import { createElement, type ReactElement } from 'react'
import { IconArchive } from '@dsh-cool/icons'

/** The section id the glyph belongs to, matched against `settings.section`. */
export const SESSION_SECTION_ID = 'dsh-cool-session.sessions'

/** The square edge the shell asks every icon seat for. */
interface SettingsSectionIconProps {
  /** Requested square edge in pixels. */
  readonly size: number
  /** Whether this section is selected. */
  readonly active: boolean
}

/**
 * Draw the archive glyph for the Sessions row.
 *
 * The row carries both its label and its selected state, so the glyph is purely
 * decorative: it takes the edge the shell asks for and inherits the cell's
 * label colour through `currentColor`.
 *
 * @param props - the presentation the settings navigation row supplies.
 * @returns the archive glyph at the requested size.
 */
export function SessionNavIcon({ size }: SettingsSectionIconProps): ReactElement {
  return createElement(IconArchive, { size })
}
