import { isProd } from '../config/env.js'
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../middlewares/auth.js'
import { Admin } from '../models/admin.model.js'
import * as auth from '../services/auth.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ok } from '../utils/http.js'

const base = { httpOnly: true, secure: isProd, sameSite: 'strict' }
const REFRESH_PATH = '/api/v1/auth'

function setSession(res, tokens) {
  res.cookie(ACCESS_COOKIE, tokens.access, { ...base, path: '/', maxAge: auth.ACCESS_TTL_S * 1000 })
  res.cookie(REFRESH_COOKIE, tokens.refresh, { ...base, path: REFRESH_PATH, maxAge: auth.REFRESH_TTL_S * 1000 })
}

export const login = async (req, res) => {
  const { admin, tokens } = await auth.login(req.body.email, req.body.password)
  setSession(res, tokens)
  ok(res, admin)
}

export const refresh = async (req, res) => {
  const { admin, tokens } = await auth.refresh(req.cookies?.[REFRESH_COOKIE])
  setSession(res, tokens)
  ok(res, admin)
}

export const logout = async (req, res) => {
  try {
    const claims = auth.verifyAccess(req.cookies?.[ACCESS_COOKIE])
    await auth.logoutEverywhere(claims.sub)
  } catch {
    /* already signed out */
  }
  res.clearCookie(ACCESS_COOKIE, { ...base, path: '/' })
  res.clearCookie(REFRESH_COOKIE, { ...base, path: REFRESH_PATH })
  ok(res, null)
}

export const me = async (req, res) => {
  const admin = await Admin.findById(req.admin.sub)
  if (!admin) throw ApiError.unauthorized()
  ok(res, admin)
}
