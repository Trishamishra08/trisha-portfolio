// End-to-end API test against a throwaway in-memory MongoDB.  Run: npm test
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server'
import sharp from 'sharp'
import request from 'supertest'
import type { Site } from '@portfolio/shared'

const ORIGIN = 'http://localhost:5174'
const EMAIL = 'admin@example.com'
const PASSWORD = 'correct horse battery staple'

let mongo: MongoMemoryServer
let uploadDir: string
let app: import('express').Express
let disconnect: () => Promise<void>
let seedSite: Site

before(async () => {
  mongo = await MongoMemoryServer.create()
  uploadDir = await mkdtemp(path.join(tmpdir(), 'pf-uploads-'))
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGO_URI: mongo.getUri('portfolio'),
    JWT_ACCESS_SECRET: 'a'.repeat(48),
    JWT_REFRESH_SECRET: 'b'.repeat(48),
    IP_HASH_SALT: 'c'.repeat(24),
    CORS_ORIGINS: `http://localhost:5173,${ORIGIN}`,
    UPLOAD_DIR: uploadDir,
    PUBLIC_URL: 'http://api.test',
  })
  // env is read on import, so the app is imported after it's set
  const { connectDb, disconnectDb } = await import('../src/config/db')
  const { createApp } = await import('../src/app')
  const { seedDatabase } = await import('../src/services/seed.service')
  const { upsertAdmin } = await import('../src/services/auth.service')
  await connectDb(process.env.MONGO_URI!)
  disconnect = disconnectDb
  seedSite = JSON.parse(await readFile(new URL('../../frontend/src/content/site.json', import.meta.url), 'utf8'))
  await seedDatabase(seedSite)
  await upsertAdmin(EMAIL, PASSWORD)
  app = createApp()
})

after(async () => {
  await disconnect?.()
  await mongo?.stop()
  if (uploadDir) await rm(uploadDir, { recursive: true, force: true })
})

/** Signs in once and reuses the cookie (the login route is rate-limited). */
let session: string | undefined
async function signIn() {
  if (session) return session
  const res = await request(app).post('/api/v1/auth/login').set('Origin', ORIGIN).send({ email: EMAIL, password: PASSWORD })
  assert.equal(res.status, 200)
  const cookies = res.headers['set-cookie'] as unknown as string[]
  session = cookies.map((c) => c.split(';')[0]).join('; ')
  return session
}

describe('public API', () => {
  test('GET /site returns the seeded content with a version and cache headers', async () => {
    const res = await request(app).get('/api/v1/site')
    assert.equal(res.status, 200)
    assert.equal(res.body.settings.firstName, 'Trisha')
    assert.equal(res.body.sections.length, seedSite.sections.length)
    assert.equal(res.body.projects.length, 3)
    assert.match(res.body.version, /^[a-f\d]{24}$/)
    assert.ok(res.headers['etag'])
    assert.match(res.headers['cache-control'], /s-maxage/)
    assert.equal(res.body.projects[0].order, undefined, 'internal fields stay private')
  })

  test('GET /site answers 304 when the ETag matches', async () => {
    const first = await request(app).get('/api/v1/site')
    const second = await request(app).get('/api/v1/site').set('If-None-Match', first.headers['etag'])
    assert.equal(second.status, 304)
  })

  test('POST /messages validates, stores, and silently drops honeypot hits', async () => {
    const bad = await request(app).post('/api/v1/messages').send({ name: '', email: 'nope', message: '' })
    assert.equal(bad.status, 400)
    assert.equal(bad.body.success, false)

    const good = await request(app).post('/api/v1/messages').send({ name: 'Ada', email: 'ada@example.com', message: 'Hello!' })
    assert.equal(good.status, 201)

    const bot = await request(app).post('/api/v1/messages').send({ name: 'Bot', email: 'bot@example.com', message: 'spam', website: 'http://spam' })
    assert.equal(bot.status, 201)

    const cookie = await signIn()
    const inbox = await request(app).get('/api/v1/admin/messages').set('Cookie', cookie)
    assert.equal(inbox.body.data.length, 1)
    assert.equal(inbox.body.data[0].name, 'Ada')
    assert.equal(inbox.body.data[0].status, 'new')
  })

  test('unknown routes return a JSON 404', async () => {
    const res = await request(app).get('/api/v1/nope')
    assert.equal(res.status, 404)
    assert.equal(res.body.success, false)
  })
})

