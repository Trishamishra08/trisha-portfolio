import type { CookieOptions, RequestHandler, Response } from 'express'
import { isProd } from '../config/env'
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../middlewares/auth'
import { Admin } from '../models/admin.model'
import * as auth from '../services/auth.service'
import { ApiError } from '../utils/ApiError'
import { ok } from '../utils/http'

const base: CookieOptions = { httpOnly: true, secure: isProd, sameSite: 'strict' }
const REFRESH_PATH = '/api/v1/auth'

function setSession(res: Response, tokens: { access: string; refresh: string }) {
  res.cookie(ACCESS_COOKIE, tokens.access, { ...base, path: '/', maxAge: auth.ACCESS_TTL_S * 1000 })
  res.cookie(REFRESH_COOKIE, tokens.refresh, { ...base, path: REFRESH_PATH, maxAge: auth.REFRESH_TTL_S * 1000 })
}

export const login: RequestHandler = async (req, res) => {
  const { admin, tokens } = await auth.login(req.body.email, req.body.password)
  setSession(res, tokens)
  ok(res, admin)
}

export const refresh: RequestHandler = async (req, res) => {
  const { admin, tokens } = await auth.refresh(req.cookies?.[REFRESH_COOKIE])
  setSession(res, tokens)
  ok(res, admin)
}

export const logout: RequestHandler = async (req, res) => {
  try {
    const claims = auth.verifyAccess(req.cookies?.[ACCESS_COOKIE])
    await auth.logoutEverywhere(claims.sub)
  } catch { /* already signed out */ }
  res.clearCookie(ACCESS_COOKIE, { ...base, path: '/' })
  res.clearCookie(REFRESH_COOKIE, { ...base, path: REFRESH_PATH })
  ok(res, null)
}

export const me: RequestHandler = async (req, res) => {
  const admin = await Admin.findById(req.admin!.sub)
  if (!admin) throw ApiError.unauthorized()
  ok(res, admin)
}
