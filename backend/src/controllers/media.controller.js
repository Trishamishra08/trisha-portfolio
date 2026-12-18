import * as media from '../services/media.service.js'
import { ok } from '../utils/http.js'

const altOf = (body) => (typeof body?.alt === 'string' ? body.alt : '')

export const upload = async (req, res) => {
  ok(res, await media.uploadMedia(req.file, altOf(req.body)), 201)
}
export const list = async (_req, res) => {
  ok(res, await media.listMedia())
}
export const updateAlt = async (req, res) => {
  ok(res, await media.updateMediaAlt(String(req.params.id), altOf(req.body)))
}
export const usage = async (req, res) => {
  ok(res, { usedBy: await media.findMediaUsage(String(req.params.id)) })
}
export const remove = async (req, res) => {
  await media.deleteMedia(String(req.params.id))
  ok(res, null)
}
