import { createHash } from 'node:crypto'
import { isValidObjectId } from 'mongoose'

import { env } from '../config/env.js'
import { Message } from '../models/message.model.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../utils/logger.js'

const hashIp = (ip) =>
  createHash('sha256')
    .update(env.IP_HASH_SALT + ip)
    .digest('hex')
    .slice(0, 32)

/** Optional email alert through Resend. Failures are logged, never shown to the visitor. */
function notify(m) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: env.NOTIFY_EMAIL,
      reply_to: m.email,
      subject: `Portfolio message from ${m.name}`,
      text: `${m.message}\n\n— ${m.name} <${m.email}>`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch((err) => logger.warn({ err }, 'message notification failed'))
}

/** Returns false for honeypot hits: they get the same success response but are not stored. */
export async function createMessage(input, ip) {
  if (input.website) return false
  const { website: _honeypot, ...data } = input
  await Message.create({ ...data, ipHash: hashIp(ip) })
  notify(data)
  return true
}

export const listMessages = (status) =>
  Message.find(status ? { status: String(status) } : {})
    .sort({ createdAt: -1 })
    .limit(500)

export async function setMessageStatus(id, status) {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid id')
  const doc = await Message.findByIdAndUpdate(id, { status }, { returnDocument: 'after', runValidators: true })
  if (!doc) throw ApiError.notFound()
  return doc
}
