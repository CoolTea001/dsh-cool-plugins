/**
 * The editor's keyboard reference: what the More menu's "Editor shortcuts" row
 * opens.
 *
 * ## Why a table instead of a list of bindings
 *
 * The bindings themselves live in CodeMirror (`defaultKeymap`, `historyKeymap`,
 * `indentWithTab` in `source.ts`), and this page's own keys — find, replace,
 * save — are added there too. Reading them back out of a mounted editor would
 * mean opening a file before the reader could see the list, and the library's
 * keymap facet does not say what each command is *called*. So this module
 * carries the same bindings a second time, in CodeMirror's own `Mod-Shift-z`
 * spelling, and hands them to a formatter. The cost is that a binding changed
 * in `source.ts` must be changed here as well; the benefit is a reference that
 * a reader can open from the menu before any file is on screen.
 *
 * ## Why the modifier labels change with the platform
 *
 * `Mod-` means Command on macOS and Control everywhere else, which is the one
 * substitution CodeMirror itself makes when it matches a key. The reference has
 * to follow it, or a macOS reader would be told to press a Control key the
 * editor never reads. The rest of the symbols follow the same convention the
 * shell's own shortcut list uses: ⌃⌥⇧⌘ on macOS, words on Windows and Linux.
 *
 * The platform is read at render time rather than captured at module load: the
 * desktop shell marks `<html data-platform>` after the preload runs, which can
 * be later than this module is first evaluated.
 */
import type { ReactElement } from 'react';
import type { Translate } from './locales.js';
/** Which modifier legend a row is drawn with. */
export type KeyPlatform = 'macos' | 'windows' | 'linux';
/**
 * Read the platform the page is running on.
 *
 * The desktop shell's own mark wins when it is present: it states the platform
 * of the application, while `navigator.platform` states the platform the
 * browser engine reports and is deprecated for that reason. A plain browser has
 * no mark and answers the second question only.
 *
 * @returns which modifier legend to draw.
 */
export declare function detectPlatform(): KeyPlatform;
/**
 * Split one CodeMirror binding into the keycaps a reader presses.
 *
 * Only the modifiers this page's table uses are understood; anything else is
 * passed through as the key itself, so a binding this formatter has not seen
 * yet is still drawn — readably, if not translated.
 *
 * Windows combinations are joined with a `+` cap, the way the shell's own
 * shortcut list draws them; macOS and Linux keep the bare glyphs.
 *
 * @param binding - a keymap entry such as `Mod-Shift-z`.
 * @param platform - which legend to spell Command and friends with.
 * @returns the keycaps, in press order.
 */
export declare function keycaps(binding: string, platform: KeyPlatform): readonly string[];
interface ShortcutsDialogProps {
    readonly onClose: () => void;
    readonly t: Translate;
}
/**
 * Draw the keyboard reference.
 *
 * The shell's `Modal` owns the portal, the mask, the focus trap and Escape. The
 * card carries no footer: this is a page to read rather than a question to
 * answer, so there is no second "Close" for the reader to hunt for — the
 * header's close glyph, Escape and the mask all dismiss it, and the dialog's
 * own tab stop lands on the list so the keyboard can scroll it straight away.
 *
 * The card is wider than the shell's default because every row is a label and a
 * key combination on one line, and its content scrolls rather than shortening
 * the list: a reference that hid its last rows would be wrong about the one
 * thing it exists to say.
 *
 * @param props - the page's translator and the close command.
 * @returns the modal, which is always open while it is mounted.
 */
export declare function ShortcutsDialog({ onClose, t }: ShortcutsDialogProps): ReactElement;
export {};
//# sourceMappingURL=shortcuts.d.ts.map