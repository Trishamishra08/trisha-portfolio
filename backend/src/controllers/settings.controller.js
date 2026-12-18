import { getSettings, updateSettings } from '../services/settings.service.js'
import { ok } from '../utils/http.js'

export const get = async (_req, res) => {
  ok(res, await getSettings())
}
export const update = async (req, res) => {
  ok(res, await updateSettings(req.body))
}
