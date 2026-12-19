/** Base URL of the backend, e.g. https://api.example.com. Empty = no backend (static content only). */
export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? ''

async function request(path, init) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${res.status}`)
  return res.json()
}

// no-cache: always ask the server (a cheap 304 when nothing changed), so a publish shows on the next load
export const fetchSite = (signal) => request('/site', { signal, cache: 'no-cache' })

export const sendMessage = (body) => request('/messages', { method: 'POST', body: JSON.stringify(body) })
