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
      <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />
      <div className="mt-10 border-t border-cream/15">
        {site.projects.map((p, i) => (
          <motion.div
            key={p.slug}
            data-cursor
            initial={{ opacity: 0, x: -60 }}
            animate={active ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
            transition={{ duration: 0.8, ease, delay: active ? 0.5 + i * 0.1 : 0 }}
            className="group relative grid grid-cols-[3rem_1fr] items-center gap-4 overflow-hidden border-b border-cream/15 py-6 md:grid-cols-[5rem_1.4fr_1.2fr_9rem]"
          >
            <span className="absolute inset-0 origin-left scale-x-0 bg-terra/15 transition-transform duration-500 ease-out group-hover:scale-x-100" />
            <span className="relative font-display text-2xl text-terra-light">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="relative font-display text-2xl tracking-wide uppercase transition-transform duration-500 group-hover:translate-x-3 md:text-3xl">{p.name}</h3>
            <p className="relative col-span-2 text-sand md:col-span-1">{p.kind}</p>
            <span className="relative hidden text-right text-sm font-semibold text-sand md:block">{[p.period, p.url && '↗'].filter(Boolean).join(' ')}</span>
          </motion.div>
        ))}
      </div>
    </SlideBody>
  )
}
