import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getLenis } from '../../hooks/useLenis'
import { useSite } from '../../state/SiteProvider'

const YEAR = new Date().getFullYear()
const SEEN_KEY = 'preloader-seen'

/** First visit: a short count-up that also waits for web fonts. Repeat visits in the same tab session skip it. */
function shouldSkip() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export default function Preloader({ onDone }) {
  const { settings } = useSite()
  const [skip] = useState(shouldSkip)
  const [count, setCount] = useState(0)
  const [show, setShow] = useState(!skip)

  useEffect(() => {
    if (skip) {
      onDone()
      return
    }
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode */
    }
    getLenis()?.stop()
    const start = performance.now()
    const dur = 1200
    let raf = 0
    let timer = 0
    const fonts = document.fonts?.ready ?? Promise.resolve()
    const tick = (t) => {
      const p = Math.min((t - start) / dur, 1)
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else
        fonts.then(() => {
          timer = window.setTimeout(() => setShow(false), 150)
        })
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence
      onExitComplete={() => {
        getLenis()?.start()
        onDone()
      }}
    >
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-cream md:p-10"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex justify-between text-xs tracking-[0.3em] uppercase">
            <span>Portfolio</span>
            <span>{YEAR}</span>
          </div>
          <div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.7 }}
              className="font-display text-2xl text-brand-light md:text-3xl"
            >
              {settings.preloaderText}
            </motion.p>
            <div className="mt-6 h-px w-full overflow-hidden bg-cream/20">
              <div className="bg-gold-sheen h-full transition-[width] duration-100" style={{ width: `${count}%` }} />
            </div>
          </div>
          <div className="text-gold text-right font-display text-[22vw] leading-none font-black tabular-nums md:text-[14vw]">{String(count).padStart(3, '0')}</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
