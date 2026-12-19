import { useState } from 'react'
import { API_URL, sendMessage } from '../api/client'
import { Glow, In, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { btn } from '../components/ui/styles'

const YEAR = new Date().getFullYear()

export default function Contact({ section, num, site }) {
  const { settings } = site
  const { headingTop, headingBottom, blurb, successText, errorText } = section.content
  // button and form labels, editable in the admin panel; these are the fallbacks
  const t = { copyLabel: 'Copy email', copiedLabel: 'Copied ✓', emailLabel: 'Email', elsewhereLabel: 'Elsewhere', formTitle: 'Tell me about your next project', namePlaceholder: 'Your name', emailPlaceholder: 'Your email', messagePlaceholder: 'The role or project', sendLabel: 'Send message →', sendingLabel: 'Sending…' }
  for (const k of Object.keys(t)) if (section.content[k]) t[k] = section.content[k]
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
    'w-full rounded-xl border border-cream/15 bg-forest/60 px-3.5 py-2.5 text-sm text-cream outline-none transition placeholder:text-sand/70 focus:border-terra-light sm:px-4 sm:py-3 sm:text-base'
  const links = [
    settings.socials.github && { l: 'GitHub', h: settings.socials.github },
    settings.socials.linkedin && { l: 'LinkedIn', h: settings.socials.linkedin },
    settings.resume && { l: 'Résumé', h: settings.resume.url },
  ].filter(Boolean)

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden">
      <Glow className="top-0 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 -translate-y-1/3" />
      <SlideBody className="flex-1">
        <div className="grid items-start gap-5 sm:gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div>
            <Kicker num={num} label={section.label} />
            <Title text={`${headingTop} ${headingBottom}`} className="text-[clamp(1.85rem,5.5vw,4.6rem)]" />
            <In delay={0.3}>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-sand sm:mt-5 sm:text-base md:mt-6 md:text-lg">{blurb}</p>
            </In>
            {email && (
              <In delay={0.4} className="mt-3.5 sm:mt-6 md:mt-7">
                <button onClick={copyEmail} className={btn.solid}>
                  {copied ? t.copiedLabel : t.copyLabel}
                </button>
              </In>
            )}

            <In delay={0.5} className="mt-4 grid grid-cols-1 gap-3 min-[400px]:grid-cols-[1.35fr_1fr] sm:mt-8 sm:gap-6 md:mt-10 md:gap-8">
              {email && (
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-terra-light uppercase sm:text-xs sm:tracking-[0.25em]">{t.emailLabel}</p>
                  <a href={`mailto:${email}`} className="mt-1 block text-xs break-all text-cream hover:text-terra-light sm:mt-2 sm:text-base">
                    {email}
                  </a>
                </div>
              )}
              {links.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-terra-light uppercase sm:text-xs sm:tracking-[0.25em]">{t.elsewhereLabel}</p>
                  <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs sm:mt-2 sm:block sm:space-y-1 sm:text-base">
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
            <form onSubmit={onSubmit} className="space-y-2 rounded-2xl border border-cream/10 bg-forest-2 p-3.5 sm:space-y-3 sm:rounded-[1.8rem] sm:p-6 md:p-8">
              <p className="mb-1 font-display text-base tracking-wide uppercase sm:mb-2 sm:text-xl">{t.formTitle}</p>
              <input name="name" required maxLength={100} autoComplete="name" placeholder={t.namePlaceholder} className={input} />
              <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder={t.emailPlaceholder} className={input} />
              <textarea name="message" required maxLength={5000} rows={3} placeholder={t.messagePlaceholder} className={`${input} min-h-[4.2rem] sm:min-h-[6.5rem]`} />
              {/* honeypot: hidden from people, bots fill it in */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
              <button disabled={status === 'sending'} className={`${btn.solid} mt-1 sm:mt-2 disabled:opacity-60`}>
                {status === 'sending' ? t.sendingLabel : t.sendLabel}
              </button>
              <p role="status" className="text-xs text-sand sm:text-sm">
                {status === 'sent' && successText}
                {status === 'error' && (email ? `${errorText} You can also email ${email}.` : errorText)}
              </p>
            </form>
          </In>
        </div>
      </SlideBody>

      <footer className="relative mx-auto flex w-full max-w-[1240px] flex-wrap justify-between gap-2 border-t border-cream/10 px-4 py-3 text-xs text-sand sm:gap-3 sm:px-6 sm:py-5 sm:text-sm md:px-12">
        <span>
          © {YEAR} {settings.firstName} {settings.lastName}
        </span>
        <span>{settings.footerText}</span>
      </footer>
    </div>
  )
}
