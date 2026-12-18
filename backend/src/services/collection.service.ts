import { isValidObjectId, type Model } from 'mongoose'
import { ApiError } from '../utils/ApiError'

/** CRUD + reorder shared by every list collection (projects, services, skills, steps, timeline, stats). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createCollectionService(model: Model<any>) {
  const findOr404 = async (id: string) => {
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid id')
    const doc = await model.findById(id)
    if (!doc) throw ApiError.notFound()
    return doc
  }

  return {
    list: () => model.find().sort({ order: 1, createdAt: 1 }),

    get: findOr404,

    async create(input: object) {
      const last = await model.findOne().sort({ order: -1 }).select('order').lean<{ order?: number }>()
      return model.create({ ...input, order: (last?.order ?? -1) + 1 })
    },

    async update(id: string, input: object) {
      const doc = await findOr404(id)
      doc.set(input)
      return doc.save()
    },

    async remove(id: string) {
      const doc = await findOr404(id)
      await doc.deleteOne()
    },

    /** `ids` is the full list in its new order. */
    async reorder(ids: string[]) {
      if (!ids.every(isValidObjectId)) throw ApiError.badRequest('Invalid id in list')
      const count = await model.countDocuments({ _id: { $in: ids } })
      if (count !== ids.length || new Set(ids).size !== ids.length) throw ApiError.badRequest('Send every item id exactly once')
      await model.bulkWrite(ids.map((_id, order) => ({ updateOne: { filter: { _id }, update: { $set: { order } } } })))
      return model.find().sort({ order: 1 })
    },
  }
}
