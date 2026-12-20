import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const adminDir = fileURLToPath(new URL('../../admin', import.meta.url))
const outDir = fileURLToPath(new URL('../dist/admin', import.meta.url))

await build({
  root: adminDir,
  configFile: fileURLToPath(new URL('../../admin/vite.config.js', import.meta.url)),
  base: '/admin/',
  build: { outDir, emptyOutDir: true },
})
