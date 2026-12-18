import { corsOrigins } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * CSRF defence in depth (cookies are already SameSite=Strict): a browser always sends Origin
 * on cross-origin writes, so a write from any origin outside the allowlist is refused.
 */
export const checkOrigin = (req, _res, next) => {
  const origin = req.get('origin')
  if (!SAFE.has(req.method) && origin && !corsOrigins.includes(origin)) {
    throw ApiError.forbidden('Origin not allowed')
  }
  next()
}
