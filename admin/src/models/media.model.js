import { http } from './http.js'

export const MediaModel = {
  list: () => http.get('/admin/media'),
  upload: (file, alt) => {
    const form = new FormData()
    form.append('alt', alt ?? '')
    form.append('file', file)
    return http.upload('/admin/media', form)
  },
  updateAlt: (id, alt) => http.patch(`/admin/media/${id}`, { alt }),
  usage: (id) => http.get(`/admin/media/${id}/usage`),
  remove: (id) => http.del(`/admin/media/${id}`),
}
