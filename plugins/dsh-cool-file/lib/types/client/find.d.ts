/**
 * The find/replace bar, drawn like VS Code's widget and shared by every file the
 * page draws.
 *
 * The matching is CodeMirror's: this module keeps the query in React state,
 * pushes it into the attached editor with `setSearchQuery`, and calls the
 * library's commands for next/previous/replace. None of the matching, wrapping
 * or `$1` substitution is re-implemented here.
 *
 * ## Why the bar is the page's rather than the pane's
 *
 * The fields used to live inside each source surface, so every file switch
 * unmounted them: the query, the options and the open state all belonged to a
 * document that was no longer on screen. A reader who searches a word and then
 * walks the tree has not changed what they are looking for, so the fields are
 * held above the surfaces and the surface only says which document the bar is
 * pointed at (`attach`). One widget, rendered by `files.tsx`, outliving every
 * file until the reader closes it.
 *
 * ## Why the panel is invisible
 *
 * `@codemirror/search` paints its own panel and — the part that matters — only
 * draws match highlights while `searchPanelOpen` is true. `createPanel` is the
 * documented way to replace the panel's contents, but the replacement must be a
 * CM-owned DOM node, and a React tree cannot own a node CM moves into
 * `.cm-panels`: React would re-create it on the next render. So the panel is
 * overridden with a hidden, empty node and this widget is React's. "Open" then
 * means "the highlighter is on", not "a panel is drawn".
 *
 * ## The match count
 *
 * CM marks only the visible ranges, so the count comes from walking a cursor
 * over the whole document. It is capped: an editor-sized file can hold hundreds
 * of thousands of matches, and rescanning all of them per keystroke would stall
 * the pane.
 */
import { type ReactElement, type RefObject } from 'react';
import { EditorView, type ViewUpdate } from '@codemirror/view';
import type { Translate } from './locales.js';
/** The query fields the bar owns. */
interface FindFields {
    /** Whether the bar is on screen. */
    readonly open: boolean;
    /** Whether the replace row is expanded. */
    readonly replacing: boolean;
    readonly search: string;
    readonly replacement: string;
    readonly caseSensitive: boolean;
    readonly regexp: boolean;
    readonly wholeWord: boolean;
}
/** How many matches the document holds, and which one the caret is on. */
export interface FindStats {
    /** Matches found, never more than {@link MATCH_CAP}. */
    readonly total: number;
    /** 1-based position of the current match; 0 when the caret sits outside one. */
    readonly index: number;
    /** Whether more matches exist than were counted. */
    readonly capped: boolean;
}
/** What the bar reads and what its controls call. */
export interface FindApi {
    readonly fields: FindFields;
    /** Null while the bar is closed, the query is empty, or it cannot compile. */
    readonly stats: FindStats | null;
    /** True when the typed text is a regular expression the engine rejects. */
    readonly invalid: boolean;
    readonly searchField: RefObject<HTMLInputElement>;
    show(replace?: boolean): void;
    close(): void;
    /** Close the bar and forget the query, for a page that now holds another workspace. */
    reset(): void;
    update(patch: Partial<Omit<FindFields, 'open'>>): void;
    /** Point the bar at the document a surface just mounted. */
    attach(view: EditorView): void;
    /** Let go of a surface that is going away, unless it has already been replaced. */
    detach(view: EditorView): void;
    /** Re-count after an edit or a selection change the bar did not cause. */
    noteUpdate(update: ViewUpdate): void;
    next(): void;
    previous(): void;
    replaceOne(): void;
    replaceEverything(): void;
}
/**
 * Hold one search across every document the page draws.
 *
 * The bar outlives the surfaces it drives: `attach` points it at whichever
 * document is on screen now, and the query, the options and the open state stay
 * put across the switch. Nothing here belongs to a file except `origin`, which
 * is where the search resumes from inside the document just attached.
 *
 * @returns the fields, the counts, and the commands.
 */
export declare function useFind(): FindApi;
/** What {@link FindBar} draws. */
interface FindBarProps {
    readonly api: FindApi;
    /**
     * Whether the document on screen accepts changes.
     *
     * A prop rather than a fact read off the attached view: the view is created in
     * an effect, so on the first frame after a file switch there is none yet, and a
     * bar that learned the answer from it would draw the replace row a frame late —
     * a visible collapse and re-expansion of the widget on every file switch. The
     * page knows the answer synchronously, because it is the page that chose which
     * surface to draw.
     */
    readonly canReplace: boolean;
    readonly t: Translate;
}
/**
 * Draw the bar.
 *
 * @param props - the controller, whether replace applies, and the copy.
 * @returns the floating widget.
 */
export declare function FindBar({ api, canReplace, t }: FindBarProps): ReactElement;
export {};
//# sourceMappingURL=find.d.ts.map