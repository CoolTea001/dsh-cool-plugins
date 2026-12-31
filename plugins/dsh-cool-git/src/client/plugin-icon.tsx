/**
 * The plugin's own artwork for the right-sidebar guide entry.
 *
 * The browser half ships as one script, so the SVG is embedded at build time
 * instead of resolving the package's `icon.svg` at runtime.
 */

import * as React from 'react'

declare const __DSH_CG_ICON_URL__: string

const ICON_URL = typeof __DSH_CG_ICON_URL__ === 'string' ? __DSH_CG_ICON_URL__ : ''

/** Props the right-sidebar guide hands its entry artwork. */
export interface GitArtworkIconProps {
  /** Square edge length in px; the source artwork is drawn for 36. */
  readonly size?: number
  /** Layout class supplied by the guide. */
  readonly className?: string
  /** Accessible name; omitted for decorative artwork. */
  readonly title?: string
}

/**
 * Render the Git plugin's original gradient artwork.
 * @param props - canvas size and layout class supplied by the guide.
 * @returns an image of the package icon.
 */
export function GitArtworkIcon({ size = 36, className, title }: GitArtworkIconProps): React.ReactElement {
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
