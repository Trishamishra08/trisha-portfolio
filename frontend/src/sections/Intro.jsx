import { useCallback, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useSpring, useTransform } from 'framer-motion'
import { useDeck, useSlide, useSlideScrub } from '../state/deck'
import { Glow, Photo } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'

const TRAVEL = 1100 // px of scrolling to fill the whole word

/** One letter: an outline on arrival, filling with colour as its stretch of the scroll goes by. */
function Letter({ ch, i, n, progress, accent, active }) {
  const s = 0.04 + i * (0.66 / n)
  const e = s + 0.2
  const fill = useTransform(progress, [s, e], ['rgba(239,229,208,0)', accent ? '#dd9a66' : '#efe5d0'])
  const y = useTransform(progress, [s, e], [18, 0])
  const scale = useTransform(progress, [s, e], [0.92, 1])
  return (
    // outer: the fade-in when the slide arrives; inner: the scroll-driven fill
    <motion.span
      className="inline-block"
      initial={{ opacity: 0, y: -30 }}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
      transition={{ duration: 0.8, ease, delay: active ? 0.5 + i * 0.06 : 0 }}
    >
      <motion.span className="inline-block [-webkit-text-stroke:1px_rgba(239,229,208,0.5)]" style={{ color: fill, y, scale }}>
        {ch}
      </motion.span>
    </motion.span>
  )
}

/**
 * Cover slide. It loads with the word as faint outlines; scrolling fills the letters one by one
 * (three steps, like before), the photo eases forward, and once the word is full the next scroll
 * moves on to the next slide. Scrolling back up empties it again.
 */
export default function Intro({ section, site }) {
  const { word, leftCaption, rightCaption, presentedBy, skipLabel } = section.content
  const { firstName, lastName } = site.settings
  const { active } = useSlide()
  const { next } = useDeck()

  const raw = useMotionValue(0)
  const progress = useSpring(raw, { stiffness: 140, damping: 28 })
  const [stage, setStage] = useState(1)
  useMotionValueEvent(progress, 'change', (v) => setStage(v < 0.34 ? 1 : v < 0.67 ? 2 : 3))

  useSlideScrub(
    useCallback(
      (dy) => {
        const v = raw.get()
        if ((dy > 0 && v >= 1) || (dy < 0 && v <= 0)) return false
        raw.set(Math.min(1, Math.max(0, v + dy / TRAVEL)))
        return true
      },
      [raw],
    ),
  )

  const photoScale = useTransform(progress, [0, 1], [0.97, 1.02])
  const wordScale = useTransform(progress, [0.75, 1], [1, 1.03])
  const sweep = useTransform(progress, [0, 1], ['0%', '100%'])
  const hint = useTransform(progress, [0, 0.12], [1, 0])
  const letters = word.split('')

  return (
    <div className="relative h-full min-h-[420px] overflow-hidden sm:min-h-[520px]">
      <Glow className="top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 sm:h-[46rem] sm:w-[46rem]" />

      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={active ? { y: 0, opacity: 1 } : { y: 80, opacity: 0 }}
        transition={{ duration: 1.2, ease, delay: active ? 0.3 : 0 }}
        className="absolute inset-x-0 bottom-0 mx-auto h-[62dvh] w-[min(74vw,20rem)] sm:h-[76dvh] sm:w-[min(62vw,23rem)] md:h-[80vh]"
      >
        <motion.div style={{ scale: photoScale }} className="h-full w-full origin-bottom">
          <Photo media={section.images.portrait} priority sizes="(min-width: 640px) 23rem, 74vw" className="h-full w-full rounded-t-[12rem] border border-cream/10" />
        </motion.div>
      </motion.div>

      <motion.h1
        aria-label={word}
        style={{ scale: wordScale }}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-3 font-display text-[clamp(2.5rem,11.5vw,9.5rem)] leading-none tracking-wide uppercase drop-shadow-[0_6px_30px_rgba(11,24,19,0.55)]"
      >
        <span aria-hidden className="flex">
          {letters.map((c, i) => (
            <Letter key={i} ch={c} i={i} n={letters.length} progress={progress} accent={i % 3 === 1} active={active} />
          ))}
        </span>
      </motion.h1>

      <div className="absolute top-18 left-4 z-20 text-[10px] leading-relaxed font-semibold tracking-[0.18em] whitespace-pre-line text-sand uppercase sm:top-24 sm:left-6 sm:text-xs sm:tracking-[0.25em] md:left-12">
        {leftCaption}
      </div>
      <div className="absolute top-18 right-4 z-20 text-right text-[10px] leading-relaxed font-semibold tracking-[0.18em] whitespace-pre-line text-sand uppercase sm:top-24 sm:right-6 sm:text-xs sm:tracking-[0.25em] md:right-12">
        {rightCaption}
      </div>
      <div className="absolute bottom-8 left-6 z-20 hidden text-xs leading-relaxed font-semibold tracking-[0.25em] uppercase sm:block md:left-12">
        <span className="text-sand">{presentedBy}</span>
        <br />
        {firstName} {lastName}
      </div>

      {/* three steps of scrolling, as before */}
      <div className="absolute bottom-5 left-4 z-20 w-32 rounded-full bg-forest/75 px-3.5 py-2 backdrop-blur-sm sm:bottom-24 sm:left-6 sm:w-40 sm:px-5 sm:py-2.5 md:left-12 xl:right-[calc(50%+min(31vw,11.5rem)+1.5rem)] xl:bottom-8 xl:left-auto">
        <div className="mb-1.5 text-center font-display text-[11px] tracking-[0.22em] text-sand sm:mb-2 sm:text-xs sm:tracking-[0.25em]">0{stage} / 03</div>
        <div className="h-px w-full bg-cream/15">
          <motion.div style={{ width: sweep }} className="h-px bg-terra-light" />
        </div>
      </div>

      <motion.button
        style={{ opacity: hint }}
        onClick={next}
        className="group absolute right-4 bottom-5 z-20 flex items-center gap-2.5 sm:right-6 sm:bottom-8 sm:gap-3 md:right-12"
        aria-label="Skip intro"
      >
        <span className="hidden text-xs font-semibold tracking-[0.25em] uppercase sm:block">{skipLabel}</span>
        <span className="relative flex h-9 w-6 justify-center rounded-full border border-cream/40 pt-1.5 transition group-hover:border-terra-light sm:h-11 sm:w-7 sm:pt-2">
          <span className="h-2 w-1 animate-float rounded-full bg-terra-light" />
        </span>
      </motion.button>
    </div>
  )
}
