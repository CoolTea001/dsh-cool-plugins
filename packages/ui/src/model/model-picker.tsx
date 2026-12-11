/**
 * The model picker every plugin with a model setting shares.
 *
 * A route is three answers — provider, model, and the reasoning level it pins —
 * so the platform's `select` cannot hold it, and each plugin that needed one had
 * written its own. This is that picker, stated once: a field showing the
 * effective route, and a popover listing the catalog with a search, provider
 * groups that fold, and a per-row level control.
 *
 * The popover is portaled to `document.body` and positioned with CSS anchor
 * positioning: a dialog's body is a scrollport, and a panel drawn inside it is
 * clipped by that scrollport, while one at the body's level never is. The
 * trigger declares `anchor-name`, the panel names the same anchor through
 * `position-anchor`, and the browser keeps the two together across scrolling and
 * resizing on its own. `useModalLayer` puts the panel on the dialog's own layer
 * stack, so Escape closes the list before the dialog, Tab stays inside the open
 * list, and focus returns to the field when the list closes.
 *
 * The panel is a fixed height rather than a box that hugs its rows: the search
 * sits above a scrolling list, and narrowing the catalog to two matches leaves
 * the surface the same size instead of flickering shorter under the pointer. Its
 * scrolling bar is drawn over the rows rather than given a gutter, so the rows
 * keep the panel's full width whether the catalog overflows or not.
 *
 * The list holds only routes that can be saved. A field with `defaultRoute` and
 * nothing stored names that route, but the list has no row for it: choosing a
 * model is the only thing the list does, and a row that unpicked one would be a
 * second, different action wearing a model's clothes.
 */

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

import { IconCheck, IconChevronDown, IconChevronRight } from '@dsh-cool/icons'
import { Menu, useModalLayer, type MenuEntry } from '../primitives.js'
import { routeKey, type ModelEfforts, type ModelGroup, type ModelOption, type ModelRoute } from './types.js'

/** What a row's level control says when the route pins no level. */
const DEFAULT_EFFORT = 'Default'

/** The level menu's row id for {@link DEFAULT_EFFORT}. */
const EFFORT_DEFAULT_ID = 'dsh-ui-effort-default'

/** How tall the panel is. See the module comment for why it is fixed. */
const PICKER_HEIGHT = 370

/** The shortest the overlay thumb may get, so a long catalog stays grabbable. */
const PICKER_THUMB_MIN = 28

/** The gap between the field and the panel, and the panel's viewport margin. */
const PICKER_GAP = 6
const PICKER_MARGIN = 12

/** The width the panel opens at, and the narrowest a narrow field may shrink it to. */
const PICKER_WIDTH_INITIAL = 320
const PICKER_WIDTH_MIN = 280

/** The layer the panel sits on, and how far above the field's own layer it starts. */
const PICKER_Z_BASE = 1000
const PICKER_Z_STEP = 10

/** Which side of the field the panel opens on. */
type PickerSide = 'top' | 'bottom'

/** The parts of the placement this component measures. */
interface PickerLayout {
  width: number
  zIndex: number
  side: PickerSide
}

/**
 * What the picker says, in the caller's own words.
 *
 * Every sentence the component shows comes from here rather than from a
 * dictionary of its own: this package has no locale seat, and a picker that
 * shipped its own copy would be a second language setting beside the page's.
 */
export interface ModelPickerLabels {
  /** The field's accessible name. */
  label: string
  /** What the field says when there is no route to name at all. */
  unknown: string
  /** The search field's placeholder and accessible name. */
  search: string
  /** Shown when a search matches nothing. */
  searchEmpty: string
  /** Shown under the field when the catalog is empty. */
  empty: string
  /** A saved route the current catalog does not list. `{route}` is the label. */
  unavailable: string
  /** The level control's accessible name. `{effort}` is the current level. */
  effort: string
  /** Shown in the level menu while its list is being read. */
  effortLoading: string
  /** Shown in the level menu when its list could not be read. */
  effortFailed: string
}

/** Props for {@link ModelPicker}. */
export interface ModelPickerProps {
  labels: ModelPickerLabels
  /** The catalog, grouped by provider. */
  groups: readonly ModelGroup[]
  /** The route this field stores, or null while it stores none. */
  value: ModelRoute | null
  /**
   * The host's current default route, for a field that follows it.
   *
   * Given, the field names this route while `value` is null, which is how a
   * caller that has never pinned one still shows what will be used.
   */
  defaultRoute?: ModelRoute | null
  /** Called with the route the reader picked. */
  onChange: (route: ModelRoute) => void
  /** Reads one route's reasoning levels. Omitted, the level control is not drawn. */
  onReadEfforts?: (route: ModelRoute) => Promise<ModelEfforts>
  /** Whether the field refuses input. */
  disabled?: boolean
  /** The field's id, so a `<label htmlFor>` can name it. */
  id?: string
}

