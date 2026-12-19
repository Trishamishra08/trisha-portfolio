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
    <SlideBody>
      <Glow className="top-1/2 -left-40 h-[40rem] w-[40rem] -translate-y-1/2" />
      <div className="relative grid items-center gap-10 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-16">
        <motion.div
          initial={{ x: -60, opacity: 0, rotate: -4 }}
          animate={active ? { x: 0, opacity: 1, rotate: 0 } : { x: -60, opacity: 0, rotate: -4 }}
          transition={{ duration: 1.1, ease, delay: active ? 0.4 : 0 }}
          className="relative mx-auto w-[min(70vw,22rem)]"
        >
          <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border border-terra/50" />
          <Photo media={section.images.portrait} sizes="(min-width: 768px) 22rem, 70vw" className="aspect-[4/5] w-full rounded-[2rem]" />
        </motion.div>

        <div>
          <Kicker num={num} label={section.label} />
          <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />
          {statement && (
            <In delay={0.3}>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream md:text-xl">{statement}</p>
            </In>
          )}
          {greeting && (
            <In delay={0.4}>
              <p className="mt-5 font-semibold text-terra-light">{greeting}</p>
            </In>
          )}
          {paragraphs.map((p, i) => (
            <In key={i} delay={0.45 + i * 0.08}>
              <p className="mt-3 max-w-2xl leading-relaxed text-sand">{p}</p>
            </In>
          ))}

          {site.stats.length > 0 && (
            <In delay={0.6} className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-cream/10 bg-cream/10 sm:grid-cols-4">
              {site.stats.map((s) => (
                <div key={s.label} className="bg-forest px-4 py-4">
                  <div className="font-display text-3xl text-terra-light">
                    <Counter to={s.value} suffix={s.suffix} run={active} />
                  </div>
                  <div className="mt-1 text-xs leading-snug text-sand">{s.label}</div>
                </div>
              ))}
            </In>
          )}

          {resume && (
            <In delay={0.7} className="mt-8">
              <a href={resume.url} target="_blank" rel="noreferrer" className={btn.ghost}>
                Résumé <span aria-hidden>↗</span>
              </a>
            </In>
          )}
        </div>
      </div>
    </SlideBody>
  )
}
