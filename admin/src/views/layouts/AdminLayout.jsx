import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../../controllers/useAuth.jsx'
import { usePublishController } from '../../controllers/usePublishController.js'
import Dialog from '../components/Dialog.jsx'
import { Button } from '../components/ui.jsx'

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/settings', label: 'Site settings' },
  { to: '/sections', label: 'Sections' },
  { group: 'Content' },
  { to: '/collections/projects', label: 'Projects' },
  { to: '/collections/services', label: 'Expertise' },
  { to: '/collections/skills', label: 'Skills' },
  { to: '/collections/steps', label: 'Process' },
  { to: '/collections/timeline', label: 'Timeline' },
  { to: '/collections/stats', label: 'Stats' },
  { group: 'Manage' },
  { to: '/media', label: 'Media library' },
  { to: '/messages', label: 'Messages' },
  { to: '/revisions', label: 'Publish history' },
]

function PublishButton() {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const { busy, publish } = usePublishController({ onDone: () => { setOpen(false); setNote('') } })
  return (
    <>
      <Button onClick={() => setOpen(true)}>Publish</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Publish to the live site">
        <p className="text-sand">Everything you've saved goes live, including hidden and reordered items. You can roll back from Publish history.</p>
        <label htmlFor="publish-note" className="mt-6 grid gap-1.5 text-sm font-semibold">
          Note (optional)
          <input id="publish-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="e.g. New hero banner" className="min-h-11 rounded-xl border border-cream/15 bg-forest-deep/60 px-3 text-base placeholder:text-cream/35 outline-none focus:border-terra-light" />
        </label>
        <div className="mt-8 flex justify-end gap-3">
          <Button tone="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={busy} onClick={() => publish(note)}>{busy ? 'Publishing…' : 'Publish now'}</Button>
        </div>
      </Dialog>
    </>
  )
}

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-forest-2 focus:px-4 focus:py-2">Skip to content</a>

      <aside className={`fixed inset-y-0 left-0 z-40 w-72 overflow-y-auto border-r border-cream/10 bg-forest px-5 py-6 text-cream transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-terra font-display text-cream">TM</span>
          <div>
            <p className="font-display text-lg leading-tight tracking-wide">Portfolio</p>
            <p className="text-xs text-cream/50">Admin panel</p>
          </div>
        </div>
        <nav aria-label="Admin" className="grid gap-0.5">
          {NAV.map((item, i) =>
            item.group ? (
              <p key={i} className="mt-6 mb-1 px-3 text-xs font-semibold text-cream/40">{item.group}</p>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition ${isActive ? 'bg-terra-light text-forest-deep' : 'text-cream/75 hover:bg-cream/10 hover:text-cream'}`}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>
      </aside>
      {menuOpen && <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-forest-deep/70 lg:hidden" />}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-cream/10 bg-forest-deep/90 px-4 py-3 backdrop-blur md:px-10">
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="grid h-11 w-11 place-items-center rounded-xl hover:bg-cream/5 lg:hidden">
            <span className="grid gap-1.5"><span className="block h-0.5 w-5 bg-cream" /><span className="block h-0.5 w-5 bg-cream" /><span className="block h-0.5 w-5 bg-cream" /></span>
          </button>
          <p className="hidden text-sm text-sand sm:block">Signed in as <span className="font-semibold text-cream">{admin?.email}</span></p>
          <div className="flex items-center gap-3">
            <Button tone="ghost" onClick={logout}>Sign out</Button>
            <PublishButton />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
