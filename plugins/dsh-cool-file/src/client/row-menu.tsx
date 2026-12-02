/**
 * The tree's row menu — what a right-click on a file or folder offers.
 *
 * The menu is one list for both kinds of row, with the rows that only apply to
 * a folder left out where the target is a file: a file has no children, so
 * "New file" and "New folder" there would create into its parent while looking
 * like they belonged to it. The order is the order of use — rename first, since
 * that is what a right-click on a tree row is almost always for — then the two
 * creations, then the one command that leaves the browser, then the two that
 * hand a path to the clipboard, then the one that destroys.
 *
 * The workspace root is a target of its own: the empty area below the tree and
 * the sidebar's header both stand for it, and both offer only what applies to a
 * directory that is not a row — the two creations, the reveal and the two
 * copies. Their rows are built the same way a row's are, so the root's menu is
 * two groups and a hairline rather than a second list to keep in step.
 *
 * Two facts decide what is drawn enabled, and both come from the Host rather
 * than being guessed here. `writable` is the session's own sandbox policy: a
 * read-only session lists its workspace and refuses every change. `reveal` is
 * whether the serving Host has a desktop file manager that can be handed a path
 * at all. A command that cannot succeed is drawn disabled rather than offered
 * and then failed, and its label says what the gesture means on this platform.
 *
 * The two copies are drawn disabled until the absolute root is known, because
 * one of them spells the path out in full and the other one is a prefix of it:
 * a copy handed half a path would paste a filename that cannot be opened.
 *
 * The menu is the shell's `Menu` in its contextual mode: it opens at the
 * pointer, is portaled so the tree's own scrollport cannot crop it, keeps the
 * keyboard walk and Escape, and hands focus back to the row it was opened on.
 */

import { useRef, type ReactNode } from 'react'
import { IconCopy, IconEdit, IconFilePlus, IconFolder, IconFolderPlus, IconTrash } from '@dsh-cool/icons'
import { Menu, type MenuEntry } from '@dsh-cool/ui'
import type { Translate } from './locales.js'
import type { FileEntryType } from '../shared/contract.js'

/** Everything one right-click captured, so an open menu keeps its subject. */
export interface RowTarget {
  /** The entry's workspace path. */
  readonly path: string
  /** What the entry is, which decides whether the two creations are offered. */
  readonly type: FileEntryType
  /** Where the pointer was, in client coordinates. */
  readonly x: number
  /** Where the pointer was, in client coordinates. */
  readonly y: number
  /** The row element, which takes focus back when the menu closes. */
  readonly element: HTMLElement | null
  /**
   * Whether this is the workspace root rather than a row inside it.
   *
   * Two places stand for the root without being a row: the sidebar's header, and
   * the blank area below the tree. Both are a directory like any other for the
   * two creations, the reveal and the two copies, but the root is not an entry
   * rename or delete can act on — renaming it would move the workspace out from
   * under the session, and deleting it would take the workspace with it. Those
   * two rows are therefore left out.
   */
  readonly root?: boolean
}

/** The commands the menu can run. */
export type RowCommand =
  | 'rename'
  | 'create-file'
  | 'create-folder'
  | 'reveal'
  | 'copy-path'
  | 'copy-relative-path'
  | 'delete'

interface RowMenuProps {
  /** The row the menu is open on; null while it is closed. */
  readonly target: RowTarget | null
  /** Whether the session's policy allows changes to this workspace. */
  readonly writable: boolean
  /** Whether this Host can show a path in a desktop file manager. */
  readonly reveal: boolean
  /** Which file manager that would be, when it said. */
  readonly fileManager: 'finder' | 'explorer' | 'directory' | undefined
  /** The absolute workspace root, without a trailing separator; '' until known. */
  readonly root: string
  readonly onClose: () => void
  /** Run one command against the row the menu is open on, which closes it. */
  readonly onCommand: (command: RowCommand, target: RowTarget) => void
  readonly t: Translate
}

/**
 * The label for the reveal row on this platform.
 *
 * Finder and File Explorer are named because that is what the reader calls the
 * thing that will open; every other desktop keeps the generic phrasing, because
 * the shell's own file manager has no name this page can promise.
 *
 * @param t - the page's translator.
 * @param fileManager - the manager the Host reported, when it reported one.
 * @returns the row's label.
 */
function revealLabel(
  t: Translate,
  fileManager: RowMenuProps['fileManager'],
  available: boolean,
): string {
  if (!available) return t('menu.reveal')
  if (fileManager === 'finder') return t('menu.revealFinder')
  if (fileManager === 'explorer') return t('menu.revealExplorer')
  return t('menu.reveal')
}

