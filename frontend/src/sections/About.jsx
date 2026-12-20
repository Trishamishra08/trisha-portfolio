import { useEffect, useRef } from 'react'
import { animate, motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, In, Kicker, Photo, SlideBody, Title } from '../components/ui/Slide'
import { btn, ease } from '../components/ui/styles'

/** Counts up from zero each time the slide arrives. */
function Counter({ to, suffix, run }) {
  const decimals = (String(to).split('.')[1] || '').length
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    if (!run) {
      ref.current.textContent = `0${suffix}`
      return
    }
    const c = animate(0, to, {
      duration: 1.8,
      delay: 0.8,
      ease: 'easeOut',
      onUpdate: (v) => ref.current && (ref.current.textContent = v.toFixed(decimals) + suffix),
    })
    return () => c.stop()
  }, [run, to, suffix, decimals])
  return <span ref={ref}>0{suffix}</span>
}

export default function About({ section, num, site }) {
  const { statement, greeting, paragraphs } = section.content
  const { active } = useSlide()
  const resume = site.settings.resume

  return (
    <div className="relative min-h-full overflow-hidden">
      <SlideBody>
        <Glow className="top-1/2 -left-40 h-[40rem] w-[40rem] -translate-y-1/2" />
      <div className="relative grid items-center gap-4 sm:gap-8 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-16">
        <motion.div
          initial={{ x: -60, opacity: 0, rotate: -4 }}
          animate={active ? { x: 0, opacity: 1, rotate: 0 } : { x: -60, opacity: 0, rotate: -4 }}
          transition={{ duration: 1.1, ease, delay: active ? 0.4 : 0 }}
          className="relative mx-auto w-24 sm:w-44 md:w-full"
        >
          <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl border border-terra/50 sm:translate-x-3 sm:translate-y-3 md:rounded-[2rem]" />
          <Photo media={section.images.portrait} sizes="(min-width: 768px) 22rem, 30vw" className="aspect-square w-full rounded-2xl sm:aspect-[4/5] md:rounded-[2rem]" />
        </motion.div>

        <div>
          <Kicker num={num} label={section.label} />
          <Title text={section.title} className="text-[clamp(1.65rem,4.4vw,3.6rem)]" />
          {statement && (
            <In delay={0.3}>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-cream sm:mt-4 sm:text-lg md:mt-6 md:text-xl">{statement}</p>
            </In>
          )}
          {greeting && (
            <In delay={0.4}>
              <p className="mt-2 text-xs font-semibold text-terra-light sm:mt-4 sm:text-base md:mt-5">{greeting}</p>
            </In>
          )}
          {paragraphs.map((p, i) => (
            <In key={i} delay={0.45 + i * 0.08}>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-sand sm:mt-3 sm:text-sm md:text-base">{p}</p>
            </In>
          ))}

          {site.stats.length > 0 && (
            <In delay={0.6} className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-cream/10 bg-cream/10 sm:grid-cols-4 sm:rounded-2xl md:mt-8">
              {site.stats.map((s) => (
                <div key={s.label} className="bg-forest px-3 py-2 sm:px-4 sm:py-4">
                  <div className="font-display text-xl text-terra-light sm:text-2xl md:text-3xl">
                    <Counter to={s.value} suffix={s.suffix} run={active} />
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-sand sm:mt-1 sm:text-xs">{s.label}</div>
                </div>
              ))}
            </In>
          )}

          {resume && (
            <In delay={0.7} className="mt-4 md:mt-8">
              <a href={resume.url} target="_blank" rel="noreferrer" className={btn.ghost}>
                Résumé <span aria-hidden>↗</span>
              </a>
            </In>
          )}
        </div>
      </div>
      </SlideBody>
    </div>
  )
}
