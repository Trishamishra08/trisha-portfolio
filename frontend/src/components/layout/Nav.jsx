import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { scrollToId } from '../../hooks/useLenis'
import { useSite } from '../../state/SiteProvider'

const anchorId = (key) => (key === 'projectIndex' ? 'project-index' : key)

export default function Nav({ ready }) {
  const { settings, sections } = useSite()
  // the nav lists every enabled section the admin gave a nav label
  const nav = sections.filter((s) => s.enabled && s.navLabel).map((s) => ({ id: anchorId(s.key), label: s.navLabel }))
  const hasContact = sections.some((s) => s.key === 'contact' && s.enabled)
  const firstId = sections.find((s) => s.enabled)?.key

  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const navIds = nav.map((n) => n.id).join(',')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    navIds.split(',').forEach((id) => {
      const el = id && document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [navIds])

  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <>
      <motion.div className="bg-gold-sheen fixed top-0 left-0 z-[80] h-[3px] w-full origin-left" style={{ scaleX: progress }} />
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.8 }}
        className={`fixed top-0 right-0 left-0 z-[70] flex items-center justify-between px-6 py-4 transition-all duration-500 md:px-12 ${
          scrolled ? 'bg-paper/80 backdrop-blur-md shadow-[0_1px_0_rgba(154,107,31,.18)]' : ''
        }`}
      >
        <button onClick={() => firstId && scrollToId(anchorId(firstId))} className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-sm text-cream">{settings.monogram}</span>
          <span className="hidden sm:inline">
            {settings.firstName}
            <span className="text-brand">.</span>
          </span>
        </button>
        <nav className="hidden items-center gap-8 lg:flex">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={`relative text-sm font-medium transition-colors ${active === n.id ? 'text-brand' : 'text-ink/70 hover:text-ink'}`}
            >
              {n.label}
              {active === n.id && <motion.span layoutId="nav-dot" className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />}
            </button>
          ))}
        </nav>
        {hasContact ? (
          <button
            onClick={() => go('contact')}
            className="hidden rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink lg:block"
          >
            Let’s talk
          </button>
        ) : (
          <span className="hidden lg:block" />
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
          aria-expanded={open}
          className="relative z-[75] flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
        >
          <span className={`h-0.5 w-6 bg-current transition ${open ? 'translate-y-2 rotate-45 text-cream' : ''}`} />
          <span className={`h-0.5 w-6 bg-current transition ${open ? 'opacity-0' : ''}`} />
          <span className={`h-0.5 w-6 bg-current transition ${open ? '-translate-y-2 -rotate-45 text-cream' : ''}`} />
        </button>
      </motion.header>

      {/* side rail: where you are in the page */}
      <div className="fixed top-1/2 right-5 z-[60] hidden -translate-y-1/2 flex-col items-center gap-4 xl:flex">
        {nav.map((n) => (
          <button key={n.id} onClick={() => go(n.id)} aria-label={n.label} className="group relative flex items-center">
            <span className="pointer-events-none absolute right-6 rounded-full bg-ink px-3 py-1 text-xs whitespace-nowrap text-cream opacity-0 transition group-hover:opacity-100">
              {n.label}
            </span>
            <span
              className={`block rounded-full border border-brand transition-all duration-500 ${active === n.id ? 'h-6 w-1.5 bg-brand' : 'h-1.5 w-1.5 bg-transparent'}`}
            />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 95% 5%)' }}
            animate={{ clipPath: 'circle(150% at 95% 5%)' }}
            exit={{ clipPath: 'circle(0% at 95% 5%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[72] flex flex-col justify-center gap-4 bg-ink px-8 lg:hidden"
          >
            {nav.map((n, i) => (
              <motion.button
                key={n.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0, transition: { delay: 0.25 + i * 0.06 } }}
                onClick={() => go(n.id)}
                className="text-left font-display text-5xl font-extrabold text-cream"
              >
                {n.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
