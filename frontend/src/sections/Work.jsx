import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useDeck, useSlide, useSlideScrub } from '../state/deck'
import { Glow, Kicker, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'
import Media from '../components/ui/Media'
import { mockups } from '../components/mockups/registry'

/** The project's picture: an uploaded cover, or the built-in mock-up drawn at 2x and scaled down. */
function Preview({ p }) {
  if (p.mockup === 'image' || !mockups[p.mockup]) {
    return p.cover ? (
      <Media media={p.cover} sizes="(min-width: 1024px) 30rem, 82vw" className="h-full w-full object-cover object-top" />
    ) : (
      <div className="grid h-full place-items-center font-display text-3xl text-sand">{p.name}</div>
    )
  }
  const Mock = mockups[p.mockup]
  return (
    <div className="pointer-events-none absolute top-3 left-1/2 w-[190%] origin-top -translate-x-1/2 scale-50">
      <Mock />
    </div>
  )
}

const clamp = (v) => Math.min(1, Math.max(0, v))

/**
 * Project cards on one row. Like the intro word, scrolling is turned into the animation: each scroll
 * slides the row sideways (and fills the big outline word behind it). At the last card the next
 * scroll moves on to the next slide; scrolling up runs it backwards.
 */
export default function Work({ section, num, site }) {
  const { active } = useSlide()
  const { index, ids } = useDeck()
  const me = ids.indexOf(section.anchorId ?? 'work')
  const projects = site.projects

  const viewport = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  useLayoutEffect(() => {
    const measure = () => viewport.current && track.current && setDist(Math.max(0, track.current.scrollWidth - viewport.current.clientWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(viewport.current)
    ro.observe(track.current)
    return () => ro.disconnect()
  }, [projects.length])

  const raw = useMotionValue(0)
  const progress = useSpring(raw, { stiffness: 120, damping: 26 })
  const x = useTransform(progress, (v) => -v * dist)
  const skew = useTransform(useVelocity(x), [-2000, 2000], [5, -5])
  const fill = useTransform(progress, (v) => `inset(0 ${100 - v * 100}% 0 0)`)
  const bar = useTransform(progress, (v) => `${(0.08 + v * 0.92) * 100}%`)
  const [current, setCurrent] = useState(1)
  useMotionValueEvent(progress, 'change', (v) => setCurrent(Math.round(v * (projects.length - 1)) + 1))

  // always start at the first card, except when scrolling back up from the very next slide
  const lastIndex = useRef(index)
  useEffect(() => {
    if (index === me && lastIndex.current !== me) {
      const v = lastIndex.current === me + 1 ? 1 : 0
      raw.set(v)
      progress.jump(v)
    }
    lastIndex.current = index
  }, [index, me, raw, progress])

  useSlideScrub(
    useCallback(
      (dy) => {
        if (dist <= 0) return false
        const v = raw.get()
        if ((dy > 0 && v >= 1) || (dy < 0 && v <= 0)) return false
        raw.set(clamp(v + dy / Math.max(700, dist * 1.1)))
        return true
      },
      [raw, dist],
    ),
  )

  const word = section.navLabel || 'Work'

  return (
    <div className="relative h-full min-h-[560px] overflow-hidden">
      <Glow className="right-1/4 -bottom-60 h-[40rem] w-[40rem]" />

      {/* big outline word behind the cards that fills as the row slides */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[4%] text-center font-display text-[clamp(6rem,22vw,20rem)] leading-none text-transparent uppercase select-none [-webkit-text-stroke:1px_rgba(239,229,208,0.12)]">
        {word}
        <motion.span style={{ clipPath: fill }} className="absolute inset-0 text-terra/20 [-webkit-text-stroke:0]">
          {word}
        </motion.span>
      </div>

      {/* sized to the screen, so the slide never needs to scroll up and down */}
      <div className="relative mx-auto flex h-full w-full max-w-[1400px] flex-col px-6 pt-24 pb-8 md:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker num={num} label={section.label} />
            <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={active ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.8, delay: active ? 0.9 : 0 }}
            className="w-44 pb-2"
          >
            <div className="flex items-baseline justify-between font-display text-sm tracking-[0.2em] text-sand">
              <span>
                <span className="text-terra-light">{String(current).padStart(2, '0')}</span> / {String(projects.length).padStart(2, '0')}
              </span>
              <span className="text-[10px]">Scroll →</span>
            </div>
            <div className="mt-2 h-px w-full bg-cream/15">
              <motion.div style={{ width: bar }} className="h-full bg-terra-light" />
            </div>
          </motion.div>
        </div>

        <div ref={viewport} className="mt-6 min-h-0 flex-1">
          <motion.div ref={track} style={{ x, skewX: skew }} className="flex h-full w-max gap-5">
            {projects.map((p, i) => (
              <motion.article
                key={p.slug}
                data-cursor
                initial={{ opacity: 0, x: 160, rotate: 4 }}
                animate={active ? { opacity: 1, x: 0, rotate: 0 } : { opacity: 0, x: 160, rotate: 4 }}
                transition={{ duration: 1, ease, delay: active ? 0.45 + i * 0.12 : 0 }}
                whileHover={{ y: -8 }}
                className="group relative flex h-full w-[min(82vw,26rem)] shrink-0 flex-col overflow-hidden rounded-[1.8rem] border border-cream/10 bg-forest-2/95 backdrop-blur-sm lg:w-[30rem]"
              >
                <div className="flex items-start justify-between p-5 pb-0">
                  <span className="font-display text-5xl leading-none text-terra-light">{String(i + 1).padStart(2, '0')}</span>
                  <span className="max-w-[60%] text-right text-[11px] font-semibold tracking-[0.15em] text-sand uppercase">{p.kind}</span>
                </div>
                <div className="p-5 pt-3">
                  <h3 className="text-2xl font-bold">{p.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-sand">{[p.period, p.role].filter(Boolean).join(' · ')}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-sand">{p.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.stack.slice(0, 6).map((t) => (
                      <span key={t} className="rounded-full border border-cream/15 px-2.5 py-0.5 text-[11px] font-medium text-cream/80">
                        {t}
                      </span>
                    ))}
                  </div>
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-xs font-semibold text-terra-light underline underline-offset-4">
                      Live site ↗
                    </a>
                  )}
                </div>
                <div className="relative mx-4 mb-4 min-h-24 flex-1 overflow-hidden rounded-2xl bg-forest-3">
                  <div className="absolute -bottom-16 left-1/2 h-32 w-[80%] -translate-x-1/2 rounded-full bg-terra/40 blur-3xl transition duration-500 group-hover:bg-terra/60" />
                  <Preview p={p} />
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
