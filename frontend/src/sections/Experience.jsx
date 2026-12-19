import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

/** Timeline in the reference's layout: role and company, dates, a line that draws down, then the story. */
export default function Experience({ section, num, site }) {
  const { active } = useSlide()
  return (
    <div className="relative min-h-full overflow-hidden">
      <SlideBody>
        <Glow className="-top-40 -right-40 h-[34rem] w-[34rem]" />
        <Kicker num={num} label={section.label} />
        <Title text={section.title} className="text-[clamp(1.75rem,4.4vw,3.6rem)]" />

        <div className="relative mt-6 md:mt-10">
          <div className="absolute top-0 bottom-0 left-[7px] w-px bg-cream/10 md:left-[calc(45%+7px)]" />
          <motion.div
            className="absolute top-0 bottom-0 left-[7px] w-px origin-top bg-terra-light md:left-[calc(45%+7px)]"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: active ? 1 : 0 }}
            transition={{ duration: 1.6, ease, delay: active ? 0.5 : 0 }}
          />
          {site.timeline.map((t, i) => (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, y: 40 }}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.8, ease, delay: active ? 0.6 + i * 0.18 : 0 }}
              className="relative grid gap-1.5 pb-5 pl-7 last:pb-0 sm:gap-2 sm:pb-7 sm:pl-9 md:grid-cols-[45%_1fr] md:gap-0 md:pb-10 md:pl-0"
            >
              <span className="absolute top-1 left-0 h-3.5 w-3.5 rounded-full border-2 border-terra-light bg-forest md:top-1.5 md:left-[45%]" />
              <div className="grid gap-0.5 md:grid-cols-[1.3fr_1fr] md:gap-6 md:pr-10">
                <div>
                  <h3 className="font-display text-lg leading-tight tracking-wide uppercase sm:text-xl md:text-2xl">{t.title}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-terra-light sm:mt-1 sm:text-sm">{t.sub}</p>
                </div>
                <p className="font-display text-sm leading-tight text-sand uppercase sm:text-base md:text-right md:text-lg">{t.when}</p>
              </div>
              <p className="text-xs leading-relaxed text-sand sm:text-sm md:pl-12 md:text-base">{t.body}</p>
            </motion.div>
          ))}
        </div>
      </SlideBody>
    </div>
  )
}
