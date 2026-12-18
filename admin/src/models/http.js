/**
 * The only place the admin talks to the network.
 * - Sends the session cookies (credentials: 'include').
 * - On a 401, refreshes the session once and retries, so a 15-minute access
 *   token never interrupts editing.
 * - Unwraps the API envelope { success, data } and throws HttpError otherwise.
 */
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '')

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

let onUnauthorized = () => {}
/** The auth controller registers what to do when the session is gone for good. */
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

function send(path, { method = 'GET', body, form } = {}) {
  const headers = { Accept: 'application/json' }
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  return fetch(`${API_URL}/api/v1${path}`, { method, headers, body: payload, credentials: 'include' })
}

let refreshing = null
function refreshSession() {
  refreshing ??= send('/auth/refresh', { method: 'POST' }).then((r) => r.ok).catch(() => false).finally(() => { refreshing = null })
  return refreshing
}

export async function request(path, opts = {}) {
  let res
  try {
    res = await send(path, opts)
  } catch {
    throw new HttpError(0, `Can't reach the API at ${API_URL}. Is the backend running?`)
  }

  if (res.status === 401 && !path.startsWith('/auth/')) {
    if (await refreshSession()) res = await send(path, opts)
  }

  const json = res.status === 204 || res.status === 304 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) onUnauthorized()
    throw new HttpError(res.status, json?.message || `Request failed (${res.status})`, json?.details)
  }
  return json && typeof json === 'object' && 'data' in json ? json.data : json
}

export const http = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  upload: (path, form) => request(path, { method: 'POST', form }),
}
