// Runs before `vite build`. When CONTENT_API_URL is set (e.g. on Vercel), it pulls the
// latest published content from the backend and bakes it into the build, so visitors
// get it with zero API latency. Without it, the committed src/content/site.json is used.
import { writeFile } from 'node:fs/promises'

const base = (process.env.CONTENT_API_URL || process.env.VITE_API_URL || '').replace(/\/$/, '')
const out = new URL('../src/content/site.json', import.meta.url)

if (!base) {
  console.log('[content] no CONTENT_API_URL, using committed src/content/site.json')
  process.exit(0)
}

try {
  const res = await fetch(`${base}/api/v1/site`, { signal: AbortSignal.timeout(15_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const site = await res.json()
  if (!site?.settings || !Array.isArray(site.sections)) throw new Error('unexpected response shape')
  await writeFile(out, JSON.stringify(site, null, 2) + '\n')
  console.log(`[content] baked snapshot ${site.version} from ${base}`)
} catch (err) {
  // never fail a deploy because the API is briefly down: ship the last committed content
  console.warn(`[content] could not fetch from ${base} (${err.message}); using committed content`)
}
