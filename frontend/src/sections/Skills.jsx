import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'

/** Skill groups as cards; the chips pop in with a spring each time the slide arrives. */
export default function Skills({ section, num, site }) {
  const { active } = useSlide()
  const marquee = site.settings.marquee
  return (
    <div className="relative flex min-h-full flex-col">
      <Glow className="-top-40 -left-40 h-[36rem] w-[36rem]" />
      <SlideBody wide className="flex-1">
        <Kicker num={num} label={section.label} />
        <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.skillGroups.map((g, gi) => (
            <motion.div
              key={g.title}
              initial={{ opacity: 0, y: 40 }}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.7, delay: active ? 0.5 + gi * 0.1 : 0 }}
              className="rounded-[1.6rem] border border-cream/10 bg-forest-2 p-6"
            >
              <h3 className="font-display text-xl tracking-wide text-terra-light uppercase">{g.title}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {g.items.map((it, i) => (
                  <motion.span
                    key={it}
                    data-cursor
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 16, delay: active ? 0.7 + gi * 0.1 + i * 0.04 : 0 }}
                    whileHover={{ y: -3, backgroundColor: '#dd9a66', color: '#10221b' }}
                    className="rounded-full border border-cream/15 px-3 py-1.5 text-xs font-medium"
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
        <div className="relative overflow-hidden border-t border-cream/10 py-4">
          <div className="flex w-max animate-marquee gap-10 font-display text-4xl uppercase" style={{ animationDuration: '45s' }}>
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
