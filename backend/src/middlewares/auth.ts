import type { RequestHandler } from 'express'
import { verifyAccess, type AccessClaims } from '../services/auth.service'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { admin?: AccessClaims }
  }
}

export const ACCESS_COOKIE = 'pf_access'
export const REFRESH_COOKIE = 'pf_refresh'

/** Rejects the request unless it carries a valid admin access cookie. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  req.admin = verifyAccess(req.cookies?.[ACCESS_COOKIE])
  next()
}