describe('auth', () => {
  test('admin routes need a session', async () => {
    const res = await request(app).get('/api/v1/admin/settings')
    assert.equal(res.status, 401)
  })

  test('wrong password is rejected without saying which part was wrong', async () => {
    const res = await request(app).post('/api/v1/auth/login').set('Origin', ORIGIN).send({ email: EMAIL, password: 'wrong password!!' })
    assert.equal(res.status, 401)
    assert.equal(res.body.message, 'Invalid email or password')
  })

  test('writes from an origin outside the allowlist are refused', async () => {
    const res = await request(app).post('/api/v1/auth/login').set('Origin', 'https://evil.example').send({ email: EMAIL, password: PASSWORD })
    assert.equal(res.status, 403)
  })

  test('login sets httpOnly strict cookies and /me works; the hash never leaks', async () => {
    const res = await request(app).post('/api/v1/auth/login').set('Origin', ORIGIN).send({ email: EMAIL, password: PASSWORD })
    const cookies = (res.headers['set-cookie'] as unknown as string[]).join('\n')
    assert.match(cookies, /pf_access=.*HttpOnly/)
    assert.match(cookies, /SameSite=Strict/)
    assert.equal(res.body.data.passwordHash, undefined)
    const cookie = await signIn()
    const me = await request(app).get('/api/v1/auth/me').set('Cookie', cookie)
    assert.equal(me.body.data.email, EMAIL)
  })
})

describe('editing and publishing', () => {
  test('edits stay private until Publish, then go live', async () => {
    const cookie = await signIn()
    const patch = await request(app).patch('/api/v1/admin/sections/about').set('Cookie', cookie).set('Origin', ORIGIN)
      .send({ content: { greeting: 'Hello from the admin panel' } })
    assert.equal(patch.status, 200)
    assert.equal(patch.body.data.content.greeting, 'Hello from the admin panel')
    assert.ok(patch.body.data.content.statement, 'other fields are kept (merge)')

    const about = (site: Site) => site.sections.find((s) => s.key === 'about') as Extract<Site['sections'][number], { key: 'about' }>
    const before = await request(app).get('/api/v1/site')
    assert.notEqual(about(before.body).content.greeting, 'Hello from the admin panel')

    const preview = await request(app).get('/api/v1/admin/preview').set('Cookie', cookie)
    assert.equal(about(preview.body.data).content.greeting, 'Hello from the admin panel')

    const pub = await request(app).post('/api/v1/admin/publish').set('Cookie', cookie).set('Origin', ORIGIN).send({ note: 'test' })
    assert.equal(pub.status, 201)
    const live = await request(app).get('/api/v1/site')
    assert.equal(about(live.body).content.greeting, 'Hello from the admin panel')
    assert.equal(live.body.version, pub.body.data.id)
  })

  test('section content is validated against its schema', async () => {
    const cookie = await signIn()
    const res = await request(app).patch('/api/v1/admin/sections/about').set('Cookie', cookie).set('Origin', ORIGIN)
      .send({ content: { notAField: 'x' } })
    assert.equal(res.status, 400)
  })

  test('hiding and reordering sections changes the published site', async () => {
    const cookie = await signIn()
    await request(app).patch('/api/v1/admin/sections/process').set('Cookie', cookie).set('Origin', ORIGIN).send({ enabled: false })
    const keys = seedSite.sections.map((s) => s.key).reverse()
    const order = await request(app).put('/api/v1/admin/sections/order').set('Cookie', cookie).set('Origin', ORIGIN).send({ keys })
    assert.equal(order.status, 200)
    await request(app).post('/api/v1/admin/publish').set('Cookie', cookie).set('Origin', ORIGIN)
    const live = await request(app).get('/api/v1/site')
    const liveKeys = live.body.sections.map((s: { key: string }) => s.key)
    assert.ok(!liveKeys.includes('process'))
    assert.equal(liveKeys[0], 'contact')
  })

  test('project CRUD, reorder and the published flag', async () => {
    const cookie = await signIn()
    const created = await request(app).post('/api/v1/admin/projects').set('Cookie', cookie).set('Origin', ORIGIN).send({
      slug: 'new-shop', name: 'New Shop', kind: 'Test', period: '2027', commits: '1', role: 'Solo', summary: 'A test project',
      stack: ['React'], highlights: [], accent: 'brand', mockup: 'image', published: false,
    })
    assert.equal(created.status, 201)
    const id = created.body.data.id

    const dup = await request(app).post('/api/v1/admin/projects').set('Cookie', cookie).set('Origin', ORIGIN).send({ ...created.body.data, id: undefined })
    assert.equal(dup.status, 409, 'slug must be unique')

    const list = await request(app).get('/api/v1/admin/projects').set('Cookie', cookie)
    const ids: string[] = list.body.data.map((p: { id: string }) => p.id)
    const reordered = await request(app).put('/api/v1/admin/projects/order').set('Cookie', cookie).set('Origin', ORIGIN)
      .send({ ids: [id, ...ids.filter((x) => x !== id)] })
    assert.equal(reordered.body.data[0].slug, 'new-shop')

    await request(app).post('/api/v1/admin/publish').set('Cookie', cookie).set('Origin', ORIGIN)
    let live = await request(app).get('/api/v1/site')
    assert.ok(!live.body.projects.some((p: { slug: string }) => p.slug === 'new-shop'), 'unpublished items stay hidden')

    await request(app).patch(`/api/v1/admin/projects/${id}`).set('Cookie', cookie).set('Origin', ORIGIN).send({ published: true })
    await request(app).post('/api/v1/admin/publish').set('Cookie', cookie).set('Origin', ORIGIN)
    live = await request(app).get('/api/v1/site')
    assert.equal(live.body.projects[0].slug, 'new-shop')

    const del = await request(app).delete(`/api/v1/admin/projects/${id}`).set('Cookie', cookie).set('Origin', ORIGIN)
    assert.equal(del.status, 200)
  })

  test('revisions can be listed and restored', async () => {
    const cookie = await signIn()
    const revs = await request(app).get('/api/v1/admin/revisions').set('Cookie', cookie)
    assert.ok(revs.body.data.length >= 3)
    const oldest = revs.body.data.at(-1)
    const restored = await request(app).post(`/api/v1/admin/revisions/${oldest.id}/restore`).set('Cookie', cookie).set('Origin', ORIGIN)
    assert.equal(restored.status, 201)
    const live = await request(app).get('/api/v1/site')
    assert.equal(live.body.sections.length, seedSite.sections.length, 'back to the seeded layout')
  })
})

