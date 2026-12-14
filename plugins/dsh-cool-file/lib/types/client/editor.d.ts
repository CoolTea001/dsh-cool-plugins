/**
 * The editor body: the same pan as the preview, with a caret in it.
 *
 * This is `CodePreview` in edit mode. It was a textarea with transparent glyphs
 * laid over painted rows; it is now a CodeMirror view, which is why the caret,
 * the selection, the undo history and the bracket match are the
 * library's rather than this plugin's. The rows, the
 * colours and the ruler are still the preview's — both modes build their state
 * in `source.ts` — so switching between reading and editing a file changes what
 * the pane accepts, not what it looks like.
 *
 * ## The three things this module owns
 *
 * 1. **The draft.** Every document change is reported upward as the whole text,
 *    because the page's drafts are a map from path to string (see `files.tsx`).
 *    Reporting is one way: the view is the source of truth while it is mounted,
 *    and a change that came from outside is applied below as a single
 *    transaction, which the history records as one step.
 * 2. **Saving.** ⌘S / Ctrl+S writes the draft. The shortcut lives here because
 *    the field is where the reader's hands are; the page owns what saving means
 *    (`save` in `files.tsx`).
 * 3. **The wrap switch.** Re-applied through a compartment, not by rebuilding:
 *    a rebuilt view would lose the undo stack and the scroll offset.
 *
 * ## The find widget
 *
 * The bar is React's and floats over the pane (`find.tsx`); the view is CM's.
 * The bar belongs to the page and outlives this surface, so this module only
 * points it at the view while the view exists (`attach`/`detach`) and feeds it
 * updates, which is how the match count follows an edit or a click the bar did
 * not cause. The keys reach it through `FindSeat`.
 */
import { type ReactElement } from 'react';
import type { FindApi } from './find.js';
/** Props of the editor body. */
interface CodeEditorProps {
    /** The LF-normalized draft text. */
    readonly text: string;
    /** The workspace path, which chooses the grammar. */
    readonly path: string;
    /** Whether long source lines wrap rather than scroll horizontally. */
    readonly wrap: boolean;
    /** Called with the complete text after any change. */
    readonly onChange: (value: string) => void;
    /** Called for ⌘S / Ctrl+S. */
    readonly onSave: () => void;
    /** Accessible name for the surface: the file's workspace path. */
    readonly label: string;
    /** The page's find bar, which this surface points at its document while mounted. */
    readonly find: FindApi;
}
/**
 * Draw the editor for one file.
 *
 * The callbacks are read through refs, so a re-render of the page does not
 * rebuild the view: the state is created once per mount, and a change to
 * `onChange`'s identity (which happens whenever the file list re-renders) would
 * otherwise destroy the reader's undo history mid-sentence.
 *
 * @param props - the draft, its sinks, and the surface's name.
 * @returns the editable source surface.
 */
export declare function CodeEditor({ text, path, wrap, onChange, onSave, label, find, }: CodeEditorProps): ReactElement;
export {};
//# sourceMappingURL=editor.d.ts.map