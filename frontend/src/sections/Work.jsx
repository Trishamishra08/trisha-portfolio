import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useDeck, useSlide, useSlideScrub } from '../state/deck'
import { Glow, Kicker, Title } from '../components/ui/Slide'
import { btn, ease } from '../components/ui/styles'
import Media from '../components/ui/Media'
import { mockups } from '../components/mockups/registry'

const STEP = 90 // scroll distance that moves to the next project
const GAP_MS = 300 // a pause this long ends a scroll gesture; one gesture moves one project
const SETTLE_MS = 300 // quiet time after a change has finished animating
const MAX_WAIT_MS = 2500 // in case the finish is never reported
const pad = (n) => String(n).padStart(2, '0')
const host = (url) => url?.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** An extra screen that floats in beside the browser frame: a phone, or a small browser card. */
function Screen({ s, i, phone, rx, ry }) {
  // a little parallax: the screens drift further than the frame as it tilts
  const x = useTransform(ry, (v) => v * (2 + i))
  const y = useTransform(rx, (v) => -v * (2 + i))
  const place = phone
    ? i === 0
      ? '-bottom-6 -left-4 w-[24%] min-w-[5rem] max-w-[10.5rem] lg:-left-10'
      : '-bottom-10 right-[8%] w-[22%] min-w-[4.6rem] max-w-[9.5rem]'
    : '-bottom-8 -left-4 w-[46%] max-w-[22rem] lg:-left-10'
  return (
    <motion.div
      initial={{ opacity: 0, y: 90, rotate: i % 2 ? 10 : -10 }}
      animate={{ opacity: 1, y: 0, rotate: i % 2 ? 4 : -4 }}
      transition={{ duration: 0.9, ease, delay: 0.45 + i * 0.15 }}
      style={{ x, y }}
      className={`absolute z-10 ${place}`}
    >
      <div className="animate-float" style={{ animationDelay: `${-i * 3}s` }}>
        {phone ? (
          <div className="rounded-[1.6rem] bg-forest-deep p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85)] ring-1 ring-cream/20">
            <img src={s.url} alt={s.alt} loading="lazy" className="aspect-[9/19.5] w-full rounded-[1.2rem] object-cover object-top" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl bg-forest-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85)] ring-1 ring-cream/20">
            <div className="flex gap-1 px-2.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-terra" />
              <span className="h-1.5 w-1.5 rounded-full bg-terra-light/70" />
              <span className="h-1.5 w-1.5 rounded-full bg-cream/40" />
            </div>
            <img src={s.url} alt={s.alt} loading="lazy" className="aspect-[16/8] w-full object-cover" />
          </div>
        )}
      </div>
    </motion.div>
  )
}

/**
 * The project's UI: a short clip of the live site playing in a browser frame that tilts toward the
 * mouse, with phone screens (or a second view) floating in beside it. Projects without a clip show
 * a full-page screenshot that scrolls by itself (hover to drive it), or their built-in mock-up.
 */
