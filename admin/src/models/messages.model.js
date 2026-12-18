import { http } from './http.js'

export const MessagesModel = {
  list: (status) => http.get(`/admin/messages${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  setStatus: (id, status) => http.patch(`/admin/messages/${id}`, { status }),
}
