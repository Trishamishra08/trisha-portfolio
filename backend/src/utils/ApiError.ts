/** An error with an HTTP status that is safe to show to the client. */
export class ApiError extends Error {
  readonly status: number
  readonly details?: unknown
  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.details = details
  }
  static badRequest = (msg: string, details?: unknown) => new ApiError(400, msg, details)
  static unauthorized = (msg = 'Not signed in') => new ApiError(401, msg)
  static forbidden = (msg = 'Forbidden') => new ApiError(403, msg)
  static notFound = (msg = 'Not found') => new ApiError(404, msg)
  static conflict = (msg: string, details?: unknown) => new ApiError(409, msg, details)
}
