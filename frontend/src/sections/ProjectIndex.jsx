import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Kicker, SlideBody, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

/** Archive list: rows slide in from the left, a terracotta wash sweeps across on hover. */
export default function ProjectIndex({ section, site }) {
  const { active } = useSlide()
  return (
    <SlideBody>
      <Kicker num="—" label={section.label} />
      <Title text={section.title} className="text-[clamp(1.75rem,4.4vw,3.6rem)]" />
      <div className="mt-5 border-t border-cream/15 sm:mt-8 md:mt-10">
        {site.projects.map((p, i) => (
          <motion.div
            key={p.slug}
            data-cursor
            initial={{ opacity: 0, x: -60 }}
            animate={active ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
            transition={{ duration: 0.8, ease, delay: active ? 0.5 + i * 0.1 : 0 }}
            className="group relative grid grid-cols-[2.5rem_1fr] items-center gap-x-3 gap-y-1 overflow-hidden border-b border-cream/15 py-3.5 sm:py-5 md:grid-cols-[5rem_1.4fr_1.2fr_9rem] md:gap-4 md:py-6"
          >
            <span className="absolute inset-0 origin-left scale-x-0 bg-terra/15 transition-transform duration-500 ease-out group-hover:scale-x-100" />
            <span className="relative font-display text-lg text-terra-light sm:text-xl md:text-2xl">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="relative font-display text-lg tracking-wide uppercase transition-transform duration-500 group-hover:translate-x-3 sm:text-2xl md:text-3xl">
              {p.url ? (
                <a href={p.url} target="_blank" rel="noreferrer" className="hover:text-terra-light">
                  {p.name}
                </a>
              ) : (
                p.name
              )}
            </h3>
            <div className="relative col-span-2 flex items-baseline justify-between gap-3 text-xs sm:text-sm md:contents md:text-base">
              <p className="text-sand">{p.kind}</p>
              <span className="shrink-0 text-right font-semibold text-sand md:text-sm">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noreferrer" className="hover:text-terra-light">
                    {[p.period, '↗'].filter(Boolean).join(' ')}
                  </a>
                ) : (
                  p.period
                )}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </SlideBody>
  )
}
