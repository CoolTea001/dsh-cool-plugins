import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const require = createRequire(import.meta.url)

/**
 * The shell's icon module, reached through the package's own `./src/*` export.
 *
 * `src/shell.ts` re-exports from the primitives barrel, which is right for a
 * plugin bundle — the page's module table answers that specifier — and wrong
 * here, because the barrel also imports Shiki, KaTeX and the Markdown pipeline.
 * The catalog only draws glyphs, so it resolves the bare specifier to the icon
 * source file the barrel re-exports from. The artwork stays the shell's own;
 * only the module graph is smaller.
 */
const SHELL_ICONS = require.resolve('@deepseek-ai/dsh-client-ui-primitives/src/icons/index.tsx')

export default defineConfig({
  // The catalog is its own page under `catalog/`; it is not part of the package API.
  root: fileURLToPath(new URL('./catalog', import.meta.url)),
  base: './',
  plugins: [react()],
  resolve: {
    alias: [{ find: /^@deepseek-ai\/dsh-client-ui-primitives$/, replacement: SHELL_ICONS }],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
