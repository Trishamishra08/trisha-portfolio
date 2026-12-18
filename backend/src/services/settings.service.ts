import type { SettingsInput } from '@portfolio/shared'
import { Settings } from '../models/settings.model'
import { ApiError } from '../utils/ApiError'

export async function getSettings() {
  const doc = await Settings.findOne({ key: 'site' })
  if (!doc) throw ApiError.notFound('Site settings missing: run `npm run seed`')
  return doc
}

export const updateSettings = (input: SettingsInput) =>
  Settings.findOneAndUpdate({ key: 'site' }, { $set: input }, { new: true, upsert: true, runValidators: true })
