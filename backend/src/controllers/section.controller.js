import { SectionKeySchema } from '@portfolio/shared'
import * as sections from '../services/section.service.js'
import { ok } from '../utils/http.js'

export const list = async (_req, res) => {
  ok(res, await sections.listSections())
}

export const patch = async (req, res) => {
  const key = SectionKeySchema.parse(req.params.key)
  ok(res, await sections.patchSection(key, req.body))
}

export const reorder = async (req, res) => {
  ok(res, await sections.reorderSections(req.body.keys))
}
