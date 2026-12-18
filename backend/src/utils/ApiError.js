/** An error with an HTTP status that is safe to show to the client. */
export class ApiError extends Error {
  status
  details
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
  static badRequest = (msg, details) => new ApiError(400, msg, details)
  static unauthorized = (msg = 'Not signed in') => new ApiError(401, msg)
  static forbidden = (msg = 'Forbidden') => new ApiError(403, msg)
  static notFound = (msg = 'Not found') => new ApiError(404, msg)
  static conflict = (msg, details) => new ApiError(409, msg, details)
}
