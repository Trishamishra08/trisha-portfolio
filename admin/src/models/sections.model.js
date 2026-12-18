import { http } from './http.js'

export const SectionsModel = {
  list: () => http.get('/admin/sections'),
  /** Partial update: any of enabled, navLabel, label, title, content, images. */
  update: (key, patch) => http.patch(`/admin/sections/${key}`, patch),
  reorder: (keys) => http.put('/admin/sections/order', { keys }),
}
