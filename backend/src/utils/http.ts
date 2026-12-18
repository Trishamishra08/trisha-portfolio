import type { Response } from 'express'

/** One response envelope for the whole API: { success, data } or { success: false, message }. */
export const ok = <T>(res: Response, data: T, status = 200) => res.status(status).json({ success: true, data })
