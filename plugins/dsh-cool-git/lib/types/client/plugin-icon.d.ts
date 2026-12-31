/**
 * The plugin's own artwork for the right-sidebar guide entry.
 *
 * The browser half ships as one script, so the SVG is embedded at build time
 * instead of resolving the package's `icon.svg` at runtime.
 */
import * as React from 'react';
/** Props the right-sidebar guide hands its entry artwork. */
export interface GitArtworkIconProps {
    /** Square edge length in px; the source artwork is drawn for 36. */
    readonly size?: number;
    /** Layout class supplied by the guide. */
    readonly className?: string;
    /** Accessible name; omitted for decorative artwork. */
    readonly title?: string;
}
/**
 * Render the Git plugin's original gradient artwork.
 * @param props - canvas size and layout class supplied by the guide.
 * @returns an image of the package icon.
 */
export declare function GitArtworkIcon({ size, className, title }: GitArtworkIconProps): React.ReactElement;
//# sourceMappingURL=plugin-icon.d.ts.map