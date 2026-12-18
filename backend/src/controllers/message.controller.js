import * as messages from '../services/message.service.js'
import { ok } from '../utils/http.js'

export const create = async (req, res) => {
  await messages.createMessage(req.body, req.ip ?? '')
  ok(res, null, 201) // same answer for honeypot hits, so bots learn nothing
}

export const list = async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined
  ok(res, await messages.listMessages(status))
}

export const setStatus = async (req, res) => {
  ok(res, await messages.setMessageStatus(String(req.params.id), req.body.status))
}
