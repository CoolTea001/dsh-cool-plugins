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

import type { ReactElement } from 'react'
import { Modal, ShortcutKeys } from '@dsh-cool/ui'
import type { MessageKey, Translate } from './locales.js'

/** Which modifier legend a row is drawn with. */
export type KeyPlatform = 'macos' | 'windows' | 'linux'

/**
 * One row of the reference.
 *
 * `key` is in CodeMirror's keymap syntax (`Mod-z`, `Shift-Alt-ArrowUp`), and
 * `mac` overrides it where the library's macOS binding differs — redo is
 * `Mod-y` everywhere except macOS, where it is `Mod-Shift-z`.
 */
interface ShortcutEntry {
  /** The row's label, in the page's own dictionary. */
  readonly label: MessageKey
  /** The binding, as CodeMirror spells it on every platform but macOS. */
  readonly key: string
  /** The macOS spelling, when it differs. */
  readonly mac?: string
}

/** A titled block of rows. */
interface ShortcutGroup {
  readonly title: MessageKey
  readonly entries: readonly ShortcutEntry[]
}

/**
 * What the editor accepts, grouped by what the keys are for.
 *
 * Every row is bound in `source.ts`; the find keys also answer in preview mode,
 * where the surface is frozen but still searchable. Order inside a group runs
 * from the gesture a reader reaches for most to the one they need rarely.
 */
const GROUPS: readonly ShortcutGroup[] = [
  {
    title: 'keys.group.editing',
    entries: [
      { label: 'keys.undo', key: 'Mod-z' },
      { label: 'keys.redo', key: 'Mod-y', mac: 'Mod-Shift-z' },
      { label: 'keys.save', key: 'Mod-s' },
      { label: 'keys.toggleComment', key: 'Mod-/' },
      { label: 'keys.indent', key: 'Mod-]' },
      { label: 'keys.outdent', key: 'Mod-[' },
      { label: 'keys.moveLineUp', key: 'Alt-ArrowUp' },
      { label: 'keys.moveLineDown', key: 'Alt-ArrowDown' },
      { label: 'keys.deleteLine', key: 'Shift-Mod-k' },
    ],
  },
  {
    title: 'keys.group.selection',
    entries: [
      { label: 'keys.selectAll', key: 'Mod-a' },
      { label: 'keys.selectLine', key: 'Alt-l', mac: 'Ctrl-l' },
      { label: 'keys.selectParentSyntax', key: 'Mod-i' },
      { label: 'keys.addCursorAbove', key: 'Mod-Alt-ArrowUp' },
      { label: 'keys.addCursorBelow', key: 'Mod-Alt-ArrowDown' },
      { label: 'keys.jumpToBracket', key: 'Shift-Mod-\\' },
    ],
  },
  {
    title: 'keys.group.find',
    entries: [
      { label: 'keys.find', key: 'Mod-f' },
      { label: 'keys.replace', key: 'Mod-h' },
      { label: 'keys.findNext', key: 'Mod-g' },
      { label: 'keys.findPrevious', key: 'Shift-Mod-g' },
    ],
  },
]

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
export function detectPlatform(): KeyPlatform {
  const marked = typeof document === 'undefined' ? undefined : document.documentElement.dataset.platform
  if (marked === 'darwin') return 'macos'
  if (marked === 'win32') return 'windows'
  if (marked !== undefined && marked !== '') return 'linux'
  const probe = typeof navigator === 'undefined' ? '' : `${navigator.platform} ${navigator.userAgent}`
  if (/mac|iphone|ipad|ipod/i.test(probe)) return 'macos'
  if (/win/i.test(probe)) return 'windows'
  return 'linux'
}

/** The glyph a named key is drawn as, where a glyph reads faster than a word. */
const KEY_NAMES: Readonly<Record<string, string>> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
}

/**
 * The order modifiers are drawn in: Control, Alt, Shift, Command.
 *
 * That is the order the shell normalizes every binding to before drawing it, so
 * `Shift-Mod-k` reads `⇧⌘K` and never `⌘⇧K`. `Mod` is not a key of its own,
 * though — it resolves to Command on macOS and Control everywhere else — which
 * is why its place in the sequence depends on the platform: on macOS the
 * primary modifier is drawn last, on Windows and Linux it is drawn first, and
 * there it is the same key as `Ctrl`.
 *
 * @param platform - which legend is being drawn.
 * @returns the modifiers to look for, in drawing order.
 */
function modifierOrder(platform: KeyPlatform): readonly string[] {
  return platform === 'macos'
    ? ['Ctrl', 'Alt', 'Shift', 'Mod']
    : ['Mod', 'Ctrl', 'Alt', 'Shift']
}

/**
 * The modifier labels for one platform.
 *
 * `Mod` and `Ctrl` collapse to the same word off macOS, because there they are
 * the same physical key — which is the whole reason the table spells its
 * bindings with `Mod` and only this function decides what that means.
 *
 * @param platform - which legend is being drawn.
 * @returns the label for each modifier name in the table.
 */
function modifierLabels(platform: KeyPlatform): Readonly<Record<string, string>> {
  if (platform === 'macos') return { Mod: '⌘', Ctrl: '⌃', Alt: '⌥', Shift: '⇧' }
  return { Mod: 'Ctrl', Ctrl: 'Ctrl', Alt: 'Alt', Shift: 'Shift' }
}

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
export function keycaps(binding: string, platform: KeyPlatform): readonly string[] {
  const parts = binding.split('-')
  const key = parts.pop() ?? binding
  const labels = modifierLabels(platform)
  const held = new Set(parts)
  const modifiers = modifierOrder(platform)
    .filter((modifier) => held.has(modifier))
    .map((modifier) => labels[modifier] ?? modifier)
  const label = KEY_NAMES[key]
    ?? (key.length === 1 ? key.toUpperCase() : key)
  const caps = [...modifiers, label]
  if (platform !== 'windows') return caps
  return caps.flatMap((cap, index) => (index === 0 ? [cap] : ['+', cap]))
}

interface ShortcutsDialogProps {
  readonly onClose: () => void
  readonly t: Translate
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
export function ShortcutsDialog({ onClose, t }: ShortcutsDialogProps): ReactElement {
  const platform = detectPlatform()
  return (
    <Modal
      open
      onClose={onClose}
      title={t('keys.title')}
      closeLabel={t('keys.close')}
      description={t('keys.description')}
      className="dsh-cf-keys-dialog"
      contentClassName="dsh-cf-keys-content"
    >
      {/* The list is taller than the card on a short window, so it is a scroll
          region and a tab stop of its own: a mouse scrolls it, and a keyboard
          reader who tabs here can walk it with the arrow keys.

          It also takes the dialog's initial focus. Without a footer there is no
          action to land on, and the Modal would otherwise focus the header's
          close glyph — the one control this card does not want highlighted as
          the thing to press. */}
      <div className="dsh-cf-keys" role="group" aria-label={t('keys.title')} tabIndex={0} data-modal-autofocus>
        {GROUPS.map((group) => (
          <section key={group.title} className="dsh-cf-keys-group" aria-label={t(group.title)}>
            <h3 className="dsh-cf-keys-title">{t(group.title)}</h3>
            <ul className="dsh-cf-keys-list">
              {group.entries.map((entry) => (
                <li key={entry.label} className="dsh-cf-keys-row">
                  <span className="dsh-cf-keys-label">{t(entry.label)}</span>
                  <ShortcutKeys
                    className="dsh-cf-keys-caps"
                    keys={keycaps(platform === 'macos' && entry.mac !== undefined ? entry.mac : entry.key, platform)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  )
}
