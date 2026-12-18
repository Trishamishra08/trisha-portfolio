import { verifyAccess } from '../services/auth.service.js'

export const ACCESS_COOKIE = 'pf_access'
export const REFRESH_COOKIE = 'pf_refresh'

/** Rejects the request unless it carries a valid admin access cookie. */
export const requireAdmin = (req, _res, next) => {
  req.admin = verifyAccess(req.cookies?.[ACCESS_COOKIE])
  next()
}
