import { SettingsInputSchema } from '@portfolio/shared'
import { http } from './http.js'

export const SettingsModel = {
  schema: SettingsInputSchema,
  get: () => http.get('/admin/settings'),
  save: (values) => http.put('/admin/settings', values),
}