/**
 * Name one route the way a row names it.
 *
 * @param route - the route to name.
 * @param groups - the catalog, for display names.
 */
function routeLabel(route: ModelRoute, groups: readonly ModelGroup[]): string {
  const group = groups.find(entry => entry.provider === route.provider)
  const model = group?.models.find((entry: ModelOption) => entry.id === route.model)
  return `${group?.name ?? route.provider} / ${model?.name ?? route.model}`
}

/**
 * The level one route pins, as the row's control spells it.
 *
 * @param route - the route to read.
 */
function effortOf(route: ModelRoute | null): string {
  return route?.reasoningEffort ?? DEFAULT_EFFORT
}

/**
 * Render the shared model picker.
 *
 * @param props - the catalog, the stored route, and the callbacks.
 * @returns the field and, while open, its portaled panel.
 */
export function ModelPicker(props: ModelPickerProps): ReactElement {
  const {
    labels,
    groups,
    value,
    defaultRoute = null,
    onChange,
    onReadEfforts,
    disabled = false,
    id,
  } = props

  const generatedId = useId()
  const fieldId = id ?? `${generatedId}-field`
  const pickerId = `${generatedId}-picker`
  /**
   * The CSS anchor the field and the portaled panel share.
   *
   * `useId` returns a value containing colons, which an `anchor-name` may not
   * hold, so they are dropped. One custom property carries the name into the
   * trigger's `anchor-name` and the panel's `position-anchor`.
   */
  const anchorName = `--dsh-ui-model-${generatedId.replaceAll(':', '')}`
  const anchorStyle: CSSProperties & Record<'--dsh-ui-model-anchor', string> = {
    '--dsh-ui-model-anchor': anchorName,
  }

  const fieldRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const thumbRef = useRef<HTMLSpanElement | null>(null)
  /** Model keys whose level list has been asked for, so one row asks once. */
  const effortsAsked = useRef<Set<string>>(new Set())

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<readonly string[]>([])
  const [effortOpen, setEffortOpen] = useState<string | null>(null)
  const [effortLists, setEffortLists] = useState<Readonly<Record<string, readonly string[]>>>({})
  const [effortFailures, setEffortFailures] = useState<readonly string[]>([])
  const [effortLoading, setEffortLoading] = useState<readonly string[]>([])
  const [layout, setLayout] = useState<PickerLayout>({
    width: PICKER_WIDTH_INITIAL,
    zIndex: PICKER_Z_BASE + PICKER_Z_STEP,
    side: 'bottom',
  })

  /**
   * Close the panel and forget what was typed into it.
   *
   * Stable because the layer hook takes it in its own effect dependencies: a
   * fresh function per keystroke would re-register the panel's layer on every
   * render.
   */
  const close = useCallback((): void => {
    setOpen(false)
    setQuery('')
    setEffortOpen(null)
  }, [])

  // A catalog that was replaced while the list was open must not keep a row's
  // level list from being read again under the new one.
  useEffect(() => {
    effortsAsked.current.clear()
    setEffortLists({})
    setEffortFailures([])
    setEffortLoading([])
  }, [groups])

  /**
   * Place the overlay thumb over the rows.
   *
   * The list hides its native bar because the platform's scrollbars are real
   * width: those pixels came out of the rows' right edge, leaving a provider
   * band short of the panel's edge. The thumb drawn here is the same bar overlaid
   * on the rows' own padding, so the layout is one width whether the catalog
   * overflows or not.
   *
   * The result is written straight to the element rather than kept in state. The
   * thumb is a pure function of the list's geometry, and a state copy would have
   * to be re-measured after the render that write itself causes — a scrollport
   * whose content and viewport shrink by different amounts can then answer with
   * different numbers on each pass, and a layout effect that sets state on every
   * render loops until React gives up.
   */
  const measureThumb = useCallback((): void => {
    const list = listRef.current
    const thumb = thumbRef.current
    if (list === null || thumb === null) return
    const { scrollTop, scrollHeight, clientHeight } = list
    if (scrollHeight <= clientHeight + 1) {
      if (thumb.style.display !== 'none') thumb.style.display = 'none'
      return
    }
    const height = Math.max(PICKER_THUMB_MIN, Math.round((clientHeight / scrollHeight) * clientHeight))
    const top = Math.round((scrollTop / (scrollHeight - clientHeight)) * (clientHeight - height))
    thumb.style.display = ''
    thumb.style.top = `${top}px`
    thumb.style.height = `${height}px`
  }, [])

  // The rows move without the list firing a scroll event — a fold, a search, a
  // catalog that just arrived — so the thumb is re-placed after those renders
  // too. The effect writes no state, so nothing it does can make it run again.
  useLayoutEffect(() => {
    if (!open) return
    measureThumb()
    window.addEventListener('resize', measureThumb)
    return () => window.removeEventListener('resize', measureThumb)
  }, [open, measureThumb, query, collapsed, groups])

  // What CSS anchor positioning cannot know: how wide the field made the panel,
  // which side of it has room, and how high the page stacks its layers. The panel
  // is portaled to the body, so its layer is read off the field's own ancestors
  // rather than guessed at.
  useLayoutEffect(() => {
    if (!open) return
    const measure = (): void => {
      const trigger = fieldRef.current
      if (trigger === null) return
      const rect = trigger.getBoundingClientRect()
      const width = Math.max(PICKER_WIDTH_MIN, Math.min(rect.width, window.innerWidth - PICKER_MARGIN * 2))
      const below = window.innerHeight - rect.bottom - PICKER_GAP - PICKER_MARGIN
      const above = rect.top - PICKER_GAP - PICKER_MARGIN
      // The panel's height is fixed, so the only question the viewport answers is
      // which side can hold it. Below is the reader's first guess, so it is
      // preferred unless it cannot fit the panel at all.
      const openUp = below < PICKER_HEIGHT && above > below
      let layer = 0
      for (let node = trigger.parentElement; node !== null && node !== document.body; node = node.parentElement) {
        const value = Number(window.getComputedStyle(node).zIndex)
        if (Number.isFinite(value)) layer = Math.max(layer, value)
      }
      const next: PickerLayout = {
        width,
        zIndex: Math.max(layer + PICKER_Z_STEP, PICKER_Z_BASE),
        side: openUp ? 'top' : 'bottom',
      }
      setLayout(current => (
        current.width === next.width && current.zIndex === next.zIndex && current.side === next.side
          ? current
          : next
      ))
    }
    measure()
    // A scroll of the panel's own list must not change the field's side or room.
    const followScroll = (event: Event): void => {
      if (event.target instanceof Node && panelRef.current?.contains(event.target) === true) return
      measure()
    }
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', followScroll, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', followScroll, true)
    }
  }, [open])

  useModalLayer(panelRef, open, close)

  /**
   * Close the panel on a click anywhere but the field, the panel, or a menu row.
   *
   * The platform's outside-pointer rule is restated here because the level
   * control's menu is portaled to the body — a list inside the panel's
   * scrollport would be clipped — and that portaled list is outside both the
   * field and the panel by the platform's test. A level's click would then close
   * the panel before the row could record it. Menu rows are the panel's own
   * business, so they count as inside.
   */
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent): void => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (fieldRef.current?.contains(target) === true) return
      if (panelRef.current?.contains(target) === true) return
      if (target instanceof Element && target.closest('[role="menu"]') !== null) return
      close()
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [close, open])

  const knownRoutes = new Set(groups.flatMap(group =>
    group.models.map(model => routeKey({ provider: group.provider, model: model.id }))))
  // A saved route the current catalog does not know is kept as a row of its own:
  // it is still what the host stores, and hiding it would make the next write
  // silently replace it.
  const staleRoute = value !== null && !knownRoutes.has(routeKey(value)) ? value : null
  // The field speaks the effective route — the stored one, or the host's default
  // while nothing is stored — in the same terms a row uses.
  const effective = value ?? defaultRoute
  const triggerLabel = effective === null
    ? labels.unknown
    : `${routeLabel(effective, groups)} / ${effortOf(effective)}`

  const needle = query.trim().toLowerCase()
  const matches = (text: string): boolean => text.toLowerCase().includes(needle)
  // A provider whose own name matches keeps every model: a reader naming the
  // provider is looking for the group, not for one row inside it.
  const visibleGroups = needle === ''
    ? groups
    : groups
      .map(group => {
        const providerHit = matches(group.name) || matches(group.provider)
        const models = providerHit
          ? group.models
          : group.models.filter(model => matches(model.name) || matches(model.id))
        return { ...group, models }
      })
      .filter(group => group.models.length > 0)
  const staleVisible = staleRoute !== null && (needle === '' || matches(routeLabel(staleRoute, groups)))

  const choose = useCallback((next: ModelRoute): void => {
    onChange(next)
    close()
  }, [close, onChange])

  /** Fold one provider's models away, or bring them back. */
  const toggleGroup = (provider: string): void => {
    setCollapsed(current => current.includes(provider)
      ? current.filter(entry => entry !== provider)
      : [...current, provider])
  }

  /**
   * Read one row's level list, once per model.
   *
   * The list is adapter metadata and has to be resolved per model, so it is read
   * when the row's control is opened rather than with the catalog. A failed read
   * is kept beside its row and shown there: it is not the page's failure, and the
   * row must not pretend the model offers no level.
   */
  const loadEfforts = (route: ModelRoute): void => {
    if (onReadEfforts === undefined) return
    const key = routeKey(route)
    if (effortsAsked.current.has(key)) return
    effortsAsked.current.add(key)
    setEffortLoading(current => [...current, key])
    void onReadEfforts(route).then(result => {
      setEffortLoading(current => current.filter(entry => entry !== key))
      if (result?.ok === true) {
        const efforts = Array.isArray(result.efforts)
          ? result.efforts.filter((effort): effort is string => typeof effort === 'string' && effort !== '')
          : []
        setEffortLists(current => ({ ...current, [key]: efforts }))
        return
      }
      setEffortLists(current => ({ ...current, [key]: [] }))
      setEffortFailures(current => (current.includes(key) ? current : [...current, key]))
    })
  }

  /** Open one row's level control, or close it when it is already open. */
  const toggleEfforts = (route: ModelRoute): void => {
    const key = routeKey(route)
    if (effortOpen === key) {
      setEffortOpen(null)
      return
    }
    setEffortOpen(key)
    loadEfforts(route)
  }

  /**
   * Draw one model row and the level control that row owns.
   *
   * The two are separate controls rather than one: naming a model is not naming a
   * level, and a reader who wants `high` should not have to reopen the list after
   * choosing the model. The row shows the level its route currently pins, and the
   * control opens the adapter's levels in the platform's `Menu` — a short list of
   * named levels is what a menu is, and its portal keeps it from being clipped by
   * the panel's scrollport.
   */
  const renderRouteRow = (route: ModelRoute, label: string, chosen: boolean): ReactElement => {
    const key = routeKey(route)
    const pinned = chosen && value !== null ? value.reasoningEffort ?? null : null
    const levelOpen = effortOpen === key
    const efforts = effortLists[key] ?? []
    // A saved level the adapter no longer lists is still what this route stores,
    // so it is kept beside the current ones instead of quietly disappearing.
    const orphan = pinned !== null && !efforts.includes(pinned) ? [pinned] : []

    // `Default` first, then the adapter's levels: the order the host resolves a
    // route in, and the order the row's own control states its answer.
    const items: MenuEntry[] = [{ id: EFFORT_DEFAULT_ID, label: DEFAULT_EFFORT }]
    if (effortLoading.includes(key)) {
      items.push({ type: 'label', id: `${key}-loading`, text: labels.effortLoading })
    } else if (effortFailures.includes(key)) {
      // The read is per model, so its failure is that row's alone: the list says
      // so where the levels would be, rather than passing the model off as one
      // with nothing to choose.
      items.push({ type: 'label', id: `${key}-failed`, text: labels.effortFailed })
    }
    for (const effort of [...efforts, ...orphan]) {
      items.push({ id: effort, label: effort })
    }

    const closeEfforts = (): void => {
      setEffortOpen(current => (current === key ? null : current))
    }

    return (
      <div key={key} className="dsh-ui-model-row" data-selected={chosen}>
        <button
          type="button"
          className="dsh-ui-model-row-name"
          aria-pressed={chosen}
          onClick={() => choose(route)}
        >
          <span className="dsh-ui-model-row-text">{label}</span>
          {chosen
            ? <span className="dsh-ui-model-row-check" aria-hidden="true"><IconCheck /></span>
            : null}
        </button>
        {onReadEfforts === undefined
          ? null
          : (
            <Menu
              open={levelOpen}
              className="dsh-ui-model-effort-control"
              anchor={(
                <button
                  type="button"
                  className="dsh-ui-model-row-effort"
                  aria-haspopup="menu"
                  aria-expanded={levelOpen}
                  aria-label={labels.effort.replace('{effort}', pinned ?? DEFAULT_EFFORT)}
                  onClick={() => toggleEfforts(route)}
                >
                  <span>{pinned ?? DEFAULT_EFFORT}</span>
                  <span className="dsh-ui-model-row-arrow" aria-hidden="true">
                    <IconChevronDown />
                  </span>
                </button>
              )}
              items={items}
              selectedId={pinned ?? EFFORT_DEFAULT_ID}
              onSelect={(selected) => {
                closeEfforts()
                choose(selected === EFFORT_DEFAULT_ID
                  ? { provider: route.provider, model: route.model }
                  : { provider: route.provider, model: route.model, reasoningEffort: selected })
              }}
              onClose={closeEfforts}
              // The control is the row's right end, so the list opens back across
              // the model names instead of off the panel's own edge.
              align="end"
              side="bottom"
              portal
            />
          )}
      </div>
    )
  }

  return (
    <div className="dsh-ui-model">
      <div className="dsh-ui-model-field">
        <button
          ref={fieldRef}
          id={fieldId}
          type="button"
          className="dsh-ui-model-trigger"
          style={anchorStyle}
          aria-expanded={open}
          aria-controls={open ? pickerId : undefined}
          aria-haspopup="listbox"
          disabled={disabled}
          onClick={() => {
            setOpen(current => !current)
            setQuery('')
            setEffortOpen(null)
          }}
        >
          <span className="dsh-ui-model-value">{triggerLabel}</span>
          <span className="dsh-ui-model-chevron" data-open={open} aria-hidden="true">
            <IconChevronDown />
          </span>
        </button>
      </div>

      {open
        ? createPortal(
            <div
              id={pickerId}
              ref={panelRef}
              className="dsh-ui-model-popover"
              role="group"
              aria-label={labels.label}
              data-side={layout.side}
              style={{
                ...anchorStyle,
                // The stylesheet draws the gap the side decision above measured
                // with, so PICKER_GAP stays the single source.
                '--dsh-ui-model-gap': `${PICKER_GAP}px`,
                width: layout.width,
                height: PICKER_HEIGHT,
                zIndex: layout.zIndex,
              } as CSSProperties}
            >
              <div className="dsh-ui-model-search">
                <input
                  type="text"
                  className="dsh-ui-model-input"
                  value={query}
                  placeholder={labels.search}
                  aria-label={labels.search}
                  spellCheck={false}
                  onChange={event => setQuery(event.target.value)}
                />
              </div>
              <div className="dsh-ui-model-listwrap">
                <div className="dsh-ui-model-list" ref={listRef} onScroll={measureThumb}>
                  {staleVisible && staleRoute !== null
                    ? renderRouteRow(
                      staleRoute,
                      labels.unavailable.replace('{route}', routeLabel(staleRoute, groups)),
                      true,
                    )
                    : null}
                  {staleVisible
                    ? <div className="dsh-ui-model-rule" role="presentation" />
                    : null}
                  {visibleGroups.map(group => {
                    // A search expands every group it matched: a folded provider
                    // would hide the very rows the query found.
                    const expanded = needle !== '' || !collapsed.includes(group.provider)
                    return (
                      <div key={group.provider} className="dsh-ui-model-group">
                        {/* The provider's name stays at the top of the list while
                            its models scroll under it, so a row is never left
                            without the group it belongs to. The band carries its
                            own fill for that reason: the rows passing under it
                            must not show through. */}
                        <div className="dsh-ui-model-group-sticky">
                          <button
                            type="button"
                            className="dsh-ui-model-group-head"
                            aria-expanded={expanded}
                            onClick={() => toggleGroup(group.provider)}
                          >
                            <span className="dsh-ui-model-group-name">{group.name}</span>
                            <span className="dsh-ui-model-group-arrow" data-open={expanded} aria-hidden="true">
                              <IconChevronRight />
                            </span>
                          </button>
                        </div>
                        {expanded
                          ? group.models.map(option => renderRouteRow(
                            { provider: group.provider, model: option.id },
                            option.name,
                            value !== null && routeKey(value) === routeKey({ provider: group.provider, model: option.id }),
                          ))
                          : null}
                      </div>
                    )
                  })}
                  {!staleVisible && visibleGroups.length === 0
                    ? <p className="dsh-ui-model-empty">{labels.searchEmpty}</p>
                    : null}
                </div>
                {/* Always mounted and styled by `measureThumb`: the thumb's
                    presence is geometry, not a render decision. It starts empty
                    and invisible and the layout effect places it before the
                    first paint. */}
                <span ref={thumbRef} className="dsh-ui-model-thumb" aria-hidden="true" />
              </div>
            </div>,
            document.body,
          )
        : null}

      {groups.length === 0
        ? <p className="dsh-ui-model-note">{labels.empty}</p>
        : null}
    </div>
  )
}
