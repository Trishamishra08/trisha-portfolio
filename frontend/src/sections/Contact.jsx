import { useState } from 'react'
import { API_URL, sendMessage } from '../api/client'
import { Glow, In, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { btn } from '../components/ui/styles'

const YEAR = new Date().getFullYear()

export default function Contact({ section, num, site }) {
  const { settings } = site
  const { headingTop, headingBottom, blurb, successText, errorText } = section.content
  const [status, setStatus] = useState('idle')
  const [copied, setCopied] = useState(false)
  const email = settings.socials.email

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
    } else if (email) {
      // no backend configured: fall back to the visitor's mail app
      const body = encodeURIComponent(`${d.message}\n\n— ${d.name} (${d.email})`)
      window.location.href = `mailto:${email}?subject=${encodeURIComponent('Portfolio enquiry from ' + d.name)}&body=${body}`
      setStatus('sent')
    } else setStatus('error')
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  const input =
    'w-full rounded-xl border border-cream/15 bg-forest/60 px-4 py-3 text-cream outline-none transition placeholder:text-sand/70 focus:border-terra-light'
  const links = [
    settings.socials.github && { l: 'GitHub', h: settings.socials.github },
    settings.socials.linkedin && { l: 'LinkedIn', h: settings.socials.linkedin },
    settings.resume && { l: 'Résumé', h: settings.resume.url },
  ].filter(Boolean)

  return (
    <div className="relative flex min-h-full flex-col">
      <Glow className="top-0 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 -translate-y-1/3" />
      <SlideBody className="flex-1">
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Kicker num={num} label={section.label} />
            <Title text={`${headingTop} ${headingBottom}`} className="text-[clamp(2.4rem,5.5vw,4.6rem)]" />
            <In delay={0.3}>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-sand">{blurb}</p>
            </In>
            {email && (
              <In delay={0.4} className="mt-7">
                <button onClick={copyEmail} className={btn.solid}>
                  {copied ? 'Copied ✓' : 'Copy email'}
                </button>
              </In>
            )}

            <In delay={0.5} className="mt-10 grid gap-8 sm:grid-cols-2">
              {email && (
                <div>
                  <p className="text-xs font-semibold tracking-[0.25em] text-terra-light uppercase">Email</p>
                  <a href={`mailto:${email}`} className="mt-2 block text-cream hover:text-terra-light">
                    {email}
                  </a>
                </div>
              )}
              {links.length > 0 && (
                <div>
                  <p className="text-xs font-semibold tracking-[0.25em] text-terra-light uppercase">Elsewhere</p>
                  <ul className="mt-2 space-y-1">
                    {links.map((l) => (
                      <li key={l.l}>
                        <a href={l.h} target="_blank" rel="noreferrer" className="text-cream hover:text-terra-light">
                          {l.l} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </In>
          </div>

          <In delay={0.35}>
            <form onSubmit={onSubmit} className="space-y-3 rounded-[1.8rem] border border-cream/10 bg-forest-2 p-6 md:p-8">
              <p className="mb-2 font-display text-xl tracking-wide uppercase">Tell me about your next project</p>
              <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={input} />
              <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="Your email" className={input} />
              <textarea name="message" required maxLength={5000} rows={4} placeholder="The role or project" className={input} />
              {/* honeypot: hidden from people, bots fill it in */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
              <button disabled={status === 'sending'} className={`${btn.solid} mt-2 disabled:opacity-60`}>
                {status === 'sending' ? 'Sending…' : 'Send message →'}
              </button>
              <p role="status" className="text-sm text-sand">
                {status === 'sent' && successText}
                {status === 'error' && (email ? `${errorText} You can also email ${email}.` : errorText)}
              </p>
            </form>
          </In>
        </div>
      </SlideBody>

      <footer className="relative mx-auto flex w-full max-w-[1240px] flex-wrap justify-between gap-3 border-t border-cream/10 px-6 py-5 text-sm text-sand md:px-12">
        <span>
          © {YEAR} {settings.firstName} {settings.lastName}
        </span>
        <span>{settings.footerText}</span>
      </footer>
    </div>
  )
}
