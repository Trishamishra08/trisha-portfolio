import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'

/** Skill groups as cards; the chips pop in with a spring each time the slide arrives. */
export default function Skills({ section, num, site }) {
  const { active } = useSlide()
  const marquee = site.settings.marquee
  return (
    <div className="relative flex min-h-full flex-col overflow-hidden">
      <Glow className="-top-40 -left-40 h-[36rem] w-[36rem]" />
      <SlideBody wide className="flex-1">
        <Kicker num={num} label={section.label} />
        <Title text={section.title} className="text-[clamp(1.75rem,4.4vw,3.6rem)]" />

        <div className="mt-4 grid gap-2 sm:mt-8 sm:grid-cols-2 sm:gap-4 md:mt-10 lg:grid-cols-3">
          {site.skillGroups.map((g, gi) => (
            <motion.div
              key={g.title}
              initial={{ opacity: 0, y: 40 }}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.7, delay: active ? 0.5 + gi * 0.1 : 0 }}
              className="rounded-2xl border border-cream/10 bg-forest-2 p-3.5 sm:p-5 md:rounded-[1.6rem] md:p-6"
            >
              <h3 className="font-display text-base tracking-wide text-terra-light uppercase sm:text-lg md:text-xl">{g.title}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                {g.items.map((it, i) => (
                  <motion.span
                    key={it}
                    data-cursor
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 16, delay: active ? 0.7 + gi * 0.1 + i * 0.04 : 0 }}
                    whileHover={{ y: -3, backgroundColor: '#dd9a66', color: '#10221b' }}
                    className="rounded-full border border-cream/15 px-2.5 py-0.5 text-[11px] font-medium sm:px-3 sm:py-1.5 sm:text-xs"
                  >
                    {it}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </SlideBody>

      {marquee.length > 0 && (
        <div className="relative overflow-hidden border-t border-cream/10 py-2.5 sm:py-3 md:py-4">
          <div className="flex w-max animate-marquee gap-6 font-display text-2xl uppercase sm:gap-10 sm:text-3xl md:text-4xl" style={{ animationDuration: '45s' }}>
            {[...marquee, ...marquee].map((m, i) => (
              <span key={i} className={`whitespace-nowrap ${i % 2 ? 'text-terra-light' : 'text-stroke-cream'}`}>
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
