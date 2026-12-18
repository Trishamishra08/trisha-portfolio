import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

/** Timeline in the reference's layout: role and company, dates, a line that draws down, then the story. */
export default function Experience({ section, num, site }) {
  const { active } = useSlide()
  return (
    <SlideBody>
      <Glow className="-top-40 -right-40 h-[34rem] w-[34rem]" />
      <Kicker num={num} label={section.label} />
      <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />

      <div className="relative mt-10">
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
            className="relative grid gap-3 pb-10 pl-10 last:pb-0 md:grid-cols-[45%_1fr] md:gap-0 md:pl-0"
          >
            <span className="absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full border-2 border-terra-light bg-forest md:left-[45%]" />
            <div className="grid gap-1 md:grid-cols-[1.3fr_1fr] md:gap-6 md:pr-10">
              <div>
                <h3 className="font-display text-2xl leading-tight tracking-wide uppercase">{t.title}</h3>
                <p className="mt-1 text-sm font-semibold text-terra-light">{t.sub}</p>
              </div>
              <p className="font-display text-lg leading-tight text-sand uppercase md:text-right">{t.when}</p>
            </div>
            <p className="leading-relaxed text-sand md:pl-12">{t.body}</p>
          </motion.div>
        ))}
      </div>
    </SlideBody>
  )
}
