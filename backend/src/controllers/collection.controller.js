import { collectionServices } from '../services/collection.service.js'
import { ok } from '../utils/http.js'

/** One controller shape for every list collection; the service decides which model it touches. */
export function createCollectionController(service) {
  const id = (p) => String(p.id)
  return {
    list: async (_req, res) => {
      ok(res, await service.list())
    },
    get: async (req, res) => {
      ok(res, await service.get(id(req.params)))
    },
    create: async (req, res) => {
      ok(res, await service.create(req.body), 201)
    },
    update: async (req, res) => {
      ok(res, await service.update(id(req.params), req.body))
    },
    remove: async (req, res) => {
      await service.remove(id(req.params))
      ok(res, null)
    },
    reorder: async (req, res) => {
      ok(res, await service.reorder(req.body.ids))
    },
  }
}

/** One ready-made controller per list collection, keyed by its URL name. */
export const collectionControllers = Object.fromEntries(Object.entries(collectionServices).map(([name, service]) => [name, createCollectionController(service)]))
