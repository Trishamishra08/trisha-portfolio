/** One response envelope for the whole API: { success, data } or { success: false, message }. */
export const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
