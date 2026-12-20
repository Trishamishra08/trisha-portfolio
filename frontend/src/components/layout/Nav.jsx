import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useDeck } from '../../state/deck'
import { useSite } from '../../state/SiteProvider'

/** Top bar, side dots and slide counter: every control moves the deck, never the page. */
export default function Nav({ ready, labels }) {
  const { settings, sections } = useSite()
  const navCta = sections.find((s) => s.key === 'contact')?.content?.navCta || 'Let’s talk'
  const { index, count, ids, goTo } = useDeck()
  const [open, setOpen] = useState(false)
  const nav = ids.map((id, i) => ({ id, i, label: labels[id] })).filter((n) => n.label)
  const contact = ids.indexOf('contact')

  const go = (i) => {
    setOpen(false)
    goTo(i)
  }

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 z-[80] h-[3px] origin-left bg-terra"
        animate={{ width: count > 1 ? `${(index / (count - 1)) * 100}%` : '100%' }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.header
        initial={false}
        animate={ready ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 right-0 left-0 z-[70] flex items-center justify-between bg-gradient-to-b from-forest-deep/85 via-forest-deep/45 to-transparent px-4 py-3 sm:px-6 sm:py-4 md:px-12 lg:bg-none"
      >
        <button onClick={() => go(0)} className="flex items-center gap-2.5 sm:gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-terra font-display text-xs text-cream sm:h-9 sm:w-9 sm:text-sm">{settings.monogram}</span>
          <span className="font-display text-base tracking-wide uppercase sm:text-lg">
            {settings.firstName}
            <span className="text-terra-light">.</span>
          </span>
        </button>
        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.i)}
              className={`relative text-sm font-medium transition-colors ${index === n.i ? 'text-terra-light' : 'text-cream/70 hover:text-cream'}`}
            >
              {n.label}
              {index === n.i && <motion.span layoutId="nav-line" className="absolute -bottom-1.5 left-0 h-px w-full bg-terra-light" />}
            </button>
          ))}
        </nav>
        {contact > -1 ? (
          <button
            onClick={() => go(contact)}
            className="hidden rounded-full border border-terra-light/60 px-5 py-2 text-sm font-semibold text-terra-light transition hover:bg-terra-light hover:text-forest lg:block"
          >
            {navCta}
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
          <span className={`h-0.5 w-6 bg-current transition ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`h-0.5 w-6 bg-current transition ${open ? 'opacity-0' : ''}`} />
          <span className={`h-0.5 w-6 bg-current transition ${open ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
      </motion.header>

      {/* side dots: one per slide */}
      {/* side rail: slide counter, then one dot per slide */}
      <div className="fixed top-1/2 right-5 z-[60] hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex">
        <span className="mb-2 font-display text-xs tracking-widest text-sand [writing-mode:vertical-rl]">
          <span className="text-terra-light">{String(index + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
        </span>
        {ids.map((id, i) => (
          <button key={id} onClick={() => go(i)} aria-label={`Go to ${labels[id] || id}`} className="group relative flex items-center">
            <span className="pointer-events-none absolute right-5 rounded-full bg-forest-3 px-3 py-1 text-xs whitespace-nowrap text-cream opacity-0 transition group-hover:opacity-100">
              {labels[id] || id}
            </span>
            <span className={`block rounded-full transition-all duration-500 ${index === i ? 'h-6 w-1.5 bg-terra-light' : 'h-1.5 w-1.5 bg-cream/30 group-hover:bg-cream/70'}`} />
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
            className="fixed inset-0 z-[72] flex flex-col overflow-y-auto bg-forest-2 px-6 py-20 sm:px-10 lg:hidden"
          >
            <div className="my-auto flex flex-col gap-2.5 sm:gap-3.5">
              {nav.map((n, k) => (
                <motion.button
                  key={n.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0, transition: { delay: 0.25 + k * 0.05 } }}
                  onClick={() => go(n.i)}
                  className={`flex items-baseline gap-4 text-left font-display text-3xl uppercase sm:text-4xl ${index === n.i ? 'text-terra-light' : 'text-cream'}`}
                >
                  <span className="text-xs font-semibold tracking-[0.2em] text-terra-light/80">{String(k + 1).padStart(2, '0')}</span>
                  <span>{n.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