function Showcase({ p }) {
  const frame = useRef(null)
  const shot = useRef(null)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 120, damping: 18 })
  const rotateY = useSpring(ry, { stiffness: 120, damping: 18 })
  const [hover, setHover] = useState(false)
  const clip = p.clip?.url
  const phone = p.screenStyle !== 'wide'
  // phones sit one on each side; a browser card takes the whole corner, so only one fits
  const screens = (p.screens ?? []).slice(0, phone ? 2 : 1)
  const image = p.cover && (p.mockup === 'image' || !mockups[p.mockup])
  const Mock = mockups[p.mockup]

  const move = (e) => {
    const r = frame.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    ry.set((x - 0.5) * 10)
    rx.set((0.5 - y) * 8)
    const el = shot.current?.querySelector('img')
    if (el) el.style.objectPosition = `50% ${Math.round(Math.min(1, Math.max(0, (y - 0.1) / 0.8)) * 100)}%`
  }
  const leave = () => {
    rx.set(0)
    ry.set(0)
    setHover(false)
  }

  return (
    <motion.div
      ref={frame}
      data-cursor
      onMouseEnter={() => setHover(true)}
      onMouseMove={move}
      onMouseLeave={leave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className="relative h-full"
    >
      <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[1.4rem] border border-cream/15 bg-forest-3 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-2 border-b border-cream/10 bg-forest-2 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-terra" />
          <span className="h-2.5 w-2.5 rounded-full bg-terra-light/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-cream/40" />
          <span className="ml-3 truncate rounded-full bg-forest-deep/60 px-3 py-1 text-[11px] text-sand">{host(p.url) || `${p.slug}.app`}</span>
        </div>
        <div ref={shot} className="relative min-h-0 flex-1 overflow-hidden bg-cream">
          {clip ? (
            <video
              key={clip}
              src={clip}
              poster={p.cover?.url}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={`${p.name}: a short recording of the live site`}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : image ? (
            <Media
              media={p.cover}
              sizes="(min-width: 1024px) 50vw, 90vw"
              className={`absolute inset-0 h-full w-full object-cover ${hover ? '' : 'animate-page-scroll'}`}
              style={{ objectPosition: '50% 0%' }}
            />
          ) : Mock ? (
            <div className="grid h-full place-items-center bg-forest-3 bg-[radial-gradient(closest-side,rgba(200,105,63,0.35),transparent)] p-6">
              <div className="aspect-[16/11] h-[86%] max-w-full animate-float">
                <Mock />
              </div>
            </div>
          ) : (
            <div className="grid h-full place-items-center bg-forest-3 font-display text-4xl text-sand">{p.name}</div>
          )}
        </div>
      </div>
      {screens.map((s, i) => (
        <Screen key={s.url} s={s} i={i} phone={phone} rx={rotateX} ry={rotateY} />
      ))}
    </motion.div>
  )
}

/**
 * One project at a time. Each scroll brings in the next project: the pill moves to its name, the
 * details slide up and the UI swaps in. After the last project the next scroll leaves the slide;
 * scrolling up walks back through them.
 */
export default function Work({ section, num, site }) {
  const { active } = useSlide()
  const { index: deckIndex, ids } = useDeck()
  const me = ids.indexOf(section.anchorId ?? 'work')
  const projects = site.projects
  const n = projects.length

  const [current, setCurrent] = useState(0)
  const [dir, setDir] = useState(1)
  const currentRef = useRef(0)
  const acc = useRef(0)
  const lastScroll = useRef(0)
  const fired = useRef(false)
  const settleUntil = useRef(0)

  const show = useCallback(
    (i) => {
      const next = Math.max(0, Math.min(n - 1, i))
      if (next === currentRef.current) return
      setDir(next > currentRef.current ? 1 : -1)
      currentRef.current = next
      setCurrent(next)
    },
    [n],
  )

  // start at the first project, except when scrolling back up from the very next slide
  const lastDeck = useRef(deckIndex)
  useEffect(() => {
    if (deckIndex === me && lastDeck.current !== me) {
      const start = lastDeck.current === me + 1 ? n - 1 : 0
      currentRef.current = start
      setCurrent(start)
      acc.current = 0
    }
    lastDeck.current = deckIndex
  }, [deckIndex, me, n])

  useSlideScrub(
    useCallback(
      (dy) => {
        const now = performance.now()
        if (now - lastScroll.current > GAP_MS) {
          fired.current = false
          acc.current = 0
        }
        lastScroll.current = now
        if (fired.current || now < settleUntil.current) return true // this gesture (and its momentum) is used up
        const target = currentRef.current + Math.sign(dy)
        if (target < 0 || target >= n) {
          acc.current = 0
          return false
        }
        if (Math.sign(acc.current) !== Math.sign(dy)) acc.current = 0
        acc.current += dy
        if (Math.abs(acc.current) >= STEP) {
          acc.current = 0
          fired.current = true
          settleUntil.current = now + MAX_WAIT_MS // until the new project has finished coming in
          show(target)
        }
        return true
      },
      [n, show],
    ),
  )

  // the outline word fills as you go through the projects
  const progress = useSpring(0, { stiffness: 90, damping: 20 })
  useEffect(() => progress.set(n > 1 ? current / (n - 1) : 1), [current, n, progress])
  const fill = useTransform(progress, (v) => `inset(0 ${100 - v * 100}% 0 0)`)

  const p = projects[current]
  if (!p) return null
  const word = section.navLabel || 'Work'

  return (
    <div className="relative h-full min-h-[600px] overflow-hidden">
      <Glow className="right-1/4 -bottom-60 h-[40rem] w-[40rem]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[2%] text-center font-display text-[clamp(6rem,22vw,20rem)] leading-none text-transparent uppercase select-none [-webkit-text-stroke:1px_rgba(239,229,208,0.08)]">
        {word}
        <motion.span style={{ clipPath: fill }} className="absolute inset-0 text-terra/[0.06] [-webkit-text-stroke:0]">
          {word}
        </motion.span>
      </div>

      <div className="relative mx-auto flex h-full w-full max-w-[1400px] flex-col px-6 pt-24 pb-8 md:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <Kicker num={num} label={section.label} />
            <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />
          </div>

          {/* the pill: one tab per project, the highlight slides to the one on screen */}
          <motion.nav
            aria-label="Projects"
            initial={{ opacity: 0, y: 20 }}
            animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, ease, delay: active ? 0.7 : 0 }}
            className="mb-1 flex rounded-full border border-cream/15 bg-forest-2/80 p-1 backdrop-blur-sm"
          >
            {projects.map((x, i) => (
              <button
                key={x.slug}
                onClick={() => show(i)}
                aria-current={i === current}
                className={`relative rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-4 ${i === current ? 'text-forest' : 'text-sand hover:text-cream'}`}
              >
                {i === current && <motion.span layoutId="work-pill" className="absolute inset-0 rounded-full bg-terra-light" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">
                  <span className="sm:hidden">{pad(i + 1)}</span>
                  <span className="hidden sm:inline">{x.name}</span>
                </span>
              </button>
            ))}
          </motion.nav>
        </div>

        <div className="mt-6 grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:grid-rows-1 lg:gap-12">
          {/* details */}
          <div className="relative min-h-0">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={p.slug}
                custom={dir}
                variants={{
                  enter: (d) => ({ opacity: 0, y: 50 * d }),
                  show: { opacity: 1, y: 0 },
                  exit: (d) => ({ opacity: 0, y: -50 * d }),
                }}
                initial="enter"
                animate={active ? 'show' : 'enter'}
                exit="exit"
                transition={{ duration: 0.55, ease, delay: active ? 0.1 : 0 }}
                className="flex h-full flex-col justify-center"
              >
                <div className="flex items-baseline gap-3 font-display">
                  <span className="text-5xl leading-none text-terra-light md:text-7xl">{pad(current + 1)}</span>
                  <span className="text-lg text-sand">/ {pad(n)}</span>
                </div>
                <p className="mt-3 text-[11px] font-semibold tracking-[0.2em] text-sand uppercase md:mt-4">{p.kind}</p>
                <h3 className="mt-2 font-display text-[clamp(1.8rem,3.6vw,3.2rem)] leading-none tracking-wide uppercase">{p.name}</h3>
                <p className="mt-2 text-xs font-semibold text-terra-light">{[p.period, p.role].filter(Boolean).join(' · ')}</p>
                <p className="mt-3 line-clamp-3 max-w-lg text-sm leading-relaxed text-sand md:mt-4 md:line-clamp-4 md:text-base">{p.summary}</p>
                <div className="mt-4 hidden max-w-lg flex-wrap gap-1.5 sm:flex md:mt-5">
                  {p.stack.map((t, i) => (
                    <motion.span
                      key={t}
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.25 + i * 0.04 }}
                      className="rounded-full border border-cream/15 px-2.5 py-1 text-[11px] font-medium text-cream/85"
                    >
                      {t}
                    </motion.span>
                  ))}
                </div>
                {p.url && (
                  <a href={p.url} target="_blank" rel="noreferrer" className={`${btn.solid} mt-5 self-start md:mt-6`}>
                    {section.content?.visitLabel || 'Visit live site'} ↗
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* the UI */}
          <div className="relative min-h-[12rem] [perspective:1200px]">
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              <motion.div
                key={p.slug}
                custom={dir}
                variants={{
                  enter: (d) => ({ opacity: 0, x: 120 * d, rotateY: -12 * d, scale: 0.92 }),
                  show: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
                  exit: (d) => ({ opacity: 0, x: -120 * d, rotateY: 12 * d, scale: 0.92 }),
                }}
                initial="enter"
                animate={active ? 'show' : 'enter'}
                exit="exit"
                transition={{ duration: 0.8, ease, delay: active ? 0.15 : 0 }}
                onAnimationComplete={(name) => {
                  if (name === 'show') settleUntil.current = Math.min(settleUntil.current, performance.now() + SETTLE_MS)
                }}
                className="absolute inset-0"
              >
                <Showcase p={p} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
