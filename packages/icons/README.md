# @dsh-cool/icons

A private, client-only React icon set shared by the plugins in this repository.

The main entry draws every glyph as a normal `.tsx` component, so a plugin bundle
inlines only the icons it imports. There is no runtime asset fetch, no SVG
loader, and no codegen step.

A second collection lives at `@dsh-cool/icons/shell`: the DSH shell's own product
icons, re-exported from `@deepseek-ai/dsh-client-ui-primitives` so a plugin never
names that module itself. Those glyphs draw from the shell's icon sprite rather
than from files in this package; see [Shell icons](#shell-icons).

## Usage

The package is a workspace-only dev dependency. It is inlined into each plugin's
client bundle by `@dsh-cool/tsdown-config`, so it must not move to
`dependencies`.

```json
{
  "devDependencies": {
    "@dsh-cool/icons": "workspace:*"
  }
}
```

```tsx
import { IconPlus, IconTrash } from '@dsh-cool/icons'

<IconPlus />
<IconTrash size={14} className="danger" />
```

Every icon from the main entry accepts the same props:

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `number` | Square edge in px. Defaults to `16`. |
| `className` | `string` | Extra class for the seat that owns layout. |
| `title` | `string` | Accessible name. Without it the glyph is `aria-hidden`. |

The artwork draws in `currentColor`, so the surrounding control owns the hover,
disabled, and danger colors. The `size` attribute is a presentation attribute;
a CSS rule such as `.dsh-cg-icon svg { width: 13px }` still overrides it.

## Adding an icon

1. Create `src/<name>.tsx` with a function component:

   ```tsx
   import type { ReactElement } from 'react'
   import { IconBase, type IconProps } from './icon.js'

   export function IconBookmark(props: IconProps): ReactElement {
     return (
       <IconBase {...props} viewBox="0 0 24 24">
         <path
           fill="none"
           stroke="currentColor"
           strokeLinecap="round"
           strokeLinejoin="round"
           strokeWidth="2"
           d="M6 4h12v17l-6-5l-6 5z"
         />
       </IconBase>
     )
   }
   ```

2. Re-export it from `src/index.ts`.
3. Run `pnpm --filter @dsh-cool/icons check`.

Conventions:

- 24×24 viewBox unless the artwork needs another grid (the npm mark is 128×128).
- Use `currentColor` for monochrome glyphs; brand marks may keep their own colors.
- Do not set `width`/`height`/`xmlns` on the root — `IconBase` owns those.
- Keep the artwork's own `strokeWidth`; the set is not forced to one weight.
- The `title` prop is for an accessible name. A label on the surrounding control
  is better for menu rows and icon buttons.

SVG attribute names follow JSX casing: `stroke-width` → `strokeWidth`,
`stroke-linecap` → `strokeLinecap`, `fill-rule` → `fillRule`, `class` →
`className`.

## Local icons

A plugin-specific glyph does not have to live here. Import `IconBase` and use the
same root contract:

```tsx
import { IconBase, type IconProps } from '@dsh-cool/icons'

export function IconLocal(props: IconProps) {
  return (
    <IconBase {...props} viewBox="0 0 24 24">
      <path d="…" fill="none" stroke="currentColor" strokeWidth="2" />
    </IconBase>
  )
}
```

## Shell icons

`@dsh-cool/icons/shell` re-exports the DSH shell's product icon set. A plugin
imports it the same way, and the module stays external in the client bundle —
the page's module table answers it, exactly like the controls `@dsh-cool/ui`
re-exports — so no artwork is inlined a second time.

```tsx
import {
  IconChevronDownOutlineRegular,
  IconTrashOutlineMedium,
} from '@dsh-cool/icons/shell'

<IconChevronDownOutlineRegular className="ct-select-chevron" />
```

The names carry the glyph and its weight: `…Regular` is the shell's one-pixel
stroke, `…Medium` its 1.3px stroke. Two differences from the local set:

- The props are `size` and `className` only. There is no `title`: shell glyphs are
  decorative and named by the control around them.
- The default `size` is the size the artwork was drawn at, not a fixed 16. Pass
  `size` to place a glyph on another metric.

Each component renders `<use href="#dsw-icon-<glyph>-<weight>">`, so it draws
nothing until the document has the shell's icon sprite. The app's `ui-theme`
installs that sprite, so a plugin only has to import the component. The catalog
shows the collection by installing the same sprite from the shell's own
`ICON_SYMBOLS` map.

Adding one is a re-export in `src/shell.ts` next to the others. The list is
explicit rather than `export *`, so the surface a plugin may draw with stays
readable and the two weights of a glyph stay side by side.

## Icon catalog

The catalog is a dev-only Vite page under `catalog/`. It is not exported from the
package and is never imported by a plugin.

```bash
pnpm --filter @dsh-cool/icons dev:catalog
```

It is a display-only catalog: every icon exported by `src/index.ts` and
`src/shell.ts` is shown with its component name and its source — a custom source
file, or the sprite glyph and symbol id for a shell icon. Two segmented controls
switch between the collections (Shell / Custom) and, while Shell is selected,
between the two stroke weights (Regular / Medium), so the two sets are never
mixed in one wall. The header reports the whole catalog's total, and the right
end of the filter row reports how many icons the current collection, weight and
search leave. The page installs the shell's icon sprite from `ICON_SYMBOLS`
before rendering. A single search field matches component names, file names,
glyph names and symbol ids inside the active filter; it also accepts plain words
(`tree corner`). There are no size, color, or copy controls. The page uses the
Mono light theme, keeps its header pinned while scrolling, and centers each
icon's component and source names.

A static build is available with:

```bash
pnpm --filter @dsh-cool/icons build:catalog
pnpm --filter @dsh-cool/icons preview:catalog
```

## DOM injection

This package exports React components, not SVG strings. A plugin that writes
markup into shell-owned DOM (the theme palette and session archive navigation
icons are examples) should keep that string local to the plugin. If such cases
grow, render the component into the seat with `createRoot` from
`react-dom/client` instead.

## Notes

- The package is `private` and source-only. `pnpm -r publish` skips it.
- If it ever needs to be published, add a build that emits `lib/` and switch
  `exports` to the built files; the component API does not change.
- Most artwork comes from Lucide Icons; the GitHub mark is from Bootstrap
  Icons and the npm mark is from Devicon. See `THIRD_PARTY_NOTICES.md`.
- Individual icon files intentionally omit per-file source comments. Provenance
  and license texts live in `THIRD_PARTY_NOTICES.md`, which must travel with any
  distribution that inlines the artwork.
