import { http } from './http.js'

export const PublishModel = {
  publish: (note) => http.post('/admin/publish', { note }),
  revisions: () => http.get('/admin/revisions'),
  restore: (id) => http.post(`/admin/revisions/${id}/restore`),
  preview: () => http.get('/admin/preview'),
}
