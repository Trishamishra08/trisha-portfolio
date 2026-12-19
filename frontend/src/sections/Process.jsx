import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

/** Steps laid out in a row; a line draws through the numbers, then each card lands on it. */
export default function Process({ section, num, site }) {
  const { active } = useSlide()
  const steps = site.steps
  return (
    <div className="relative min-h-full overflow-hidden">
      <SlideBody wide>
        <Glow className="right-0 -bottom-40 h-[34rem] w-[34rem]" />
        <Kicker num={num} label={section.label} />
        <Title text={section.title} className="text-[clamp(1.75rem,4.4vw,3.6rem)]" />

        <div className="relative mt-4 sm:mt-10 md:mt-12">
          <motion.div
            className="absolute top-7 right-0 left-0 hidden h-px origin-left bg-terra/60 lg:block"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: active ? 1 : 0 }}
            transition={{ duration: 1.4, ease, delay: active ? 0.5 : 0 }}
          />
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {steps.map((s, i) => (
              <motion.article
                key={s.title}
                data-cursor
                initial={{ opacity: 0, y: 50 }}
                animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ duration: 0.8, ease, delay: active ? 0.7 + i * 0.15 : 0 }}
                className="relative flex items-start gap-3 sm:block"
              >
                <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-terra/60 bg-forest font-display text-base text-terra-light sm:h-14 sm:w-14 sm:text-xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 rounded-2xl border border-cream/10 bg-forest-2 p-3.5 sm:mt-5 sm:rounded-[1.6rem] sm:p-6">
                  <h3 className="text-base font-bold sm:text-lg md:text-xl">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-sand sm:mt-2 sm:text-sm">{s.body}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </SlideBody>
    </div>
  )
}
