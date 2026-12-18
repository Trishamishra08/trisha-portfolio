import { Settings } from '../models/settings.model.js'
import { ApiError } from '../utils/ApiError.js'

export async function getSettings() {
  const doc = await Settings.findOne({ key: 'site' })
  if (!doc) throw ApiError.notFound('Site settings missing: run `npm run seed`')
  return doc
}

export const updateSettings = (input) => Settings.findOneAndUpdate({ key: 'site' }, { $set: input }, { returnDocument: 'after', upsert: true, runValidators: true })
