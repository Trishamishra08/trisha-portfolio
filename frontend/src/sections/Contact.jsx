import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import GoldScene from '../components/effects/GoldScene'
import { API_URL, sendMessage } from '../api/client'
import Section from '../components/ui/Section'
import { Reveal, SplitWords } from '../components/ui/Reveal'

const YEAR = new Date().getFullYear()

export default function Contact({ section, num, site }) {
  const { settings } = site
  const { headingTop, headingBottom, blurb, successText, errorText } = section.content
  const [status, setStatus] = useState('idle')
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const markY = useTransform(scrollYProgress, [0.5, 1], ['40%', '0%'])

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    if (API_URL) {
      // backend stores it in the admin inbox
      setStatus('sending')
      try {
        await sendMessage({ name: d.name, email: d.email, message: d.message, website: d.website })
        setStatus('sent')
        form.reset()
      } catch {
        setStatus('error')
      }
    } else if (settings.socials.email) {
      // no backend configured: fall back to the visitor's mail app
      const body = encodeURIComponent(`${d.message}\n\n— ${d.name} (${d.email})`)
      window.location.href = `mailto:${settings.socials.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + d.name)}&body=${body}`
      setStatus('sent')
    } else setStatus('error')
  }

  const input =
    'w-full border-b border-white/25 bg-transparent py-4 text-lg text-cream outline-none transition placeholder:text-cream/40 focus:border-brand-light'
  const links = [
    settings.socials.email && { l: 'Email', h: `mailto:${settings.socials.email}` },
    settings.socials.github && { l: 'GitHub', h: settings.socials.github },
    settings.socials.linkedin && { l: 'LinkedIn', h: settings.socials.linkedin },
    settings.resume && { l: 'Résumé', h: settings.resume.url },
  ].filter(Boolean)

  return (
    <Section id="contact" variant="dark" bleed>
      <div ref={ref} className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_78%,transparent_92%)]">
        <GoldScene progress={scrollYProgress} dark pieces={8} steamAt={['80%', '30%']} />
      </div>
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[50rem] -translate-x-1/2 rounded-full bg-gold/25 blur-[120px]" />

      <div className="relative mx-auto max-w-[1400px] px-6 pt-32 pb-10 md:px-12 md:pt-48">
        <div className="flex items-center gap-5">
          {num && <span className="text-gold pr-1 font-serif text-3xl italic">{num}</span>}
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
            className="h-px flex-1 origin-left bg-white/20"
          />
          <span className="text-xs font-semibold tracking-[0.3em] text-cream/60 uppercase">{section.label}</span>
        </div>

        <h2 className="mt-10 font-display text-[10.5vw] leading-[0.95] font-black tracking-tight uppercase md:text-[7.5vw]">
          <SplitWords text={headingTop} stagger={0.1} />
          <br />
          <SplitWords text={headingBottom} delay={0.2} stagger={0.1} />
        </h2>

        <div className="mt-20 grid gap-14 md:grid-cols-2">
          <Reveal>
            <p className="max-w-md text-xl leading-relaxed text-cream/80">{blurb}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {links.map((l) => (
                <a
                  key={l.l}
                  href={l.h}
                  target={l.h.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="rounded-full border border-white/30 px-6 py-3 font-semibold transition hover:border-brand-light hover:bg-brand-light hover:text-ink"
                >
                  {l.l} ↗
                </a>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <form onSubmit={onSubmit} className="space-y-4">
              <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={input} />
              <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="Your email" className={input} />
              <textarea name="message" required maxLength={5000} rows={3} placeholder="Tell me about the role or project" className={input} />
              {/* honeypot: hidden from people, bots fill it in */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
              <button
                disabled={status === 'sending'}
                className="bg-gold-sheen mt-4 rounded-full px-10 py-4 font-semibold text-ink shadow-[0_10px_30px_-10px_rgba(224,184,102,0.6)] transition hover:brightness-110 disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending…' : 'Send message →'}
              </button>
              <p role="status" className="text-sm text-cream/90">
                {status === 'sent' && successText}
                {status === 'error' && (settings.socials.email ? `${errorText} You can also email ${settings.socials.email}.` : errorText)}
              </p>
            </form>
          </Reveal>
        </div>

        {/* giant wordmark that rises into place as the page ends */}
        <div aria-hidden className="mt-28 overflow-hidden select-none">
          <motion.div
            style={{ y: markY }}
            className="text-gold text-center font-display text-[17vw] leading-[0.85] font-black tracking-tight whitespace-nowrap uppercase md:text-[14vw]"
          >
            {settings.firstName}
          </motion.div>
        </div>

        <footer className="mt-6 flex flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-sm text-cream/60">
          <span>
            © {YEAR} {settings.firstName} {settings.lastName}
          </span>
          <span>{settings.footerText}</span>
        </footer>
      </div>
    </Section>
  )
}
