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
    <div className="relative min-h-full overflow-hidden">
      <SlideBody wide>
        <Glow className="-top-40 right-0 h-[36rem] w-[36rem]" />
        <Kicker num={num} label={section.label} />
        <Title text={section.title} className="text-[clamp(1.75rem,4.4vw,3.6rem)]" />

        <div className="mt-4 grid gap-2 sm:mt-8 sm:grid-cols-2 sm:gap-4 md:mt-10 lg:grid-cols-3">
          {site.services.map((s, i) => {
            const isOpen = open === i
            return (
              <motion.article
                key={s.title}
                data-cursor
                initial={{ opacity: 0, y: 60, scale: 0.96 }}
                animate={active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 60, scale: 0.96 }}
                transition={{ duration: 0.8, ease, delay: active ? 0.55 + i * 0.08 : 0 }}
                className="group relative overflow-hidden rounded-2xl border border-cream/10 bg-forest-2 p-3.5 sm:p-5 md:rounded-[1.6rem] md:p-6"
              >
                {/* terracotta light that rises on hover, like the reference's gradient cards */}
                <div className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-full bg-terra/0 blur-3xl transition duration-500 group-hover:bg-terra/35" />
                <div className="relative grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[1fr_auto]">
                  <span className="font-display text-xl leading-none text-terra-light sm:text-2xl md:text-3xl">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="min-w-0 text-base font-bold sm:order-3 sm:col-span-2 sm:mt-2.5 sm:text-lg md:mt-3.5 md:text-xl">{s.title}</h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${s.title}`}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-cream/20 text-sand transition hover:border-terra-light hover:text-terra-light sm:order-2"
                  >
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} aria-hidden>
                      ⌄
                    </motion.span>
                  </button>
                </div>
                <p className="relative mt-1.5 text-xs leading-relaxed text-sand sm:mt-2 sm:text-sm">{s.body}</p>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease }}
                      className="relative overflow-hidden"
                    >
                      <div className="flex flex-wrap gap-1.5 pt-2.5 sm:gap-2 sm:pt-4">
                        {s.tags.map((t) => (
                          <span key={t} className="rounded-full bg-terra/15 px-2.5 py-1 text-[11px] font-semibold text-terra-light sm:px-3 sm:text-xs">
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
    </div>
  )
}
