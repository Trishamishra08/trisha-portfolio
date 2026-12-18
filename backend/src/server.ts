import { env } from './config/env'
import { connectDb, disconnectDb } from './config/db'
import { createApp } from './app'
import { logger } from './utils/logger'

await connectDb(env.MONGO_URI)
const server = createApp().listen(env.PORT, () => logger.info(`api listening on :${env.PORT}`))

// let in-flight requests finish on deploys / restarts
const shutdown = (signal: string) => {
  logger.info({ signal }, 'shutting down')
  server.close(async () => {
    await disconnectDb()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
