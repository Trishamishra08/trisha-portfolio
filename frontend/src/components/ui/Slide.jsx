import { motion } from 'framer-motion'
import { useSlide } from '../../state/deck'
import { useSite } from '../../state/SiteProvider'
import Media from './Media'

import { ease } from './styles'
const ARRIVE = 0.45 // entry animations start as the slide finishes arriving

/** Content column of a slide: clears the fixed nav, centres vertically, scrolls inside if taller. */
export function SlideBody({ className = '', children, wide = false }) {
  return (
    <div
      className={`relative mx-auto flex min-h-full w-full flex-col justify-center px-4 pt-18 pb-10 sm:px-6 sm:pt-22 sm:pb-14 md:px-12 md:pt-24 md:pb-20 ${wide ? 'max-w-[1400px]' : 'max-w-[1240px]'} ${className}`}
    >
      {children}
    </div>
  )
}

/** Fades, rises and un-blurs each time its slide becomes the active one; resets when it leaves. */
export function In({ delay = 0, y = 36, x = 0, className = '', children, ...rest }) {
  const { active } = useSlide()
  const hidden = { opacity: 0, y, x, filter: 'blur(8px)' }
  return (
    <motion.div
      className={className}
      initial={hidden}
      animate={active ? { opacity: 1, y: 0, x: 0, filter: 'blur(0px)' } : hidden}
      transition={{ duration: active ? 0.9 : 0.3, ease, delay: active ? ARRIVE + delay : 0 }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/** Stencil headline: words rise out of a mask one by one. Prefix a word with "_" for the terracotta accent. */
export function Title({ text = '', as: Tag = 'h2', className = '', delay = 0, stagger = 0.07 }) {
  const { active } = useSlide()
  return (
    <Tag className={`font-display leading-[1.02] tracking-wide uppercase ${className}`} aria-label={text.replaceAll('_', '')}>
      {text
        .split(' ')
        .filter(Boolean)
        .map((raw, i) => {
          const accent = raw.startsWith('_')
          return (
            <span key={i} aria-hidden className="mr-[0.28em] -mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-bottom">
              <motion.span
                className={`inline-block ${accent ? 'text-terra-light' : ''}`}
                initial={{ y: '105%' }}
                animate={{ y: active ? '0%' : '105%' }}
                transition={{ duration: active ? 0.85 : 0.25, ease, delay: active ? ARRIVE + delay + i * stagger : 0 }}
              >
                {accent ? raw.slice(1) : raw}
              </motion.span>
            </span>
          )
        })}
    </Tag>
  )
}

/** "02 — About" label above a title, with a line that draws in. */
export function Kicker({ num, label, delay = 0 }) {
  const { active } = useSlide()
  if (!num && !label) return null
  return (
    <div className="mb-3 flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] text-sand uppercase sm:mb-5 sm:gap-4 sm:text-xs sm:tracking-[0.3em] md:mb-6">
      {num && <span className="text-terra-light">{num}</span>}
      <motion.span
        className="h-px w-8 origin-left bg-terra sm:w-12"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: active ? 1 : 0 }}
        transition={{ duration: 0.8, ease, delay: active ? ARRIVE + delay : 0 }}
      />
      {label}
    </div>
  )
}

/** Soft terracotta light, like the glow behind the portrait in the reference. */
export function Glow({ className = '' }) {
  return <div aria-hidden className={`pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,rgba(200,105,63,0.42),transparent)] ${className}`} />
}

/** A photo from the admin panel, or a monogram placeholder until one is uploaded. */
export function Photo({ media, className = '', sizes, priority = false }) {
  const { settings } = useSite()
  return (
    <div className={`relative overflow-hidden bg-forest-3 ${className}`}>
      {media ? (
        <Media media={media} sizes={sizes} priority={priority} className="h-full w-full object-cover object-[50%_18%]" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
          <span className="font-display text-5xl text-terra-light">{settings.monogram}</span>
          <span className="px-6 text-[10px] font-semibold tracking-[0.25em] text-sand uppercase">Upload a portrait in the admin panel</span>
        </div>
      )}
    </div>
  )
}

