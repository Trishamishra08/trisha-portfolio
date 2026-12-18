import { latestSnapshot } from '../services/publish.service.js'
import { buildSite } from '../services/site.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ok } from '../utils/http.js'

/** GET /api/v1/site: the latest published snapshot, one indexed read, cacheable by any CDN. */
export const getSite = async (req, res) => {
  const snap = await latestSnapshot()
  if (!snap) throw ApiError.notFound('Nothing published yet')
  const version = String(snap._id)
  const etag = `"${version}"`
  res.set('ETag', etag)
  res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400')
  if (req.get('if-none-match') === etag) {
    res.status(304).end()
    return
  }
  // returned bare (no envelope): this exact JSON is what the frontend bakes into its build
  res.json({ ...snap.data, version })
}

/** GET /api/v1/admin/preview: exactly what Publish would produce right now, for the admin preview pane. */
export const preview = async (_req, res) => {
  res.set('Cache-Control', 'no-store')
  ok(res, { ...(await buildSite({ publishedOnly: true })), version: 'preview' })
}
