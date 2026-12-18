import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

/** "What I offer": glowing cards that deal in one after another; each opens to show its tags. */
export default function Services({ section, num, site }) {
  const { active } = useSlide()
  const [open, setOpen] = useState(null)

  return (
    <SlideBody wide>
      <Glow className="-top-40 right-0 h-[36rem] w-[36rem]" />
      <Kicker num={num} label={section.label} />
      <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {site.services.map((s, i) => {
          const isOpen = open === i
          return (
            <motion.article
              key={s.title}
              data-cursor
              initial={{ opacity: 0, y: 60, scale: 0.96 }}
              animate={active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 60, scale: 0.96 }}
              transition={{ duration: 0.8, ease, delay: active ? 0.55 + i * 0.08 : 0 }}
              className="group relative overflow-hidden rounded-[1.6rem] border border-cream/10 bg-forest-2 p-6"
            >
              {/* terracotta light that rises on hover, like the reference's gradient cards */}
              <div className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-full bg-terra/0 blur-3xl transition duration-500 group-hover:bg-terra/35" />
              <div className="relative flex items-start justify-between gap-4">
                <span className="font-display text-3xl text-terra-light">{String(i + 1).padStart(2, '0')}</span>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${s.title}`}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-cream/20 text-sand transition hover:border-terra-light hover:text-terra-light"
                >
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} aria-hidden>
                    ⌄
                  </motion.span>
                </button>
              </div>
              <h3 className="relative mt-5 text-xl font-bold">{s.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-sand">{s.body}</p>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease }}
                    className="relative overflow-hidden"
                  >
                    <div className="flex flex-wrap gap-2 pt-4">
                      {s.tags.map((t) => (
                        <span key={t} className="rounded-full bg-terra/15 px-3 py-1 text-xs font-semibold text-terra-light">
                          {t}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          )
        })}
      </div>
    </SlideBody>
  )
}
