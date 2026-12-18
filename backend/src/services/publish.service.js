import { isValidObjectId } from 'mongoose'
import { env } from '../config/env.js'
import { Snapshot } from '../models/snapshot.model.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../utils/logger.js'
import { buildSite } from './site.service.js'

/** Ask Vercel to rebuild the public site so the new content is baked in. Never blocks or fails a publish. */
function triggerDeploy() {
  if (!env.VERCEL_DEPLOY_HOOK) return
  fetch(env.VERCEL_DEPLOY_HOOK, { method: 'POST', signal: AbortSignal.timeout(10_000) })
    .then((r) => logger.info({ status: r.status }, 'deploy hook called'))
    .catch((err) => logger.warn({ err }, 'deploy hook failed'))
}

const summary = (s) => ({
  id: String(s._id),
  createdAt: s.createdAt,
  publishedBy: s.publishedBy ? String(s.publishedBy) : null,
  note: s.note ?? '',
})

export async function publish(adminId, note = '') {
  const data = await buildSite({ publishedOnly: true })
  const snap = await Snapshot.create({ data, publishedBy: adminId, note })
  logger.info({ snapshot: String(snap._id), adminId }, 'site published')
  triggerDeploy()
  return summary(snap)
}

export async function latestSnapshot() {
  return Snapshot.findOne().sort({ createdAt: -1 }).lean()
}

export async function listRevisions(limit = 30) {
  const snaps = await Snapshot.find().sort({ createdAt: -1 }).limit(limit).select('-data').lean()
  return snaps.map(summary)
}

/** Rolls the live site back by republishing an older snapshot's data as a new snapshot. */
export async function restoreRevision(id, adminId) {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid id')
  const old = await Snapshot.findById(id).lean()
  if (!old) throw ApiError.notFound('Revision not found')
  const snap = await Snapshot.create({ data: old.data, publishedBy: adminId, note: `Restored ${id}` })
  triggerDeploy()
  return summary(snap)
}
