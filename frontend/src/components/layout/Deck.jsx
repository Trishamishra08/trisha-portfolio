import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { DeckContext, SlideContext } from '../../state/deck'

const ease = [0.76, 0, 0.24, 1]
const DURATION = 1.05
const WHEEL_GAP = 180 // ms of wheel silence that ends one gesture (trackpad inertia stays inside it)
const SWIPE = 60 // px

const isTyping = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]')

/** True when the slide's own content cannot scroll any further in `dir` (1 = down, -1 = up). */
function atEdge(el, dir) {
  if (!el) return true
  if (dir > 0) return el.scrollTop + el.clientHeight >= el.scrollHeight - 2
  return el.scrollTop <= 1
}

/**
 * One gesture = one screen. Every section is a full-height slide; a wheel flick, swipe or key
 * moves exactly one slide and that slide's entry animation plays. A slide taller than the screen
 * scrolls inside itself first, and only a fresh gesture at its edge moves on.
 */
export default function Deck({ slides, ready, children }) {
  const reduce = useReducedMotion()
  const ids = useMemo(() => slides.map((s) => s.id), [slides])
  const [index, setIndex] = useState(() => {
    const i = ids.indexOf(window.location.hash.slice(1))
    return i > -1 ? i : 0
  })
  const indexRef = useRef(index)
  const locked = useRef(false)
  const scrollers = useRef([])
  const gesture = useRef({ last: 0, dir: 0, sum: 0, edge: false, fired: false })
  const touch = useRef(null)

  const goTo = useCallback(
    (n) => {
      const target = Math.max(0, Math.min(ids.length - 1, n))
      if (target === indexRef.current || locked.current) return
      locked.current = true
      indexRef.current = target
      setIndex(target)
      window.history.replaceState(null, '', `#${ids[target]}`)
      window.setTimeout(() => (locked.current = false), reduce ? 250 : DURATION * 1000 + 80)
    },
    [ids, reduce],
  )
  const next = useCallback(() => goTo(indexRef.current + 1), [goTo])
  const prev = useCallback(() => goTo(indexRef.current - 1), [goTo])

  // back/forward buttons and plain #section links move the deck too
  useEffect(() => {
    const onHash = () => {
      const i = ids.indexOf(window.location.hash.slice(1))
      if (i > -1) goTo(i)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [ids, goTo])

  // the slide list can shrink when content refreshes from the API
  useEffect(() => {
    if (index > ids.length - 1) goTo(ids.length - 1)
  }, [ids.length, index, goTo])

  useEffect(() => {
    if (!ready) return
    const scroller = () => scrollers.current[indexRef.current]

    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return // pinch-zoom or sideways
      const now = performance.now()
      const g = gesture.current
      const dir = Math.sign(e.deltaY)
      if (!dir) return
      if (now - g.last > WHEEL_GAP || dir !== g.dir) {
        g.dir = dir
        g.sum = 0
        g.fired = false
        g.edge = atEdge(scroller(), dir) // decided once, at the start of the gesture
      }
      g.last = now
      if (!g.edge || g.fired) return
      g.sum += Math.abs(e.deltaY)
      if (g.sum > 24) {
        g.fired = true
        goTo(indexRef.current + dir)
      }
    }

    const onTouchStart = (e) => {
      const t = e.touches[0]
      const el = scroller()
      touch.current = { x: t.clientX, y: t.clientY, top: atEdge(el, -1), bottom: atEdge(el, 1) }
    }
    const onTouchEnd = (e) => {
      const s = touch.current
      touch.current = null
      if (!s) return
      const t = e.changedTouches[0]
      const dy = s.y - t.clientY
      const dx = s.x - t.clientX
      if (Math.abs(dy) < SWIPE || Math.abs(dy) < Math.abs(dx)) return
      if (dy > 0 && s.bottom) next()
      if (dy < 0 && s.top) prev()
    }

    const onKey = (e) => {
      if (isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return
      const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)
      const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)
      if (e.key === 'Home') return e.preventDefault(), goTo(0)
      if (e.key === 'End') return e.preventDefault(), goTo(ids.length - 1)
      if (!down && !up) return
      e.preventDefault()
      const dir = down ? 1 : -1
      const el = scroller()
      if (!atEdge(el, dir)) el.scrollBy({ top: dir * el.clientHeight * 0.8, behavior: reduce ? 'auto' : 'smooth' })
      else goTo(indexRef.current + dir)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [ready, goTo, next, prev, ids.length, reduce])

  const deck = useMemo(() => ({ index, count: ids.length, ids, goTo, next, prev }), [index, ids, goTo, next, prev])
  const t = { duration: reduce ? 0 : DURATION, ease }

  return (
    <DeckContext.Provider value={deck}>
      {children}
      <main className="fixed inset-0 overflow-hidden bg-forest-deep">
        {slides.map((s, i) => {
          const rel = i - index
          // the next slide rises over the current one, which sinks back and dims
          const target =
            rel === 0
              ? { y: '0%', scale: 1, opacity: 1, borderRadius: '0rem', visibility: 'visible' }
              : rel > 0
                ? { y: '100%', scale: 1, opacity: 1, borderRadius: '2.5rem', transitionEnd: { visibility: 'hidden' } }
                : { y: '-12%', scale: 0.9, opacity: 0, borderRadius: '2.5rem', transitionEnd: { visibility: 'hidden' } }
          return (
            <motion.section
              key={s.id}
              id={s.id}
              aria-label={s.label || undefined}
              aria-hidden={rel !== 0}
              inert={rel !== 0}
              initial={false}
              animate={target}
              transition={t}
              style={{ zIndex: i }}
              className="absolute inset-0 overflow-hidden bg-forest will-change-transform"
            >
              <SlideContext.Provider value={{ active: rel === 0 && ready }}>
                <div ref={(el) => (scrollers.current[i] = el)} className="no-scrollbar h-full overflow-x-hidden overflow-y-auto overscroll-contain">
                  {s.node}
                </div>
              </SlideContext.Provider>
            </motion.section>
          )
        })}
      </main>
    </DeckContext.Provider>
  )
}
