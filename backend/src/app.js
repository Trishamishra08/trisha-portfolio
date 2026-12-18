import path from 'node:path'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { corsOrigins, env } from './config/env.js'
import { dbState } from './config/db.js'
import { checkOrigin } from './middlewares/checkOrigin.js'
import { errorHandler, notFound } from './middlewares/errorHandler.js'
import { apiLimiter } from './middlewares/rateLimit.js'
import routes from './routes/index.js'
import { logger } from './utils/logger.js'

export function createApp() {
  const app = express()
  app.set('trust proxy', env.TRUST_PROXY) // real client IPs behind Nginx / Coolify / Render
  app.disable('x-powered-by')

  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== 'test' }))
  // API returns JSON only; uploads must be embeddable by the site on another origin
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(cors({ origin: corsOrigins, credentials: true }))
  app.use(compression())
  app.use(express.json({ limit: '1mb' }))
  app.use(cookieParser())

  app.use(
    '/uploads',
    express.static(path.resolve(env.UPLOAD_DIR), {
      maxAge: '365d',
      immutable: true,
      index: false,
      dotfiles: 'deny',
    }),
  )

  app.get('/health', (_req, res) => {
    const db = dbState()
    res.status(db === 'up' ? 200 : 503).json({ ok: db === 'up', db, uptime: Math.round(process.uptime()) })
  })

  app.use('/api/v1', apiLimiter, checkOrigin, routes)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
