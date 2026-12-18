import { isValidObjectId } from 'mongoose'
import { collectionModels } from '../models/collections.model.js'
import { ApiError } from '../utils/ApiError.js'

/** CRUD + reorder shared by every list collection (projects, services, skills, steps, timeline, stats). */
export function createCollectionService(model) {
  const findOr404 = async (id) => {
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid id')
    const doc = await model.findById(id)
    if (!doc) throw ApiError.notFound()
    return doc
  }

  return {
    list: () => model.find().sort({ order: 1, createdAt: 1 }),

    get: findOr404,

    async create(input) {
      const last = await model.findOne().sort({ order: -1 }).select('order').lean()
      return model.create({ ...input, order: (last?.order ?? -1) + 1 })
    },

    async update(id, input) {
      const doc = await findOr404(id)
      doc.set(input)
      return doc.save()
    },

    async remove(id) {
      const doc = await findOr404(id)
      await doc.deleteOne()
    },

    /** `ids` is the full list in its new order. */
    async reorder(ids) {
      if (!ids.every(isValidObjectId)) throw ApiError.badRequest('Invalid id in list')
      const count = await model.countDocuments({ _id: { $in: ids } })
      if (count !== ids.length || new Set(ids).size !== ids.length) throw ApiError.badRequest('Send every item id exactly once')
      await model.bulkWrite(ids.map((_id, order) => ({ updateOne: { filter: { _id }, update: { $set: { order } } } })))
      return model.find().sort({ order: 1 })
    },
  }
}

/** One ready-made service per list collection, keyed by its URL name. */
export const collectionServices = Object.fromEntries(Object.entries(collectionModels).map(([name, model]) => [name, createCollectionService(model)]))