/**
 * Render the row menu for the row a right-click captured.
 *
 * @param props - the captured target, the two capability facts, and the commands.
 * @returns the anchored contextual menu.
 */
export function RowMenu(props: RowMenuProps): ReactNode {
  const { target, writable, fileManager, reveal, root, onClose, onCommand, t } = props
  const isDirectory = target?.type === 'directory'
  /** Whether the absolute path a copy would put on the clipboard is known yet. */
  const pathKnown = root !== ''
  /**
   * The row the menu last opened on.
   *
   * A ref rather than the `target` prop, because closing the menu clears that
   * prop first: the primitive asks for the focus target after the close, and a
   * closure over a cleared target would hand it nothing.
   */
  const opener = useRef<HTMLElement | null>(null)
  if (target !== null) opener.current = target.element

  /**
   * The rows, grouped by what they do.
   *
   * Separators are emitted between the groups rather than written into one long
   * list, because three of the groups come and go with the target: a file has no
   * creations, and the root has no rename or delete. A separator placed by hand
   * would draw nothing above the first row of a root menu.
   *
   * The two copies share one group because they answer the same question — the
   * absolute spelling and the workspace-relative one — and a reader comparing
   * them wants them side by side rather than a hairline apart.
   */
  const groups: readonly (readonly MenuEntry[])[] = target === null
    ? []
    : [
        ...(target.root === true
          ? []
          : [[
              {
                id: 'rename',
                label: t('menu.rename'),
                icon: <IconEdit size={14} />,
                disabled: !writable || target.type === 'other',
              },
            ] satisfies MenuEntry[]]),
        ...(isDirectory
          ? [[
              {
                id: 'create-file',
                label: t('menu.createFile'),
                icon: <IconFilePlus size={14} />,
                disabled: !writable,
              },
              {
                id: 'create-folder',
                label: t('menu.createFolder'),
                icon: <IconFolderPlus size={14} />,
                disabled: !writable,
              },
            ] satisfies MenuEntry[]]
          : []),
        [{
          id: 'reveal',
          label: revealLabel(t, fileManager, reveal),
          icon: <IconFolder size={14} />,
          // Never disabled: whether a path can be shown is the Host's answer, and
          // its refusal arrives as a sentence in the banner. A greyed row would
          // state the same fact without saying why or what would change it.
          disabled: false,
        }] satisfies MenuEntry[],
        [
          {
            id: 'copy-path',
            label: t('menu.copyPath'),
            icon: <IconCopy size={14} />,
            // The absolute path is the root joined with this path, and the root
            // arrives with the first listing; before that a "copy" would paste a
            // fragment the reader cannot open. Nothing is lost by waiting: the
            // menu is raised on a tree that was drawn from an answer.
            disabled: !pathKnown,
          },
          // The root itself has no workspace-relative path — this page spells it
          // as the empty string, which is a name for the root rather than a path
          // anything outside the page could open — so the row is left out there
          // instead of pasting an invented spelling. Copying the root's absolute
          // path is meaningful, so that row stays.
          ...(target.root === true
            ? []
            : [{
                id: 'copy-relative-path',
                label: t('menu.copyRelativePath'),
                icon: <IconCopy size={14} />,
                disabled: !pathKnown,
              }]),
        ] satisfies MenuEntry[],
        ...(target.root === true
          ? []
          : [[
              {
                id: 'delete',
                label: t('menu.delete'),
                icon: <IconTrash size={14} />,
                danger: true,
                disabled: !writable || target.type === 'other',
              },
            ] satisfies MenuEntry[]]),
      ]

  // A restricted session says why before the reader reaches a greyed row: the
  // heading states the policy once, above the rows, so the list keeps the same
  // shape in every session.
  const items: MenuEntry[] = target === null
    ? []
    : [
        ...(writable ? [] : [{ type: 'label', id: 'read-only', text: t('menu.readOnly') } satisfies MenuEntry]),
        ...groups.flatMap((group, index): MenuEntry[] => [
          ...(index === 0 ? [] : [{ type: 'separator', id: `group-${index}` } satisfies MenuEntry]),
          ...group,
        ]),
      ]

  return (
    <Menu
      open={target !== null}
      contextual
      autoFocus
      portal
      anchor={null}
      // The captured row, not this plugin's root: a menu opened on a row must
      // hand the keyboard back to that row, and the row is what the reader's
      // next keystroke is meant for.
      returnFocus={() => opener.current}
      {...(target === null ? {} : { anchorPoint: { x: target.x, y: target.y } })}
      items={items}
      onSelect={(id) => {
        if (target === null) return
        onCommand(id as RowCommand, target)
        onClose()
      }}
      onClose={onClose}
    />
  )
}
