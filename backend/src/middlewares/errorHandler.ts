import type { ErrorRequestHandler, RequestHandler } from 'express'
import multer from 'multer'
import mongoose from 'mongoose'
import { ZodError } from 'zod'
import { isProd } from '../config/env'
import { ApiError } from '../utils/ApiError'

export const notFound: RequestHandler = (req, _res, next) => next(ApiError.notFound(`No route for ${req.method} ${req.path}`))

/** Turns every thrown error into { success: false, message, details? } with the right status. */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let status = 500
  let message = 'Something went wrong'
  let details: unknown

  if (err instanceof ApiError) {
    status = err.status; message = err.message; details = err.details
  } else if (err instanceof ZodError) {
    status = 400; message = 'Validation failed'
    details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
  } else if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is larger than 5 MB' : err.message
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400; message = `Invalid ${err.path}`
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400; message = 'Validation failed'
    details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }))
  } else if (err?.code === 11000) {
    status = 409; message = 'Already exists'; details = err.keyValue
  } else if (err?.type === 'entity.parse.failed') {
    status = 400; message = 'Malformed JSON'
  } else if (err?.type === 'entity.too.large') {
    status = 413; message = 'Request body too large'
  }

  if (status >= 500) req.log?.error({ err }, 'unhandled error')
  res.status(status).json({
    success: false,
    message,
    ...(details !== undefined ? { details } : {}),
    ...(!isProd && status >= 500 ? { stack: err?.stack } : {}),
  })
}
