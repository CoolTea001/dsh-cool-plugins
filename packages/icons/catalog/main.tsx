import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import { Fragment, useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { ICON_SYMBOLS } from '@deepseek-ai/dsh-client-ui-primitives/src/icons/artwork.ts'
import { IconSearch } from '../src/index.js'
import * as icons from '../src/index.js'
import * as shellIcons from '../src/shell.js'
import './catalog.css'

const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Publish the shell's product icon set as the sprite its icons reference.
 *
 * Every shell icon renders `<use href="#dsw-icon-…">` and draws nothing until
 * the sprite exists — the `ui-theme` plugin normally installs it for the app.
 * This page has no app around it, so it installs the same sprite from the same
 * `ICON_SYMBOLS` map: the artwork is the shell's own, and a themed glyph is out
 * of scope because this page shows one appearance.
 */
function installIconSprite(): void {
  const sprite = document.createElementNS(SVG_NS, 'svg')
  sprite.setAttribute('aria-hidden', 'true')
  sprite.setAttribute('data-dsh-icon-sprite', '')
  sprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'

  for (const [id, markup] of Object.entries(ICON_SYMBOLS)) {
    const source = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement
    const symbol = document.createElementNS(SVG_NS, 'symbol')
    for (const { name, value } of source.attributes) {
      // A nested document repeats these; on a symbol they would re-scope the
      // whole sprite or restate the namespace the page already has.
      if (name === 'xmlns' || name.startsWith('xmlns:')) continue
      symbol.setAttribute(name, value)
    }
    symbol.id = id
    symbol.append(...[...source.childNodes].map((node) => document.importNode(node, true)))
    sprite.append(symbol)
  }

  document.body.prepend(sprite)
}

installIconSprite()

/** Which collection a glyph belongs to, and with it the entry to import. */
type IconSource = 'shell' | 'custom'

/** The shell draws every glyph at two stroke weights. */
type ShellWeight = 'regular' | 'medium'

interface IconEntry {
  name: string
  /**
   * What a reader copies to get this component. The two collections are two
   * entries of the same package, not two packages.
   */
  specifier: '@dsh-cool/icons' | '@dsh-cool/icons/shell'
  /** Custom: the source file. Shell: the sprite glyph the component draws. */
  detail: string
  /** The full hover text: entry and, for a shell glyph, its symbol id. */
  title: string
  source: IconSource
  /** Only a shell glyph has one; the local set draws a single weight. */
  weight?: ShellWeight
  /** Pre-lowered text the search field matches, including what is shown. */
  haystack: string
  Icon: (props: { size?: number }) => ReactElement
}

/** `IconNewChatOutline` → `new-chat-outline`, the kebab name the artwork uses. */
function kebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

function fileNameOf(name: string): string {
  return `${kebabCase(name.replace(/^Icon/, ''))}.tsx`
}

/**
 * Name the sprite glyph behind a shell icon.
 *
 * The component name carries the glyph and the weight, and the shell names its
 * symbols `dsw-icon-<glyph>-<weight>`; deriving one from the other keeps the
 * catalog from carrying a second table of facts the package already encodes.
 */
function shellGlyphOf(name: string): string {
  const match = /^Icon(.+)(Regular|Medium)$/.exec(name)
  if (match === null) return name
  return kebabCase(match[1])
}

function shellSymbolOf(name: string): string {
  const match = /^Icon(.+)(Regular|Medium)$/.exec(name)
  if (match === null) return name
  return `dsw-icon-${kebabCase(match[1])}-${match[2].toLowerCase()}`
}

/** The weight a shell component name carries; custom icons have none. */
function shellWeightOf(name: string): ShellWeight {
  return name.endsWith('Medium') ? 'medium' : 'regular'
}

function entryHaystack(name: string, specifier: string, detail: string, source: IconSource): string {
  // Offer the words a reader types: the component's camel case and the
  // artwork's kebab case, each also as plain words ("TreeCorner",
  // "tree-corner", "tree corner").
  const words = `${name} ${name.replace(/([a-z0-9])([A-Z])/g, '$1 $2')} ${detail} ${detail.replace(/-/g, ' ')}`
  const collection = source === 'shell' ? 'shell sprite' : 'custom local'
  return `${words} ${specifier} ${collection}`.toLowerCase()
}

/**
 * The catalog reflects both public barrels: `src/index.ts` for the custom set
 * and `src/shell.ts` for the shell's product glyphs. An icon missing from
 * either barrel is missing here too, which is exactly what a consumer can
 * import.
 */
const entries: IconEntry[] = [
  ...Object.entries(icons)
    .filter(
      ([name, value]) =>
        name !== 'IconBase' &&
        /^Icon[A-Z]/.test(name) &&
        typeof value === 'function',
    )
    .map(([name, Icon]) => {
      const specifier = '@dsh-cool/icons' as const
      const detail = fileNameOf(name)
      return {
        name,
        specifier,
        detail,
        title: `${specifier} · ${detail}`,
        source: 'custom' as const,
        haystack: entryHaystack(name, specifier, detail, 'custom'),
        Icon: Icon as IconEntry['Icon'],
      }
    }),
  ...Object.entries(shellIcons)
    .filter(([name, value]) => /^Icon[A-Z]/.test(name) && typeof value === 'function')
    .map(([name, Icon]) => {
      const specifier = '@dsh-cool/icons/shell' as const
      const detail = shellGlyphOf(name)
      const symbol = shellSymbolOf(name)
      return {
        name,
        specifier,
        detail,
        title: `${specifier} · ${symbol}`,
        source: 'shell' as const,
        weight: shellWeightOf(name),
        haystack: entryHaystack(name, specifier, `${detail} ${symbol}`, 'shell'),
        Icon: Icon as IconEntry['Icon'],
      }
    }),
].sort((a, b) => a.name.localeCompare(b.name))

/** The two collections the segmented control switches between. */
const COLLECTIONS = [
  { value: 'shell', label: 'Shell' },
  { value: 'custom', label: 'Custom' },
] as const satisfies readonly { value: IconSource; label: string }[]

/** The shell's two stroke weights, offered only while Shell is selected. */
const WEIGHTS = [
  { value: 'regular', label: 'Regular' },
  { value: 'medium', label: 'Medium' },
] as const satisfies readonly { value: ShellWeight; label: string }[]

/** Matches the grid's `minmax()` in `catalog.css`; the sheet narrows to it. */
const CELL_WIDTH = 200

/**
 * The component name, with a break opportunity at each camel-case boundary.
 *
 * The weight variants share a long prefix — `IconChevronsUpDownOutline` — so a
 * card narrow enough for the grid cuts `…Medium` and `…Regular` to the same
 * string. Wrapping instead of truncating keeps both readable, and `<wbr>` makes
 * the break land between words rather than in the middle of one.
 */
function IconName({ name }: { name: string }): ReactElement {
  const parts = name.match(/[A-Z][a-z0-9]*|[a-z0-9]+/g) ?? [name]
  return (
    <p className="icon-name">
      {parts.map((part, index) => (
        <Fragment key={`${part}-${index}`}>
          {index === 0 ? null : <wbr />}
          {part}
        </Fragment>
      ))}
    </p>
  )
}

interface SegmentedOption<T extends string> {
  value: T
  label: string
}

/**
 * One filter: a label and a small group of mutually exclusive buttons.
 *
 * The page draws the control instead of importing the shell's
 * `SegmentedControl`: this package is the icon boundary, and pulling the whole
 * control set in for a catalog filter would make the preview depend on a
 * module it is meant to stay independent of. A group of `aria-pressed` buttons
 * is the whole contract a two-option filter needs.
 */
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly SegmentedOption<T>[]
  onChange: (value: T) => void
}): ReactElement {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="segment"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function App(): ReactElement {
  const [query, setQuery] = useState('')
  const [collection, setCollection] = useState<IconSource>('shell')
  const [weight, setWeight] = useState<ShellWeight>('regular')
  const [columns, setColumns] = useState(0)
  const gridRef = useRef<HTMLUListElement>(null)

  // The two controls narrow the catalog before the search does: a reader picks
  // the collection, then the weight, then looks for a name inside it.
  const pool = useMemo(
    () =>
      entries.filter(
        (entry) =>
          entry.source === collection &&
          (collection !== 'shell' || entry.weight === weight),
      ),
    [collection, weight],
  )

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === '') return pool
    return pool.filter(({ haystack }) => haystack.includes(needle))
  }, [pool, query])

  useEffect(() => {
    const grid = gridRef.current
    if (grid === null) return

    const measure = (): void => {
      const template = getComputedStyle(grid).gridTemplateColumns
      const count = template === 'none' ? 0 : template.trim().split(/\s+/).length
      setColumns((current) => (current === count ? current : count))
    }

    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }

    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    return () => observer.disconnect()
  }, [visible.length])

  const remaining =
    columns > 0 && visible.length % columns !== 0
      ? columns - (visible.length % columns)
      : 0

  const filtered = query.trim() !== ''
  const collectionLabel =
    collection === 'shell' ? `Shell icons, ${weight} weight` : 'Custom icons'
  const sheetStyle = filtered
    ? {
        width: `${Math.max(Math.min(visible.length, 7), 1) * CELL_WIDTH + 2}px`,
        maxWidth: '100%',
      }
    : undefined

  return (
    <div className="catalog">
      <header className="topbar">
        <div className="brand">
          <h1>@dsh-cool/icons</h1>
          <p className="brand-meta" title="Every icon in both collections">
            {entries.length} icons
          </p>
        </div>

        <label className="search">
          <span className="sr-only">Search icons</span>
          <IconSearch size={14} className="search-icon" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search..."
            autoComplete="off"
            spellCheck={false}
          />
        </label>
      </header>

      <main className="content">
        <div className="filters">
          <div className="filters-groups">
            <Segmented
              label="Icon collection"
              value={collection}
              options={COLLECTIONS}
              onChange={setCollection}
            />
            {collection === 'shell' ? (
              <Segmented
                label="Shell icon weight"
                value={weight}
                options={WEIGHTS}
                onChange={setWeight}
              />
            ) : null}
          </div>
          <p className="filter-count" aria-live="polite">
            {visible.length} {visible.length === 1 ? 'icon' : 'icons'}
          </p>
        </div>

        {visible.length === 0 ? (
          <section className="empty" aria-labelledby="empty-title">
            <span className="empty-icon" aria-hidden="true">
              <IconSearch size={20} />
            </span>
            <h2 id="empty-title">No icons found</h2>
            <p>
              Nothing matches “{query.trim()}” in {collection === 'shell' ? `Shell · ${weight}` : 'Custom'}.
              Try a component name, file name or symbol.
            </p>
            <button type="button" onClick={() => setQuery('')}>
              Clear search
            </button>
          </section>
        ) : (
          <section
            className="sheet"
            style={sheetStyle}
            aria-label={collectionLabel}
          >
            <ul className="icon-grid" ref={gridRef}>
              {visible.map(({ name, title, detail, Icon }) => (
                <li className="icon-cell" key={name} title={title}>
                  <div className="icon-glyph">
                    <Icon size={24} />
                  </div>
                  <div className="icon-meta">
                    <IconName name={name} />
                    <p className="icon-file">{detail}</p>
                  </div>
                </li>
              ))}
              {Array.from({ length: remaining }, (_, index) => (
                <li
                  className="icon-cell icon-cell-empty"
                  key={`empty-${index}`}
                  aria-hidden="true"
                />
              ))}
            </ul>
          </section>
        )}

        <p className="footnote">
          {collection === 'shell' ? (
            <>
              Shell glyphs draw from the icon sprite the app’s <code>ui-theme</code> installs
              and are imported from <code>@dsh-cool/icons/shell</code>. This page installs the
              sprite from the shell’s own <code>ICON_SYMBOLS</code> map.
            </>
          ) : (
            <>
              Custom glyphs are this package’s own artwork, imported from{' '}
              <code>@dsh-cool/icons</code>.
            </>
          )}
        </p>
      </main>
    </div>
  )
}

const root = document.getElementById('root')
if (root === null) throw new Error('catalog: #root is missing')

createRoot(root).render(<App />)
