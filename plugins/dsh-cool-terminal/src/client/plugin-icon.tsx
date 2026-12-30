/**
 * The plugin's own artwork for places that render a guide-entry icon.
 *
 * The browser half ships as one script, so the SVG is embedded at build time
 * instead of resolving the package's `icon.svg` at runtime.
 */

import * as React from 'react'

declare const __DSH_CT_ICON_URL__: string

const ICON_URL = typeof __DSH_CT_ICON_URL__ === 'string' ? __DSH_CT_ICON_URL__ : ''

/** Props the right-sidebar guide hands its entry artwork. */
export interface TerminalArtworkIconProps {
  /** Square edge length in px; the source artwork is drawn for 36. */
  readonly size?: number
  /** Layout class supplied by the guide. */
  readonly className?: string
  /** Accessible name; omitted for decorative artwork. */
  readonly title?: string
}

/**
 * Render the terminal plugin's original gradient artwork.
 * @param props - canvas size and layout class supplied by the guide.
 * @returns an image of the package icon.
 */
export function TerminalArtworkIcon({ size = 36, className, title }: TerminalArtworkIconProps): React.ReactElement {
  return React.createElement('img', {
    src: ICON_URL,
    width: size,
    height: size,
    className,
    alt: title ?? '',
    'aria-hidden': title === undefined ? true : undefined,
    draggable: false,
  })
}
