import { useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../../controllers/useAuth.jsx'

export default function LoginPage() {
  const { status, login, apiUrl } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (status === 'signed-in') return <Navigate to="/" replace />

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const input = 'min-h-12 w-full rounded-xl border border-cream/20 bg-cream/5 px-4 text-base text-cream outline-none placeholder:text-cream/35 focus:border-terra-light'
  return (
    <div className="grid min-h-screen place-items-center bg-forest-deep px-4 text-cream">
      <div className="pointer-events-none fixed -top-40 left-1/2 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-terra/30 blur-[120px]" />
      <form onSubmit={submit} className="relative w-full max-w-sm">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-terra font-display text-xl text-cream">TM</span>
        <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight">Sign in</h1>
        <p className="mt-2 text-cream/60">Manage the content of your portfolio.</p>
        <div className="mt-8 grid gap-4">
          <label htmlFor="email" className="grid gap-1.5 text-sm font-semibold">
            Email
            <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </label>
          <label htmlFor="password" className="grid gap-1.5 text-sm font-semibold">
            Password
            <input id="password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          </label>
          {error && <p role="alert" className="rounded-xl bg-danger/20 px-4 py-3 text-sm text-cream">{error}</p>}
          <button type="submit" disabled={busy} className="mt-2 min-h-12 rounded-full bg-terra-light font-semibold text-forest-deep transition hover:bg-cream hover:text-forest-deep disabled:opacity-60">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
        <p className="mt-8 text-xs text-cream/40">API: {apiUrl}</p>
      </form>
    </div>
  )
}
