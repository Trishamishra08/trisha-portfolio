import { lazy, Suspense, useRef, useState } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { scrollToId } from '../hooks/useLenis'
import Media from '../components/ui/Media'
import HeroShape from '../components/effects/HeroShape'
import GoldScene from '../components/effects/GoldScene'

const Hero3D = lazy(() => import('../components/effects/Hero3D'))
const ease = [0.22, 1, 0.36, 1]

/** three.js costs ~240 kB gzipped: only desktop pointers without reduced-motion or data-saver get it. */
function canUse3D() {
  if (typeof window === 'undefined') return false
  const nav = navigator
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !nav.connection?.saveData
  )
}

function Line({ children, delay, ready, className = '' }) {
  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span
        className={`block ${className}`}
        initial={{ y: '115%', filter: 'blur(14px)', letterSpacing: '0.12em' }}
        animate={ready ? { y: 0, filter: 'blur(0px)', letterSpacing: '0em' } : {}}
        transition={{ duration: 1.3, ease, delay }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export default function Hero({ section, site, ready: loaded }) {
  const { settings } = site
  const { tagline, ctaPrimary, ctaSecondary } = section.content
  const banner = section.images.banner

  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.35 })
  const near = useInView(ref, { once: true, margin: '600px 0px' }) // start downloading three.js a bit before it's needed
  const onScreen = useInView(ref, { margin: '100px 0px' })
  const [use3D] = useState(canUse3D)
  const ready = loaded && seen

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yText = useTransform(scrollYProgress, [0, 1], [0, 140])
  const yShape = useTransform(scrollYProgress, [0, 1], [0, -200])
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0])
  const pushIn = useTransform(scrollYProgress, [0, 1], [1, 1.18]) // slow camera push-in as you scroll
  const hasWork = site.sections.some((s) => s.key === 'work' && s.enabled)
  const hasContact = site.sections.some((s) => s.key === 'contact' && s.enabled)

  return (
    <section id="hero" ref={ref} className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-28">
      {/* warm glow the shape sits in, like a spotlit product */}
      <div aria-hidden className="pointer-events-none absolute top-[10%] right-[-10%] z-0 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(224,184,102,0.35),transparent_65%)]" />
      <GoldScene progress={scrollYProgress} ready={ready} />
      {/* soft paper wash so the ribbons never fight the copy */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_55%_45%_at_25%_62%,rgba(250,246,238,0.92),rgba(250,246,238,0.6)_55%,transparent_80%)]"
      />
      <motion.div
        style={{ y: yShape, scale: pushIn }}
        className="absolute top-[14%] right-[-18%] z-[1] h-[22rem] w-[22rem] sm:right-[-6%] md:right-[2%] md:h-[34rem] md:w-[34rem] lg:h-[40rem] lg:w-[40rem]"
      >
        {banner ? (
          <Media media={banner} sizes="(min-width: 1024px) 40rem, (min-width: 768px) 34rem, 22rem" className="h-full w-full rounded-[3rem] object-cover" />
        ) : use3D && near ? (
          <Suspense fallback={<HeroShape />}>
            <Hero3D active={onScreen} />
          </Suspense>
        ) : (
          <HeroShape />
        )}
      </motion.div>

      <motion.div style={{ y: yText, opacity: fade }} className="relative z-10 mx-auto w-full max-w-[1400px] px-6 md:px-12">
        {settings.availability.on && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1, duration: 0.8 }}
            className="mb-8 flex items-center gap-3 text-xs font-semibold tracking-[0.3em] uppercase"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            {settings.availability.text}
          </motion.p>
        )}

        <h1 className="font-display text-[14vw] leading-[0.95] font-black tracking-tight uppercase sm:text-[12vw] lg:text-[10vw]">
          <Line ready={ready} delay={0.15}>
            {settings.firstName}
          </Line>
          <Line ready={ready} delay={0.3} className="text-gold pr-[0.1em] font-serif text-[1.15em] font-normal normal-case italic">
            {settings.lastName}
          </Line>
        </h1>

        <div className="mt-12 grid items-end gap-8 md:grid-cols-[1.2fr_1fr]">
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.7, duration: 0.9, ease }}
            className="max-w-xl text-lg leading-relaxed text-mute md:text-xl"
          >
            <span className="font-semibold text-ink">
              {settings.role} ({settings.stack}).
            </span>{' '}
            {tagline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.85, duration: 0.9, ease }}
            className="flex flex-wrap gap-4 md:justify-end"
          >
            {hasWork && ctaPrimary && (
              <button onClick={() => scrollToId('work')} className="group rounded-full bg-ink px-8 py-4 font-semibold text-cream transition hover:bg-brand">
                {ctaPrimary} <span className="inline-block transition group-hover:translate-x-1">→</span>
              </button>
            )}
            {hasContact && ctaSecondary && (
              <button
                onClick={() => scrollToId('contact')}
                className="rounded-full border border-ink/20 px-8 py-4 font-semibold transition hover:border-brand hover:text-brand"
              >
                {ctaSecondary}
              </button>
            )}
          </motion.div>
        </div>
      </motion.div>

      {settings.marquee.length > 0 && (
        <div className="relative z-10 mt-16 overflow-hidden border-y border-ink/15 py-5">
          <div className="flex w-max animate-marquee gap-12 font-serif text-3xl italic">
            {[...settings.marquee, ...settings.marquee].map((m, i) => (
              <span key={i} className="flex items-center gap-12 whitespace-nowrap">
                {m}
                <span className="text-gold text-xl not-italic">✦</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
