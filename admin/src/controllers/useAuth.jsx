import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AuthModel } from '../models/auth.model.js'
import { API_URL, setUnauthorizedHandler } from '../models/http.js'

const AuthContext = createContext(null)

/** Who is signed in. status: 'checking' → 'signed-in' | 'signed-out'. */
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    setUnauthorizedHandler(() => { setAdmin(null); setStatus('signed-out') })
    AuthModel.me()
      .then((a) => { setAdmin(a); setStatus('signed-in') })
      .catch(() => setStatus('signed-out'))
  }, [])

  const login = useCallback(async (email, password) => {
    const a = await AuthModel.login(email, password)
    setAdmin(a)
    setStatus('signed-in')
  }, [])

  const logout = useCallback(async () => {
    await AuthModel.logout().catch(() => {})
    setAdmin(null)
    setStatus('signed-out')
  }, [])

  const value = useMemo(() => ({ admin, status, login, logout, apiUrl: API_URL }), [admin, status, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export const useAuth = () => useContext(AuthContext)
