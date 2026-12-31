/**
 * The plugin-entry switches rendered above the model and prompt controls.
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
  { location: 'conversationTab', key: 'entry.settings.conversationTab' },
  { location: 'rightSidebar', key: 'entry.settings.rightSidebar' },
] as const satisfies readonly {
  readonly location: EntryLocation
  readonly key: Parameters<Translate>[0]
}[]

/**
 * Build the bundle-details entry settings section.
 * @param t - live translator for the settings copy.
 * @returns the section rendered above the model and prompt fields.
 */
export function createEntrySettings(t: Translate): React.ComponentType {
  return function EntrySettings(): React.ReactElement {
    const prefs = React.useSyncExternalStore(subscribeEntryPrefs, getEntryPrefs, getEntryPrefs)
    return h('section', { className: 'dsh-cg-entry-settings' },
      h('div', { key: 'row', className: 'dsh-cg-entry-row' },
        h('span', { key: 'title', className: 'dsh-cg-entry-title' }, t('entry.settings.title')),
        h('div', {
          key: 'options',
          className: 'dsh-cg-entry-options',
          role: 'group',
          'aria-label': t('entry.settings.title'),
        }, OPTIONS.map(({ location, key }) => h('label', {
          key: location,
          className: 'dsh-cg-entry-option',
        },
          h('input', {
            type: 'checkbox',
            className: 'dsh-cg-entry-check',
            checked: prefs[location],
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
              setEntryLocation(location, event.currentTarget.checked)
            },
          }),
          h('span', null, t(key)),
        ))),
      ),
      h('p', { key: 'description', className: 'dsh-cg-entry-desc' }, t('entry.settings.description')),
    )
  }
}
