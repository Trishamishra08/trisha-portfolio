import type { RequestHandler } from 'express'
import type { createCollectionService } from '../services/collection.service'
import { ok } from '../utils/http'

/** One controller shape for every list collection; the service decides which model it touches. */
export function createCollectionController(service: ReturnType<typeof createCollectionService>) {
  const id = (p: Record<string, string | string[]>) => String(p.id)
  return {
    list: (async (_req, res) => { ok(res, await service.list()) }) as RequestHandler,
    get: (async (req, res) => { ok(res, await service.get(id(req.params))) }) as RequestHandler,
    create: (async (req, res) => { ok(res, await service.create(req.body), 201) }) as RequestHandler,
    update: (async (req, res) => { ok(res, await service.update(id(req.params), req.body)) }) as RequestHandler,
    remove: (async (req, res) => { await service.remove(id(req.params)); ok(res, null) }) as RequestHandler,
    reorder: (async (req, res) => { ok(res, await service.reorder(req.body.ids)) }) as RequestHandler,
  }
}
