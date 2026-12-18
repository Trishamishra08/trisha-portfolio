import type { RequestHandler } from 'express'
import * as publishing from '../services/publish.service'
import { ok } from '../utils/http'

const noteOf = (body: unknown) => {
  const note = (body as { note?: unknown })?.note
  return typeof note === 'string' ? note.slice(0, 200) : ''
}

export const publish: RequestHandler = async (req, res) => { ok(res, await publishing.publish(req.admin!.sub, noteOf(req.body)), 201) }
export const revisions: RequestHandler = async (_req, res) => { ok(res, await publishing.listRevisions()) }
export const restore: RequestHandler = async (req, res) => { ok(res, await publishing.restoreRevision(String(req.params.id), req.admin!.sub), 201) }
