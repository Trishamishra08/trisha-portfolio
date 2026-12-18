import { env } from './config/env.js'
import { connectDb, disconnectDb } from './config/db.js'
import { createApp } from './app.js'
import { logger } from './utils/logger.js'

await connectDb(env.MONGO_URI)
const server = createApp().listen(env.PORT, () => logger.info(`api listening on :${env.PORT}`))

// let in-flight requests finish on deploys / restarts
const shutdown = (signal) => {
  logger.info({ signal }, 'shutting down')
  server.close(async () => {
    await disconnectDb()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
