import * as publishing from '../services/publish.service.js'
import { ok } from '../utils/http.js'

const noteOf = (body) => {
  const note = body?.note
  return typeof note === 'string' ? note.slice(0, 200) : ''
}

export const publish = async (req, res) => {
  ok(res, await publishing.publish(req.admin.sub, noteOf(req.body)), 201)
}
export const revisions = async (_req, res) => {
  ok(res, await publishing.listRevisions())
}
export const restore = async (req, res) => {
  ok(res, await publishing.restoreRevision(String(req.params.id), req.admin.sub), 201)
}
