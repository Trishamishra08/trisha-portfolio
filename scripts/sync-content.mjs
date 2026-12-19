// Brings the bundled content (frontend/src/content/site.json) into the running backend's database
// through the admin API. The admin panel is the source of truth, so by default this only ADDS what
// the database lacks: new section labels, new projects, a project's clip / screens / cover when it
// has none, and list items when a list is empty. Nothing you edited in the admin panel changes, and
// nothing is published: review it in the admin panel and press Publish.
//
//   node scripts/sync-content.mjs               add what is missing
//   node scripts/sync-content.mjs --overwrite   replace settings, section text, project text and
//                                               lists with site.json, then publish
//
// Env: API_URL (default http://localhost:4000), ADMIN_ORIGIN (default http://localhost:5174),
//      ADMIN_EMAIL / ADMIN_PASSWORD (default: backend/.env, then the dev admin).
import { readFile } from 'node:fs/promises'

const OVERWRITE = process.argv.includes('--overwrite')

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

console.log(OVERWRITE ? 'mode: overwrite with site.json' : 'mode: add what is missing (admin edits are kept)')

// settings: text fields only, so an uploaded résumé or share image stays
if (OVERWRITE) {
  const { resume, ogImage, ...text } = site.settings
  const current = await call('GET', '/admin/settings')
  await call('PUT', '/admin/settings', { ...current, ...text })
  console.log('settings replaced')
}

const dbSections = await call('GET', '/admin/sections')
for (const s of site.sections) {
  if (OVERWRITE) {
    await call('PATCH', `/admin/sections/${s.key}`, { navLabel: s.navLabel, label: s.label, title: s.title, content: s.content })
    continue
  }
  const db = dbSections.find((x) => x.key === s.key)
  // bundled photos (intro portrait, about photo) when the section has none yet
  for (const [slot, m] of Object.entries(s.images ?? {})) {
    if (m?.url?.startsWith('/') && !db?.images?.[slot]) {
      await call('PATCH', `/admin/sections/${s.key}`, { images: { [slot]: await upload(m) } })
      console.log(`section ${s.key}: added ${slot} photo`)
    }
  }
  const have = db?.content ?? {}
  const missing = Object.fromEntries(Object.entries(s.content).filter(([k]) => !(k in have)))
  if (Object.keys(missing).length) {
    await call('PATCH', `/admin/sections/${s.key}`, { content: missing })
    console.log(`section ${s.key}: added ${Object.keys(missing).join(', ')}`)
  }
}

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
  if (!found) {
    await call('POST', '/admin/projects', fields)
    console.log(`project ${p.slug}: added`)
  } else if (OVERWRITE) {
    await call('PATCH', `/admin/projects/${found.id}`, fields)
  } else {
    // only the media it was missing
    const media = Object.fromEntries(['cover', 'clip', 'screens', 'screenStyle'].filter((k) => k in fields).map((k) => [k, fields[k]]))
    if (Object.keys(media).length) {
      await call('PATCH', `/admin/projects/${found.id}`, media)
      console.log(`project ${p.slug}: added ${Object.keys(media).join(', ')}`)
    }
  }
}
// keep the order of site.json (overwrite only: in the admin panel you may have reordered them)
if (OVERWRITE) {
  const saved = await call('GET', '/admin/projects')
  const ids = site.projects.map((p) => saved.find((x) => x.slug === p.slug)?.id).filter(Boolean)
  const rest = saved.filter((x) => !ids.includes(x.id)).map((x) => x.id)
  await call('PUT', '/admin/projects/order', { ids: [...ids, ...rest] })
  console.log('projects', site.projects.length)
}

// simple lists: replaced when overwriting, otherwise filled only when empty
for (const [collection, items] of [
  ['services', site.services],
  ['skills', site.skillGroups],
  ['steps', site.steps],
  ['timeline', site.timeline],
  ['stats', site.stats],
]) {
  const existing = await call('GET', `/admin/${collection}`)
  if (!OVERWRITE && existing.length) continue
  for (const old of existing) await call('DELETE', `/admin/${collection}/${old.id}`)
  for (const item of items) await call('POST', `/admin/${collection}`, item)
  console.log(collection, items.length)
}

if (OVERWRITE) {
  await call('POST', '/admin/publish', {})
  console.log('published')
} else {
  console.log('done: nothing published; check the admin panel and press Publish')
}
