/**
 * The reader preferences and the two More menus: the file header's and the
 * workspace tree's.
 *
 * Preview/editor and wrap/no-wrap are two independent choices, so each selected
 * row carries the shell's check. The header's menu replaces a pair of icon
 * buttons that a 36px bar could not grow beside; the sidebar's does the same for
 * Refresh and the hidden-entries eye, and its one check marks the eye as on.
 * Collapse all joined the sidebar's menu as a third command: it sits between the
 * two rules, so the two commands read as one group and the checked option stays
 * apart from both.
 *
 * The header's menu also opens the keyboard reference. That row is a command
 * rather than a checked option, so it sits in a group of its own between the
 * wrap switch and Copy: a rule above it separates it from the two settings, and
 * a rule below keeps Copy from reading as part of the same gesture.
 *
 * Both menus draw through the shell's `Menu`, which owns the anchored card, the
 * keyboard walk, Escape, and focus return. Neither passes `compact`: the default
 * row metrics are what the rest of this page's menus use.
 */
import { type ReactNode } from 'react';
import type { Translate } from './locales.js';
/** What the page does with the open file. */
export type FilesMode = 'preview' | 'editor';
/** Read the saved mode, defaulting to the non-mutating preview. */
export declare function readMode(): FilesMode;
/** Remember the reader's preview/editor preference. */
export declare function writeMode(mode: FilesMode): void;
/** Read whether long source lines wrap, which they do by default. */
export declare function readWrap(): boolean;
/** Remember whether long source lines wrap. */
export declare function writeWrap(wrap: boolean): void;
interface FileMenuProps {
    readonly mode: FilesMode;
    readonly editable: boolean;
    readonly wrap: boolean;
    readonly canCopy: boolean;
    readonly canWrap: boolean;
    readonly copied: boolean;
    readonly onSelectMode: (mode: FilesMode) => void;
    readonly onSelectWrap: (wrap: boolean) => void;
    readonly onCopy: () => void;
    readonly t: Translate;
}
/** The header's More menu: how the pane draws the file, and copying it. */
export declare function FileMenu(props: FileMenuProps): ReactNode;
interface TreeMenuProps {
    /** Whether entries the system hides are drawn, which the check marks. */
    readonly showHidden: boolean;
    /** Whether a re-read of the root and every open branch is in flight. */
    readonly refreshing: boolean;
    /** Whether any branch is open, which is what Collapse all has to fold. */
    readonly collapsible: boolean;
    readonly onRefresh: () => void;
    readonly onCollapseAll: () => void;
    readonly onToggleHidden: () => void;
    readonly t: Translate;
}
/**
 * The workspace tree's More menu.
 *
 * Refresh and Collapse all are commands and the eye is a checked option, so the
 * three sit in three groups with a rule between each: the menu states the
 * actions first and lets the check below say what the tree is currently doing.
 * Refresh is disabled while the root is still being read, which is the same
 * guard the button it replaced had; Collapse all is disabled while nothing is
 * open, since a command with nothing to fold would otherwise look like it
 * failed.
 */
export declare function TreeMenu(props: TreeMenuProps): ReactNode;
export {};
//# sourceMappingURL=mode.d.ts.map