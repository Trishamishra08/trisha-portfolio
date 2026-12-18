import type { RequestHandler } from 'express'
import { getSettings, updateSettings } from '../services/settings.service'
import { ok } from '../utils/http'

export const get: RequestHandler = async (_req, res) => { ok(res, await getSettings()) }
export const update: RequestHandler = async (req, res) => { ok(res, await updateSettings(req.body)) }
