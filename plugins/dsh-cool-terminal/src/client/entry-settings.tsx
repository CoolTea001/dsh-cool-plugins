/**
 * The plugin-entry settings rendered in the bundle details page, and the
 * right-sidebar menu row the preference controls.
 */

import * as React from 'react'
import type { Translate } from './locales.js'
import {
  getEntryPrefs,
  setEntryLocation,
  subscribeEntryPrefs,
  type EntryLocation,
} from './entry-prefs.js'

const h = React.createElement

/** The switches in the order the details page shows them. */
const OPTIONS = [
  { location: 'leftSidebar', key: 'entry.settings.leftSidebar' },
  { location: 'conversationTab', key: 'entry.settings.conversationTab' },
  { location: 'rightSidebar', key: 'entry.settings.rightSidebar' },
] as const satisfies readonly { readonly location: EntryLocation; readonly key: Parameters<Translate>[0] }[]

/**
 * Build the bundle-details settings section.
 * @param t - live translator for the settings copy.
 * @returns the `plugins.bundle.config` component.
 */
export function createEntrySettings(t: Translate): React.ComponentType {
  return function EntrySettings(): React.ReactElement {
    const prefs = React.useSyncExternalStore(subscribeEntryPrefs, getEntryPrefs, getEntryPrefs)
    return h('section', { className: 'dsh-ct-entry-settings' },
      h('div', { key: 'row', className: 'dsh-ct-entry-row' },
        h('div', { key: 'copy', className: 'dsh-ct-entry-copy' },
          h('span', { key: 'title', className: 'dsh-ct-entry-title' }, t('entry.settings.title')),
          h('p', { key: 'description', className: 'dsh-ct-entry-desc' }, t('entry.settings.description')),
        ),
        h('div', {
          key: 'options',
          className: 'dsh-ct-entry-options',
          role: 'group',
          'aria-label': t('entry.settings.title'),
        }, OPTIONS.map(({ location, key }) => h('label', {
          key: location,
          className: 'dsh-ct-entry-option',
        },
          h('input', {
            type: 'checkbox',
            className: 'dsh-ct-entry-check',
            checked: prefs[location],
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
              setEntryLocation(location, event.currentTarget.checked)
            },
          }),
          h('span', null, t(key)),
        ))),
      ),
    )
  }
}
