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

  const photoScale = useTransform(progress, [0, 1], [0.92, 1.06])
  const wordScale = useTransform(progress, [0.75, 1], [1, 1.1])
  const sweep = useTransform(progress, [0, 1], ['0%', '100%'])
  const hint = useTransform(progress, [0, 0.12], [1, 0])
  const letters = word.split('')

  return (
    <div className="relative h-full min-h-[520px] overflow-hidden">
      <Glow className="top-1/2 left-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2" />

      {/* photo centred on the screen, with the word running across its middle */}
      <div className="absolute inset-0 flex items-center justify-center pt-10">
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={active ? { y: 0, opacity: 1 } : { y: 80, opacity: 0 }}
          transition={{ duration: 1.2, ease, delay: active ? 0.3 : 0 }}
          className="h-[62vh] max-h-[40rem] w-[min(62vw,22rem)]"
        >
          <motion.div style={{ scale: photoScale }} className="h-full w-full">
            <Photo media={section.images.portrait} priority sizes="(min-width: 640px) 22rem, 62vw" className="h-full w-full rounded-t-[12rem] rounded-b-[2rem] border border-cream/10" />
          </motion.div>
        </motion.div>
      </div>

      <motion.h1
        aria-label={word}
        style={{ scale: wordScale }}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pt-10 font-display text-[clamp(3rem,11vw,9.5rem)] leading-none tracking-wide uppercase drop-shadow-[0_6px_30px_rgba(11,24,19,0.55)]"
      >
        <span aria-hidden className="flex">
          {letters.map((c, i) => (
            <Letter key={i} ch={c} i={i} n={letters.length} progress={progress} accent={i % 3 === 1} active={active} />
          ))}
        </span>
      </motion.h1>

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

      {/* three steps of scrolling, as before */}
      <div className="absolute bottom-8 left-1/2 z-20 w-40 -translate-x-1/2 rounded-full bg-forest/75 px-5 py-2.5 backdrop-blur-sm">
        <div className="mb-2 text-center font-display text-xs tracking-[0.25em] text-sand">0{stage} / 03</div>
        <div className="h-px w-full bg-cream/15">
          <motion.div style={{ width: sweep }} className="h-px bg-terra-light" />
        </div>
      </div>

      <motion.button
        style={{ opacity: hint }}
        onClick={next}
        className="group absolute right-6 bottom-8 z-20 flex items-center gap-3 md:right-12"
        aria-label="Skip intro"
      >
        <span className="hidden text-xs font-semibold tracking-[0.25em] uppercase sm:block">{skipLabel}</span>
        <span className="relative flex h-11 w-7 justify-center rounded-full border border-cream/40 pt-2 transition group-hover:border-terra-light">
          <span className="h-2 w-1 animate-float rounded-full bg-terra-light" />
        </span>
      </motion.button>
    </div>
  )
}