describe('media', () => {
  test('uploads an image, strips it down, uses it as a portrait, and protects it from deletion', async () => {
    const cookie = await signIn()
    const png = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#2748f0' } }).png().toBuffer()

    const up = await request(app).post('/api/v1/admin/media').set('Cookie', cookie).set('Origin', ORIGIN)
      .field('alt', 'Portrait of Trisha').attach('file', png, 'me.png')
    assert.equal(up.status, 201)
    assert.equal(up.body.data.width, 2400, 'capped at 2400px')
    assert.equal(up.body.data.height, 1600)
    assert.match(up.body.data.lqip, /^data:image\/webp;base64,/)
    const mediaId = up.body.data.id

    const served = await request(app).get(new URL(up.body.data.url).pathname)
    assert.equal(served.status, 200)
    assert.equal(served.headers['content-type'], 'image/png')

    await request(app).patch('/api/v1/admin/sections/about').set('Cookie', cookie).set('Origin', ORIGIN).send({ images: { portrait: mediaId } })
    await request(app).post('/api/v1/admin/publish').set('Cookie', cookie).set('Origin', ORIGIN)
    const live = await request(app).get('/api/v1/site')
    const about = live.body.sections.find((s: { key: string }) => s.key === 'about')
    assert.equal(about.images.portrait.alt, 'Portrait of Trisha')
    assert.equal(about.images.portrait.width, 2400)

    const blocked = await request(app).delete(`/api/v1/admin/media/${mediaId}`).set('Cookie', cookie).set('Origin', ORIGIN)
    assert.equal(blocked.status, 409)
    assert.deepEqual(blocked.body.details.usedBy, ['section:about'])
  })

  test('rejects files whose bytes are not an allowed image, whatever their name', async () => {
    const cookie = await signIn()
    const fake = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
    const res = await request(app).post('/api/v1/admin/media').set('Cookie', cookie).set('Origin', ORIGIN).attach('file', fake, 'innocent.png')
    assert.equal(res.status, 400)
  })
})
