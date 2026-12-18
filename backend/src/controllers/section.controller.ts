import type { RequestHandler } from 'express'
import { SectionKeySchema } from '@portfolio/shared'
import * as sections from '../services/section.service'
import { ok } from '../utils/http'

export const list: RequestHandler = async (_req, res) => { ok(res, await sections.listSections()) }

export const patch: RequestHandler = async (req, res) => {
  const key = SectionKeySchema.parse(req.params.key)
  ok(res, await sections.patchSection(key, req.body))
}

export const reorder: RequestHandler = async (req, res) => { ok(res, await sections.reorderSections(req.body.keys)) }
