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
  const fill = useTransform(progress, [s, e], ['rgba(239,229,208,0.16)', accent ? '#dd9a66' : '#efe5d0'])
  const y = useTransform(progress, [s, e], [12, 0])
  const scale = useTransform(progress, [s, e], [0.94, 1])
  return (
    // outer: the fade-in when the slide arrives; inner: the scroll-driven fill
    <motion.span
      className="inline-block"
      initial={false}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
      transition={{ duration: active ? 0.65 : 0.25, ease, delay: active ? 0.08 + i * 0.04 : 0 }}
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
    <div className="relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden px-4 pt-18 pb-5 sm:px-6 sm:pt-24 sm:pb-8 md:block md:min-h-[520px] md:p-0">
      <Glow className="top-1/2 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 sm:h-[46rem] sm:w-[46rem]" />

      {/* top captions: clean flex header on mobile, absolute corners on desktop */}
      <div className="relative z-20 flex items-start justify-between gap-4 md:static">
        <div className="text-[10px] leading-relaxed font-semibold tracking-[0.16em] whitespace-pre-line text-sand uppercase sm:text-xs sm:tracking-[0.25em] md:absolute md:top-24 md:left-12">
          {leftCaption}
        </div>
        <div className="text-right text-[10px] leading-relaxed font-semibold tracking-[0.16em] whitespace-pre-line text-sand uppercase sm:text-xs sm:tracking-[0.25em] md:absolute md:top-24 md:right-12">
          {rightCaption}
        </div>
      </div>

      {/* center composition on mobile: word above arch so text never cuts across the face; editorial overlay on desktop */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-3 py-2 md:static md:block md:py-0">
        <motion.h1
          aria-label={word}
          style={{ scale: wordScale }}
          className="pointer-events-none flex items-center justify-center font-display text-[clamp(2.5rem,11.5vw,9.5rem)] leading-none tracking-wide uppercase drop-shadow-[0_6px_30px_rgba(11,24,19,0.55)] md:absolute md:inset-0 md:z-10 md:items-end md:px-3 md:pb-[16vh]"
        >
          <span aria-hidden className="flex">
            {letters.map((c, i) => (
              <Letter key={i} ch={c} i={i} n={letters.length} progress={progress} accent={i % 3 === 1} active={active} />
            ))}
          </span>
        </motion.h1>

        <motion.div
          initial={false}
          animate={active ? { y: 0, opacity: 1 } : { y: 40, opacity: 0 }}
          transition={{ duration: 0.85, ease, delay: active ? 0.05 : 0 }}
          className="relative aspect-[4/5] max-h-[54dvh] w-[min(68vw,17.5rem)] min-h-[12rem] shrink md:absolute md:inset-x-0 md:bottom-0 md:mx-auto md:aspect-auto md:h-[80vh] md:max-h-none md:w-[min(62vw,23rem)]"
        >
          <motion.div style={{ scale: photoScale }} className="h-full w-full origin-bottom">
            <Photo
              media={section.images.portrait}
              priority
              sizes="(min-width: 768px) 23rem, 68vw"
              className="h-full w-full rounded-t-[10rem] rounded-b-[1.5rem] border border-cream/15 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] md:rounded-t-[12rem] md:rounded-b-none md:border-cream/10 md:shadow-none"
            />
          </motion.div>
        </motion.div>
      </div>

      <div className="hidden text-xs leading-relaxed font-semibold tracking-[0.25em] uppercase md:absolute md:bottom-8 md:left-12 md:z-20 md:block">
        <span className="text-sand">{presentedBy}</span>
        <br />
        {firstName} {lastName}
      </div>

      {/* bottom bar: progress pill + enter/skip action cleanly below the portrait on mobile */}
      <div className="relative z-20 flex items-center justify-between gap-3 pt-1 md:static">
        <div className="w-32 rounded-full bg-forest/80 px-3.5 py-2 backdrop-blur-sm sm:w-40 sm:px-5 sm:py-2.5 md:absolute md:bottom-24 md:left-12 xl:right-[calc(50%+min(31vw,11.5rem)+1.5rem)] xl:bottom-8 xl:left-auto">
          <div className="mb-1.5 text-center font-display text-[11px] tracking-[0.22em] text-sand sm:mb-2 sm:text-xs sm:tracking-[0.25em]">0{stage} / 03</div>
          <div className="h-px w-full bg-cream/15">
            <motion.div style={{ width: sweep }} className="h-px bg-terra-light" />
          </div>
        </div>

        <motion.button
          style={{ opacity: hint }}
          onClick={next}
          className="group flex items-center gap-2.5 md:absolute md:right-12 md:bottom-8 md:gap-3"
          aria-label="Skip intro"
        >
          <span className="rounded-full border border-cream/25 bg-forest-2/80 px-3.5 py-2 text-[11px] font-semibold tracking-[0.18em] text-cream uppercase backdrop-blur-sm transition group-hover:border-terra-light md:border-0 md:bg-transparent md:p-0 md:text-xs md:tracking-[0.25em]">
            {skipLabel || 'Continue'}
          </span>
          <span className="relative hidden h-11 w-7 justify-center rounded-full border border-cream/40 pt-2 transition group-hover:border-terra-light md:flex">
            <span className="h-2 w-1 animate-float rounded-full bg-terra-light" />
          </span>
        </motion.button>
      </div>
    </div>
  )
}
