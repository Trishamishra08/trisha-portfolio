// npm run seed            → fills an empty database from frontend/src/content/site.json
// npm run seed -- --force → wipes content collections and reseeds (uploads, messages and admins are kept)
import { readFile } from 'node:fs/promises'

import { env } from '../config/env.js'
import { connectDb, disconnectDb } from '../config/db.js'
import { seedDatabase } from '../services/seed.service.js'

const file = new URL('../../../frontend/src/content/site.json', import.meta.url)
const site = JSON.parse(await readFile(file, 'utf8'))
const force = process.argv.includes('--force')

await connectDb(env.MONGO_URI)
const result = await seedDatabase(site, { force })
console.log(
  result.seeded
    ? `Seeded content${result.published ? ' and published the first snapshot' : ''}.`
    : 'Database already has content: nothing changed. Use --force to reset it.',
)
await disconnectDb()
