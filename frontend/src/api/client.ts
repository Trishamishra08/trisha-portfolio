import type { Site } from '../types'

/** Base URL of the backend, e.g. https://api.example.com. Empty = no backend (static content only). */
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${res.status}`)
  return res.json() as Promise<T>
}

export const fetchSite = (signal?: AbortSignal) => request<Site>('/site', { signal })

export const sendMessage = (body: { name: string; email: string; message: string; website?: string }) =>
  request<{ success: boolean }>('/messages', { method: 'POST', body: JSON.stringify(body) })
