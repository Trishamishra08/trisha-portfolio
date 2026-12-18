import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { Admin } from '../models/admin.model.js'
import { ApiError } from '../utils/ApiError.js'

const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000
export const ACCESS_TTL_S = 15 * 60
export const REFRESH_TTL_S = 7 * 24 * 60 * 60
// compared against when the email is unknown, so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

export const hashPassword = (pw) => bcrypt.hash(pw, 12)

function issueTokens(admin) {
  const sub = String(admin._id)
  return {
    access: jwt.sign({ sub, email: admin.email }, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL_S }),
    refresh: jwt.sign({ sub, tv: admin.tokenVersion }, env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL_S }),
  }
}

export async function login(email, password) {
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash')
  if (admin?.lockUntil && admin.lockUntil.getTime() > Date.now()) {
    throw new ApiError(429, 'Too many failed attempts. Try again in a few minutes.')
  }
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH)
  if (!admin || !valid) {
    if (admin) {
      admin.failedAttempts += 1
      if (admin.failedAttempts >= MAX_ATTEMPTS) {
        admin.lockUntil = new Date(Date.now() + LOCK_MS)
        admin.failedAttempts = 0
      }
      await admin.save()
    }
    throw ApiError.unauthorized('Invalid email or password')
  }
  admin.failedAttempts = 0
  admin.lockUntil = null
  admin.lastLoginAt = new Date()
  await admin.save()
  return { admin, tokens: issueTokens(admin) }
}

export async function refresh(token) {
  if (!token) throw ApiError.unauthorized()
  let claims
  try {
    claims = jwt.verify(token, env.JWT_REFRESH_SECRET)
  } catch {
    throw ApiError.unauthorized('Session expired')
  }
  const admin = await Admin.findById(claims.sub)
  if (!admin || admin.tokenVersion !== claims.tv) throw ApiError.unauthorized('Session expired')
  return { admin, tokens: issueTokens(admin) }
}

/** Invalidates every refresh token this admin holds. */
export const logoutEverywhere = (adminId) => Admin.updateOne({ _id: adminId }, { $inc: { tokenVersion: 1 } })

export function verifyAccess(token) {
  if (!token) throw ApiError.unauthorized()
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET)
  } catch {
    throw ApiError.unauthorized('Session expired')
  }
}

export async function upsertAdmin(email, password) {
  if (password.length < 12) throw new Error('Use a password of at least 12 characters')
  const passwordHash = await hashPassword(password)
  return Admin.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: { passwordHash, failedAttempts: 0, lockUntil: null }, $inc: { tokenVersion: 1 } },
    { upsert: true, returnDocument: 'after' },
  )
}

/** The signed-in admin's profile, or 401 if the account no longer exists. */
export async function getAdmin(id) {
  const admin = await Admin.findById(id)
  if (!admin) throw ApiError.unauthorized()
  return admin
}
