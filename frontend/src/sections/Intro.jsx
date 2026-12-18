import { motion } from 'framer-motion'
import { useDeck, useSlide } from '../state/deck'
import { Glow, Photo } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

/** Cover slide: the portrait in an arch, the big stencil word dropping in letter by letter over it. */
export default function Intro({ section, site }) {
  const { word, leftCaption, rightCaption, presentedBy, skipLabel } = section.content
  const { firstName, lastName } = site.settings
  const { active } = useSlide()
  const { next } = useDeck()

  return (
    <div className="relative h-full min-h-[560px] overflow-hidden">
      <Glow className="top-1/2 left-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2" />

      <motion.div
        initial={{ y: 80, opacity: 0, scale: 0.94 }}
        animate={active ? { y: 0, opacity: 1, scale: 1 } : { y: 80, opacity: 0, scale: 0.94 }}
        transition={{ duration: 1.2, ease, delay: active ? 0.3 : 0 }}
        className="absolute inset-x-0 bottom-0 mx-auto h-[72vh] w-[min(68vw,23rem)]"
      >
        <Photo media={section.images.portrait} priority sizes="(min-width: 640px) 23rem, 68vw" className="h-full w-full rounded-t-[12rem] border border-cream/10" />
      </motion.div>

      <h1
        aria-label={word}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center font-display text-[clamp(3rem,11vw,9.5rem)] leading-none tracking-wide text-cream uppercase drop-shadow-[0_6px_30px_rgba(11,24,19,0.6)]"
      >
        <span aria-hidden className="flex">
          {word.split('').map((c, i) => (
            <motion.span
              key={i}
              className={i % 3 === 1 ? 'text-terra-light' : ''}
              initial={{ y: '-60%', opacity: 0, rotate: -8 }}
              animate={active ? { y: '0%', opacity: 1, rotate: 0 } : { y: '-60%', opacity: 0, rotate: -8 }}
              transition={{ duration: 0.8, ease, delay: active ? 0.55 + i * 0.06 : 0 }}
            >
              {c}
            </motion.span>
          ))}
        </span>
      </h1>

      <div className="absolute top-24 left-6 z-20 text-xs leading-relaxed font-semibold tracking-[0.25em] whitespace-pre-line text-sand uppercase md:left-12">
        {leftCaption}
      </div>
      <div className="absolute top-24 right-6 z-20 text-right text-xs leading-relaxed font-semibold tracking-[0.25em] whitespace-pre-line text-sand uppercase md:right-12">
        {rightCaption}
      </div>
      <div className="absolute bottom-8 left-6 z-20 hidden text-xs leading-relaxed font-semibold tracking-[0.25em] uppercase sm:block md:left-12">
        <span className="text-sand">{presentedBy}</span>
        <br />
        {firstName} {lastName}
      </div>

      <button onClick={next} className="group absolute right-6 bottom-8 z-20 flex items-center gap-3 md:right-12" aria-label="Next section">
        <span className="hidden text-xs font-semibold tracking-[0.25em] uppercase sm:block">{skipLabel}</span>
        <span className="relative flex h-11 w-7 justify-center rounded-full border border-cream/40 pt-2 transition group-hover:border-terra-light">
          <span className="h-2 w-1 animate-float rounded-full bg-terra-light" />
        </span>
      </button>
    </div>
  )
}
