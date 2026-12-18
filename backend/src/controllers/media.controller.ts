import type { RequestHandler } from 'express'
import * as media from '../services/media.service'
import { ok } from '../utils/http'

const altOf = (body: unknown) => (typeof (body as { alt?: unknown })?.alt === 'string' ? (body as { alt: string }).alt : '')

export const upload: RequestHandler = async (req, res) => { ok(res, await media.uploadMedia(req.file, altOf(req.body)), 201) }
export const list: RequestHandler = async (_req, res) => { ok(res, await media.listMedia()) }
export const updateAlt: RequestHandler = async (req, res) => { ok(res, await media.updateMediaAlt(String(req.params.id), altOf(req.body))) }
export const usage: RequestHandler = async (req, res) => { ok(res, { usedBy: await media.findMediaUsage(String(req.params.id)) }) }
export const remove: RequestHandler = async (req, res) => { await media.deleteMedia(String(req.params.id)); ok(res, null) }
