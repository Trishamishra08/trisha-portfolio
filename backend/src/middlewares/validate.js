/** Replaces req.body with the parsed, trimmed, default-filled result; zod errors go to errorHandler as 400s. */
export const validate = (schema) => (req, _res, next) => {
  req.body = schema.parse(req.body ?? {})
  next()
}
