/**
 * The root API React 18's `react-dom` entry exports for the shell-rendered
 * navigation seat. `@types/react-dom` declares it under `react-dom/client`, but
 * the platform seeds the bare `react-dom` specifier, so the shape is added here.
 */

import type { ReactElement, ReactNode } from 'react'

declare module 'react-dom' {
  /** A React root mounted into a DOM container. */
  export interface Root {
    /** Render one React tree into the container. */
    render(children: ReactNode): void
    /** Tear the tree down and release the container. */
    unmount(): void
  }

  /**
   * Create a React root for a DOM container.
   *
   * @param container - the element the tree is rendered into.
   * @returns the root, ready for `render`.
   */
  export function createRoot(container: Element | DocumentFragment): Root

  /**
   * Render one element under another DOM node instead of under its parent.
   *
   * A popover has to escape the surface it hangs from — a dialog's body scrolls,
   * and a panel drawn inside that scrollport is clipped by it.
   *
   * @param children - the element to render.
   * @param container - the DOM node to render it into.
   * @returns the portal element.
   */
  export function createPortal(children: ReactNode, container: Element | DocumentFragment): ReactElement
}
