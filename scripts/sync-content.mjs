// Copies the bundled content (frontend/src/content/site.json) into the running backend's database
// through the admin API, then publishes it. Uploaded images and project covers are left alone.
//
//   node scripts/sync-content.mjs
//
// Env: API_URL (default http://localhost:4000), ADMIN_ORIGIN (default http://localhost:5174),
//      ADMIN_EMAIL / ADMIN_PASSWORD (default: backend/.env, then the dev admin).
import { readFile } from 'node:fs/promises'

const API = process.env.API_URL ?? 'http://localhost:4000'
const ORIGIN = process.env.ADMIN_ORIGIN ?? 'http://localhost:5174'
const site = JSON.parse(await readFile(new URL('../frontend/src/content/site.json', import.meta.url), 'utf8'))

// the admin the backend creates on start, from backend/.env when there is one
const local = Object.fromEntries(
  (await readFile(new URL('../backend/.env', import.meta.url), 'utf8').catch(() => ''))
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2].trim()]),
)

let cookie = ''
async function call(method, path, body) {
  const res = await fetch(API + '/api/v1' + path, {
    method,
    headers: { Origin: ORIGIN, Cookie: cookie, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const set = res.headers.getSetCookie?.() ?? []
  if (set.length) cookie = set.map((c) => c.split(';')[0]).join('; ')
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(json)}`)
  return json?.data
}

await call('POST', '/auth/login', {
  email: process.env.ADMIN_EMAIL ?? local.ADMIN_EMAIL ?? 'admin@example.com',
  password: process.env.ADMIN_PASSWORD ?? local.ADMIN_PASSWORD ?? 'admin-password-123',
})

// settings: text fields only, so an uploaded résumé or share image stays
const { resume, ogImage, ...text } = site.settings
const current = await call('GET', '/admin/settings')
await call('PUT', '/admin/settings', { ...current, ...text })
console.log('settings')

for (const s of site.sections) {
  await call('PATCH', `/admin/sections/${s.key}`, { navLabel: s.navLabel, label: s.label, title: s.title, content: s.content })
}
console.log('sections', site.sections.length)

// uploads a bundled picture or clip (frontend/public/...) to the media library and returns its id
async function upload(media) {
  const form = new FormData()
  const bytes = await readFile(new URL('../frontend/public' + media.url, import.meta.url))
  form.append('file', new Blob([bytes], { type: media.url.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg' }), media.url.split('/').pop())
  form.append('alt', media.alt ?? '')
  const res = await fetch(API + '/api/v1/admin/media', { method: 'POST', headers: { Origin: ORIGIN, Cookie: cookie }, body: form })
  const json = await res.json()
  if (!res.ok) throw new Error('upload → ' + res.status + ' ' + JSON.stringify(json))
  return json.data.id
}

// projects are matched by slug so their ids and uploaded media survive; new ones are added.
// A bundled cover, clip or set of screens is uploaded only when the project has none yet,
// so whatever was chosen in the admin panel is never replaced.
const projects = await call('GET', '/admin/projects')
for (const p of site.projects) {
  const { cover, clip, screens, screenStyle, ...fields } = p
  const found = projects.find((x) => x.slug === p.slug)
  const local = (m) => m?.url?.startsWith('/')
  if (local(cover) && !found?.cover) fields.cover = await upload(cover)
  if (local(clip) && !found?.clip) fields.clip = await upload(clip)
  if (screens?.length && screens.every(local) && !found?.screens?.length) {
    fields.screens = []
    for (const m of screens) fields.screens.push(await upload(m))
    fields.screenStyle = screenStyle
  }
  if (found) await call('PATCH', `/admin/projects/${found.id}`, fields)
  else await call('POST', '/admin/projects', fields)
}
// keep the order of site.json
const saved = await call('GET', '/admin/projects')
const ids = site.projects.map((p) => saved.find((x) => x.slug === p.slug)?.id).filter(Boolean)
const rest = saved.filter((x) => !ids.includes(x.id)).map((x) => x.id)
await call('PUT', '/admin/projects/order', { ids: [...ids, ...rest] })
console.log('projects', site.projects.length)

// simple lists are replaced
for (const [collection, items] of [
  ['services', site.services],
  ['skills', site.skillGroups],
  ['steps', site.steps],
  ['timeline', site.timeline],
  ['stats', site.stats],
]) {
  for (const old of await call('GET', `/admin/${collection}`)) await call('DELETE', `/admin/${collection}/${old.id}`)
  for (const item of items) await call('POST', `/admin/${collection}`, item)
  console.log(collection, items.length)
}

await call('POST', '/admin/publish', {})
console.log('published')
