import type { RequestHandler } from 'express'
import type { z } from 'zod'

/** Replaces req.body with the parsed, trimmed, default-filled result; zod errors go to errorHandler as 400s. */
export const validate = (schema: z.ZodType): RequestHandler => (req, _res, next) => {
  req.body = schema.parse(req.body ?? {})
  next()
}
