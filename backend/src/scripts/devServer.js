// npm run dev:local -w backend
// Zero-setup development: starts a local MongoDB (kept in backend/.devdb), seeds it from
// frontend/src/content/site.json on first run, makes a dev admin, then starts the API.
// Not for production: use a real MongoDB (Atlas) and `npm start` there.
import { mkdir, readFile } from 'node:fs/promises'
import { MongoMemoryServer } from 'mongodb-memory-server'

const dbPath = new URL('../../.devdb', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
await mkdir(dbPath, { recursive: true })
const mongo = await MongoMemoryServer.create({ instance: { dbPath, port: 27018, storageEngine: 'wiredTiger' } })

// dev-only defaults; real values from .env win
const defaults = {
  NODE_ENV: 'development',
  MONGO_URI: mongo.getUri('portfolio'),
  JWT_ACCESS_SECRET: 'dev-access-secret-dev-access-secret-0000',
  JWT_REFRESH_SECRET: 'dev-refresh-secret-dev-refresh-secret-000',
  IP_HASH_SALT: 'dev-ip-hash-salt-0000',
}
for (const [k, v] of Object.entries(defaults)) process.env[k] ||= v

const { connectDb } = await import('../config/db.js')
const { seedDatabase } = await import('../services/seed.service.js')
const { upsertAdmin } = await import('../services/auth.service.js')

await connectDb(process.env.MONGO_URI)
const site = JSON.parse(await readFile(new URL('../../../frontend/src/content/site.json', import.meta.url), 'utf8'))
const seeded = await seedDatabase(site)
const email = process.env.ADMIN_EMAIL || 'admin@example.com'
const password = process.env.ADMIN_PASSWORD || 'admin-password-123'
await upsertAdmin(email, password)
console.log(`\n[dev] MongoDB on ${process.env.MONGO_URI}\n[dev] ${seeded.seeded ? 'seeded content' : 'content already present'}\n[dev] admin login: ${email} / ${password}\n`)

process.on('SIGINT', async () => { await mongo.stop(); process.exit(0) })
process.on('SIGTERM', async () => { await mongo.stop(); process.exit(0) })
await import('../server.js')
