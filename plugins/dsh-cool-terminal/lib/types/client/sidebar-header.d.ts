/**
 * The sidebar's title bar: the column's name, and the one menu that shapes it.
 *
 * The bar is the top seam of the terminal sidebar, above the scrolling
 * workspace list. Its menu holds the column's workspace-level actions —
 * creating a console (`New terminal`, with a workspace chooser as its second
 * level), which workspaces the list shows, and the link to this plugin's
 * settings page. The common-commands dialog keeps its own footer button at the
 * bottom of the column, so the list owns the whole space between the two.
 *
 * The menu itself is the shell's `Menu`: it owns the anchored card, the child
 * card, the keyboard walk, Escape, and focus return, so this file only decides
 * what the rows are and what choosing one means. It is portaled because the
 * page root clips its overflow, which would crop an in-place card.
 *
 * The workspace filter is the only switch, so its row is the sole entry in
 * `selectedIds` when it is in force.
 */
import * as React from 'react';
import type { Translate } from './locales.js';
/** One workspace the "New terminal" child card can offer. */
export interface SidebarGroupOption {
    readonly key: string;
    readonly title: string;
}
export interface SidebarHeaderProps {
    /** Translator for every string the bar and its menu render. */
    readonly t: Translate;
    /** The workspaces a console can be created in, in the column's order. */
    readonly groups: readonly SidebarGroupOption[];
    /** Whether every workspace is listed, or only the ones holding a console. */
    readonly showAll: boolean;
    readonly onShowAll: (next: boolean) => void;
    /** Create a console in one workspace and reveal it. */
    readonly onNewTerminal: (key: string) => void;
    /** Whether DSH exposes its plugin navigation service. */
    readonly showPluginSettings: boolean;
    /** Open this plugin's details page in the Plugins panel. */
    readonly onOpenPluginSettings: () => void;
}
/**
 * Render the sidebar's title bar.
 *
 * @param props - the copy, the workspaces, both preferences, and the actions.
 * @returns the header element with its More menu.
 */
export declare function SidebarHeader(props: SidebarHeaderProps): React.ReactElement;
//# sourceMappingURL=sidebar-header.d.ts.map