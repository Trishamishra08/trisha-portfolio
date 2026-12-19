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
    <div className="relative flex min-h-full flex-col overflow-hidden">
      <Glow className="top-1/2 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-[45%] sm:h-[42rem] sm:w-[42rem]" />

      {socials.length > 0 && (
        <In delay={0.6} x={-20} y={0} className="absolute top-1/2 left-5 z-10 hidden -translate-y-1/2 flex-col gap-5 xl:left-7 lg:flex">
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

      <div className="relative mx-auto grid w-full max-w-[1300px] flex-1 content-center items-center gap-2.5 px-4 pt-16 pb-3 sm:gap-6 sm:px-6 sm:pt-20 sm:pb-6 md:gap-8 md:px-12 md:pt-24 md:pb-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-10 lg:px-16">
        {/* portrait first on phones, centred between the two text columns on desktop */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={active ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
          transition={{ duration: 1.2, ease, delay: active ? 0.35 : 0 }}
          className="relative mx-auto lg:order-2"
        >
          <div className="absolute -inset-2 rounded-full border border-terra/40 sm:-inset-3" />
          <motion.div
            className="absolute -inset-3.5 rounded-full border border-dashed border-cream/15 sm:-inset-7"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          />
          <Photo
            media={photo}
            priority
            sizes="(min-width: 1024px) 26rem, 32vw"
            className="h-28 w-28 rounded-full sm:h-44 sm:w-44 md:h-[20rem] md:w-[20rem] xl:h-[26rem] xl:w-[26rem]"
          />
        </motion.div>

        <div className="text-center lg:order-1 lg:text-left">
          <In delay={0.15}>
            <p className="text-xs font-semibold tracking-[0.25em] text-terra-light uppercase sm:text-sm sm:tracking-[0.3em]">{greeting}</p>
          </In>
          <In delay={0.25}>
            <h1 className="mt-1 font-display text-[clamp(2.05rem,8vw,5rem)] leading-[0.95] tracking-wide uppercase sm:mt-3 lg:text-[clamp(2.6rem,6vw,5rem)]">
              {settings.firstName}
              <br />
              <span className="text-cream/80">{settings.lastName}</span>
            </h1>
          </In>
          {settings.availability.on && (
            <In delay={0.4}>
              <p className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-cream/15 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-sand uppercase sm:mt-6 sm:gap-3 sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.2em]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terra-light opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-terra-light" />
                </span>
                {settings.availability.text}
              </p>
            </In>
          )}
        </div>

        <div className="text-center lg:order-3 lg:text-left">
          <In delay={0.35}>
            <p className="text-xs font-semibold tracking-[0.25em] text-sand uppercase sm:text-sm sm:tracking-[0.3em]">{settings.stack}</p>
          </In>
          <In delay={0.45}>
            <p className="mt-1 min-h-[1.35em] font-display text-[clamp(1.35rem,5vw,2.8rem)] leading-[1.05] text-terra-light uppercase sm:mt-3 sm:min-h-[2.2em] lg:text-[clamp(1.8rem,3.2vw,2.8rem)]">
              <Typewriter words={words} run={active} />
            </p>
          </In>
          <In delay={0.55}>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-sand sm:mt-5 sm:text-sm md:text-base lg:mx-0">{tagline}</p>
          </In>
          <In delay={0.65} className="mt-3 flex flex-wrap justify-center gap-2.5 sm:mt-7 sm:gap-3 lg:justify-start">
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
          {socials.length > 0 && (
            <In delay={0.72} className="mt-2.5 flex flex-wrap justify-center gap-4 lg:hidden">
              {socials.map(([k, v]) => (
                <a
                  key={k}
                  href={k === 'email' ? `mailto:${v}` : v}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-semibold tracking-[0.18em] text-sand uppercase transition hover:text-terra-light"
                >
                  {SOCIAL_LABELS[k]}
                </a>
              ))}
            </In>
          )}
        </div>
      </div>

      {settings.marquee.length > 0 && (
        <div className="relative mt-auto overflow-hidden border-t border-cream/10 py-2 sm:py-3">
          <div className="flex w-max animate-marquee gap-6 text-xs font-semibold tracking-[0.22em] text-sand uppercase sm:gap-10 sm:text-sm sm:tracking-[0.25em]">
            {[...settings.marquee, ...settings.marquee].map((m, i) => (
              <span key={i} className="flex items-center gap-6 whitespace-nowrap sm:gap-10">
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
