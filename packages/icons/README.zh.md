# @dsh-cool/icons

本仓库插件共享的私有、仅客户端 React 图标包。

主入口的每个图标都是普通的 `.tsx` 组件，插件 bundle 只会内联它实际 import 的图标。没有运行时资源请求，没有 SVG loader，也没有代码生成步骤。

另一个集合位于 `@dsh-cool/icons/shell`：DSH shell 自己的产品图标，从 `@deepseek-ai/dsh-client-ui-primitives` 再导出，插件不必直接引用该模块。这些图形来自 shell 的图标 sprite，而不是本包的文件；见 [Shell 图标](#shell-图标)。

## 使用

这是 workspace 内的 devDependency。`@dsh-cool/tsdown-config` 会把它内联进插件的 client bundle，因此不能放到 `dependencies`。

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

主入口的所有图标使用同一组 props：

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `size` | `number` | 方形边长（px），默认 `16`。 |
| `className` | `string` | 给负责布局的外层容器补充 class。 |
| `title` | `string` | 可访问名称；不传时图标为 `aria-hidden`。 |

图形使用 `currentColor` 绘制，因此 hover、disabled、danger 等颜色由外层控件决定。`size` 是 presentation attribute，`.dsh-cg-icon svg { width: 13px }` 这类 CSS 规则仍然可以覆盖它。

## 添加图标

1. 新建 `src/<name>.tsx`：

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

2. 在 `src/index.ts` 中导出。
3. 运行 `pnpm --filter @dsh-cool/icons check`。

约定：

- 默认使用 24×24 viewBox；少数图形需要别的网格时保留它自己的 viewBox（npm 标是 128×128）。
- 单色图标使用 `currentColor`；品牌标可以保留自己的颜色。
- 根节点的 `width` / `height` / `xmlns` 由 `IconBase` 负责，不要在图标文件里重复。
- 保留图形自己的 `strokeWidth`；图标集不强制统一描边粗细。
- `title` 用于可访问名称。菜单行、图标按钮这类外层已经有文案的场景，让外层控件承担标签更好。

SVG 属性按 JSX 写法：`stroke-width` → `strokeWidth`、`stroke-linecap` → `strokeLinecap`、`fill-rule` → `fillRule`、`class` → `className`。

## 插件本地图标

插件专属图形不必放进这个包。import `IconBase`，复用同一套根节点契约即可：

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

## Shell 图标

`@dsh-cool/icons/shell` 再导出 DSH shell 的产品图标集。插件照常 import；该模块在 client bundle 中保持 external —— 由页面的模块表提供，和 `@dsh-cool/ui` 再导出的控件一样 —— 因此图形不会被二次内联。

```tsx
import {
  IconChevronDownOutlineRegular,
  IconTrashOutlineMedium,
} from '@dsh-cool/icons/shell'

<IconChevronDownOutlineRegular className="ct-select-chevron" />
```

名称同时包含图形和字重：`…Regular` 是 shell 的 1px 描边，`…Medium` 是 1.3px 描边。与本地图标集有两点不同：

- props 只有 `size` 和 `className`，没有 `title`：shell 图标是装饰性的，名称由外层控件承担。
- 默认 `size` 是图形自身的绘制尺寸，而不是固定的 16。需要放到别的尺寸体系时显式传 `size`。

每个组件渲染 `<use href="#dsw-icon-<glyph>-<weight>">`，因此文档里没有 shell 的 icon sprite 时不会画出任何内容。应用里的 `ui-theme` 会安装该 sprite，插件只需要 import 组件。预览页展示这个集合的方式，也是用 shell 自己的 `ICON_SYMBOLS` 安装同一份 sprite。

新增图标时，在 `src/shell.ts` 中和其他导出并列加一行。这里刻意使用显式列表而不是 `export *`：插件可用的范围保持可读，同一图形的两个字重也保持并列。

## 图标 catalog

catalog 是 `catalog/` 下的开发用 Vite 页面，不从包入口导出，也不会被插件引用。

```bash
pnpm --filter @dsh-cool/icons dev:catalog
```

它是一个只读 catalog：列出 `src/index.ts` 和 `src/shell.ts` 导出的全部图标，同时展示组件名称和来源 —— 本地图标显示源文件名，shell 图标显示 sprite 图形和 symbol id。两组分段控制器分别切换集合（Shell / Custom）和 shell 字重（选中 Shell 时显示 Regular / Medium），两个集合不会混在同一面墙里。页头展示整个 catalog 的图标总数，筛选行右端展示当前集合、字重和搜索共同筛选后的图标数量。页面渲染前会从 `ICON_SYMBOLS` 安装 shell 的 icon sprite。搜索框在当前筛选范围内匹配组件名、文件名、图形名和 symbol id，也接受普通单词（`tree corner`）。没有尺寸、颜色或复制操作。页面使用 Mono 浅色主题，页头在滚动时固定，图标名称和来源居中展示。

静态构建：

```bash
pnpm --filter @dsh-cool/icons build:catalog
pnpm --filter @dsh-cool/icons preview:catalog
```

## DOM 注入

这个包导出的是 React 组件，不是 SVG 字符串。如果插件需要把标记写进 shell 自己的 DOM（例如 theme 的 palette、session 的 archive 导航图标），应把字符串留在插件本地。如果这类场景变多，另一种做法是用 `react-dom/client` 的 `createRoot` 把组件渲染进那个位置。

## 说明

- 包是 `private` 且源码直出的，`pnpm -r publish` 会跳过它。
- 如果将来需要发布，再增加输出 `lib/` 的构建并把 `exports` 指向产物；组件 API 不变。
- 大部分图形来自 Lucide Icons；GitHub 标来自 Bootstrap Icons，npm 标来自 Devicon。见 `THIRD_PARTY_NOTICES.md`。
- 单个图标文件有意不写来源注释；来源和许可证文本统一放在 `THIRD_PARTY_NOTICES.md`，任何内联这些图形的分发物都应保留该文件。
