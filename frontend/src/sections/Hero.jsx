import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useDeck, useSlide } from '../state/deck'
import { Glow, In, Photo } from '../components/ui/Slide'
import { btn, ease } from '../components/ui/styles'

/** Types a phrase, holds it, deletes it, moves to the next: the role line in the reference. */
function Typewriter({ words, run }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const word = words[i % words.length] ?? ''

  useEffect(() => {
    if (!run || reduce) return
    const done = !deleting && n === word.length
    const empty = deleting && n === 0
    const t = window.setTimeout(
      () => {
        if (done) setDeleting(true)
        else if (empty) {
          setDeleting(false)
          setI((v) => v + 1)
        } else setN((v) => v + (deleting ? -1 : 1))
      },
      done ? 2200 : empty ? 350 : deleting ? 40 : 75,
    )
    return () => window.clearTimeout(t)
  }, [run, reduce, n, deleting, word.length])

  return (
    <span aria-label={words[0]}>
      <span aria-hidden>{reduce ? words[0] : word.slice(0, n)}</span>
      <span aria-hidden className="ml-1 inline-block h-[0.9em] w-[3px] animate-blink bg-terra-light align-[-0.08em]" />
    </span>
  )
}

const SOCIAL_LABELS = { email: 'Email', github: 'GitHub', linkedin: 'LinkedIn' }

export default function Hero({ section, site }) {
  const { settings } = site
  const { greeting = 'Hello, I’m', tagline, ctaPrimary, ctaSecondary } = section.content
  const { active } = useSlide()
  const { goTo, ids } = useDeck()
  // the hero uses its own banner if one is set, otherwise the portrait from the cover
  const photo = section.images.banner ?? site.sections.find((s) => s.key === 'intro')?.images.portrait ?? null
  const words = [settings.role, ...settings.stack.split('/').map((s) => `${s.trim()} Developer`)].filter(Boolean)
  const socials = Object.entries(settings.socials).filter(([, v]) => v)
  const go = (key) => ids.includes(key) && goTo(ids.indexOf(key))

  return (
    <div className="relative flex min-h-full flex-col">
      <Glow className="top-1/2 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-[45%]" />

      {socials.length > 0 && (
        <In delay={0.6} x={-20} y={0} className="absolute top-1/2 left-6 z-10 hidden -translate-y-1/2 flex-col gap-5 md:left-12 lg:flex">
          {socials.map(([k, v]) => (
            <a
              key={k}
              href={k === 'email' ? `mailto:${v}` : v}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold tracking-[0.2em] text-sand uppercase [writing-mode:vertical-rl] hover:text-terra-light"
            >
              {SOCIAL_LABELS[k]}
            </a>
          ))}
        </In>
      )}

      <div className="relative mx-auto grid w-full max-w-[1300px] flex-1 items-center gap-5 px-6 pt-20 pb-14 md:gap-8 md:px-12 md:pt-24 md:pb-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
        {/* portrait first on phones, centred between the two text columns on desktop */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={active ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
          transition={{ duration: 1.2, ease, delay: active ? 0.35 : 0 }}
          className="relative mx-auto lg:order-2"
        >
          <div className="absolute -inset-3 rounded-full border border-terra/40" />
          <motion.div
            className="absolute -inset-7 rounded-full border border-dashed border-cream/15"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          />
          <Photo
            media={photo}
            priority
            sizes="(min-width: 1024px) 26rem, 60vw"
            className="h-[min(60vw,15rem)] w-[min(60vw,15rem)] rounded-full md:h-[22rem] md:w-[22rem] xl:h-[26rem] xl:w-[26rem]"
          />
        </motion.div>

        <div className="lg:order-1">
          <In delay={0.15}>
            <p className="text-sm font-semibold tracking-[0.3em] text-terra-light uppercase">{greeting}</p>
          </In>
          <In delay={0.25}>
            <h1 className="mt-3 font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] tracking-wide uppercase">
              {settings.firstName}
              <br />
              <span className="text-cream/80">{settings.lastName}</span>
            </h1>
          </In>
          {settings.availability.on && (
            <In delay={0.4}>
              <p className="mt-6 inline-flex items-center gap-3 rounded-full border border-cream/15 px-4 py-2 text-xs font-semibold tracking-[0.2em] text-sand uppercase">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terra-light opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-terra-light" />
                </span>
                {settings.availability.text}
              </p>
            </In>
          )}
        </div>

        <div className="lg:order-3">
          <In delay={0.35}>
            <p className="text-sm font-semibold tracking-[0.3em] text-sand uppercase">{settings.stack}</p>
          </In>
          <In delay={0.45}>
            <p className="mt-3 min-h-[2.2em] font-display text-[clamp(1.8rem,3.2vw,2.8rem)] leading-[1.05] text-terra-light uppercase">
              <Typewriter words={words} run={active} />
            </p>
          </In>
          <In delay={0.55}>
            <p className="mt-5 max-w-sm leading-relaxed text-sand">{tagline}</p>
          </In>
          <In delay={0.65} className="mt-7 flex flex-wrap gap-3">
            {ctaPrimary && ids.includes('work') && (
              <button onClick={() => go('work')} className={btn.solid}>
                {ctaPrimary} <span aria-hidden>→</span>
              </button>
            )}
            {ctaSecondary && ids.includes('contact') && (
              <button onClick={() => go('contact')} className={btn.ghost}>
                {ctaSecondary}
              </button>
            )}
          </In>
        </div>
      </div>

      {settings.marquee.length > 0 && (
        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-t border-cream/10 py-3">
          <div className="flex w-max animate-marquee gap-10 text-sm font-semibold tracking-[0.25em] text-sand uppercase">
            {[...settings.marquee, ...settings.marquee].map((m, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap">
                {m}
                <span className="text-terra">✦</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
