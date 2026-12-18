import { motion } from 'framer-motion'
import { useSlide } from '../state/deck'
import { Glow, Kicker, SlideBody, Title } from '../components/ui/Slide'
import { ease } from '../components/ui/styles'
import Media from '../components/ui/Media'
import { mockups } from '../components/mockups/registry'

/** The project's picture: an uploaded cover, or the built-in mock-up drawn at 2x and scaled down. */
function Preview({ p }) {
  if (p.mockup === 'image') {
    return p.cover ? (
      <Media media={p.cover} sizes="(min-width: 1024px) 24rem, 80vw" className="h-full w-full object-cover object-top" />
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

/** Numbered project cards that rise in one by one; side-scroll on phones. */
export default function Work({ section, num, site }) {
  const { active } = useSlide()
  return (
    <SlideBody wide>
      <Glow className="right-1/4 -bottom-60 h-[40rem] w-[40rem]" />
      <Kicker num={num} label={section.label} />
      <Title text={section.title} className="text-[clamp(2rem,4.4vw,3.6rem)]" />

      <div className="no-scrollbar -mx-6 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {site.projects.map((p, i) => (
          <motion.article
            key={p.slug}
            data-cursor
            initial={{ opacity: 0, y: 90, rotate: 3 }}
            animate={active ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: 90, rotate: 3 }}
            transition={{ duration: 0.9, ease, delay: active ? 0.5 + i * 0.12 : 0 }}
            whileHover={{ y: -8 }}
            className="group relative flex w-[82vw] shrink-0 snap-center flex-col overflow-hidden rounded-[1.8rem] border border-cream/10 bg-forest-2 md:w-auto"
          >
            <div className="flex items-start justify-between p-6 pb-0">
              <span className="font-display text-5xl leading-none text-terra-light">{String(i + 1).padStart(2, '0')}</span>
              <span className="max-w-[60%] text-right text-[11px] font-semibold tracking-[0.15em] text-sand uppercase">{p.kind}</span>
            </div>
            <div className="p-6 pt-4">
              <h3 className="text-2xl font-bold">{p.name}</h3>
              <p className="mt-1 text-xs font-semibold text-sand">{[p.period, p.role, p.commits].filter(Boolean).join(' · ')}</p>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-sand">{p.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.stack.slice(0, 5).map((t) => (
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
            <div className="relative mx-4 mt-auto mb-4 h-40 overflow-hidden rounded-2xl bg-forest-3 md:h-[22vh] md:min-h-36">
              <div className="absolute -bottom-16 left-1/2 h-32 w-[80%] -translate-x-1/2 rounded-full bg-terra/40 blur-3xl transition duration-500 group-hover:bg-terra/60" />
              <Preview p={p} />
            </div>
          </motion.article>
        ))}
      </div>
    </SlideBody>
  )
}
