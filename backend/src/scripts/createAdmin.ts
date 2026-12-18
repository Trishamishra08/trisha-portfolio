// npm run create-admin -- --email you@example.com --password "a long passphrase"
// (or set ADMIN_EMAIL / ADMIN_PASSWORD). Running it again resets that admin's password.
import { env } from '../config/env'
import { connectDb, disconnectDb } from '../config/db'
import { upsertAdmin } from '../services/auth.service'

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}
const email = arg('email') ?? process.env.ADMIN_EMAIL
const password = arg('password') ?? process.env.ADMIN_PASSWORD

if (!email || !password) {
  console.error('Usage: npm run create-admin -- --email you@example.com --password "at least 12 characters"')
  process.exit(1)
}

await connectDb(env.MONGO_URI)
try {
  const admin = await upsertAdmin(email, password)
  console.log(`Admin ready: ${admin.email}`)
} catch (err) {
  console.error((err as Error).message)
  process.exitCode = 1
}
await disconnectDb()
