import { http } from './http.js'

/** One model per list collection; they all share the same REST shape on the API. */
export function createCollectionModel(name) {
  const base = `/admin/${name}`
  return {
    list: () => http.get(base),
    get: (id) => http.get(`${base}/${id}`),
    create: (values) => http.post(base, values),
    update: (id, values) => http.patch(`${base}/${id}`, values),
    remove: (id) => http.del(`${base}/${id}`),
    reorder: (ids) => http.put(`${base}/order`, { ids }),
  }
}
