import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { DeckContext, SlideContext } from '../../state/deck'

const ease = [0.76, 0, 0.24, 1]
const DURATION = 1.05
const WHEEL_GAP = 200 // ms of wheel silence that ends one gesture (trackpad inertia stays inside it)
const FLICK = 20 // px: a slide that fits moves on with one small flick
const PUSH = 160 // px of extra push needed after scrolling through a tall slide in the same gesture
const SWIPE = 60 // px

const pxDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY)
const isTyping = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]')
const maxScroll = (el) => Math.max(0, el.scrollHeight - el.clientHeight)

/**
 * One gesture = one screen. Every section is a full-height slide. The deck owns all wheel input:
 * a slide that fits moves on with a single flick; a taller slide first scrolls smoothly inside
 * itself, then moves on with a little extra push (or the next flick) once its end is reached.
 * A slide can also claim the scroll for its own animation first (see useSlideScrub).
 */
export default function Deck({ slides, ready, children }) {
  const reduce = useReducedMotion()
  const ids = useMemo(() => slides.map((s) => s.id), [slides])
  const [index, setIndex] = useState(() => {
    const i = ids.indexOf(window.location.hash.slice(1))
    return i > -1 ? i : 0
  })
  const indexRef = useRef(index)
  const readyRef = useRef(ready)
  useEffect(() => {
    readyRef.current = ready
  }, [ready])
  const locked = useRef(false)
  const scrollers = useRef([])
  const scrubs = useRef([])
  const gesture = useRef({ last: 0, dir: 0, over: 0, inner: false, fired: false })
  const touch = useRef(null)
  const smooth = useRef({ el: null, target: 0, raf: 0 })

  // inner scrolling with a little easing, so a wheel notch glides instead of jumping
  const position = (el) => (smooth.current.el === el ? smooth.current.target : el.scrollTop)
  const canScroll = (el, dir) => !!el && (dir > 0 ? position(el) < maxScroll(el) - 1 : position(el) > 1)
  const scrollInner = useCallback(
    (el, dy) => {
      const s = smooth.current
      if (s.el !== el || !s.raf) s.target = el.scrollTop // resync after native (touch) scrolling
      s.el = el
      s.target = Math.max(0, Math.min(maxScroll(el), s.target + dy))
      if (reduce) {
        el.scrollTop = s.target
        return
      }
      if (s.raf) return
      const step = () => {
        const d = s.target - s.el.scrollTop
        if (Math.abs(d) < 0.5) {
          s.el.scrollTop = s.target
          s.raf = 0
          return
        }
        s.el.scrollTop += d * 0.22
        s.raf = requestAnimationFrame(step)
      }
      s.raf = requestAnimationFrame(step)
    },
    [reduce],
  )

  const goTo = useCallback(
    (n) => {
      const target = Math.max(0, Math.min(ids.length - 1, n))
      const from = indexRef.current
      if (target === from || locked.current) return
      locked.current = true
      // arrive at the top of a slide going down, at its bottom going back up
      const el = scrollers.current[target]
      if (el) el.scrollTop = target > from ? 0 : el.scrollHeight
      cancelAnimationFrame(smooth.current.raf)
      smooth.current = { el: null, target: 0, raf: 0 }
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
    const scroller = () => scrollers.current[indexRef.current]
    const scrub = (dy) => scrubs.current[indexRef.current]?.(dy) === true

    const onWheel = (e) => {
      if (e.ctrlKey) return // pinch-zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return // sideways: card rows scroll natively
      const field = e.target.closest?.('textarea')
      if (field && field.scrollHeight > field.clientHeight) return // let a long message scroll
      e.preventDefault()
      if (!readyRef.current) return

      const dy = pxDelta(e)
      const dir = Math.sign(dy)
      if (!dir) return
      const now = performance.now()
      const g = gesture.current
      if (now - g.last > WHEEL_GAP || dir !== g.dir) Object.assign(g, { dir, over: 0, inner: false, fired: false })
      g.last = now
      // one gesture = one move: wheel input during a move (and its inertia) belongs to that gesture,
      // so moving again needs a fresh one
      if (locked.current) g.fired = true
      if (g.fired) return

      if (scrub(dy)) {
        g.inner = true
        g.over = 0
        return
      }
      const el = scroller()
      if (canScroll(el, dir)) {
        scrollInner(el, dy)
        g.inner = true
        g.over = 0
        return
      }
      g.over += Math.abs(dy)
      if (g.over >= (g.inner ? PUSH : FLICK)) {
        g.fired = true
        goTo(indexRef.current + dir)
      }
    }

    const onTouchStart = (e) => {
      const t = e.touches[0]
      const el = scroller()
      touch.current = { x: t.clientX, y: t.clientY, lastY: t.clientY, top: !canScroll(el, -1), bottom: !canScroll(el, 1), scrubbed: false }
    }
    const onTouchMove = (e) => {
      const s = touch.current
      if (!s || !readyRef.current || locked.current) return
      const y = e.touches[0].clientY
      if (scrub((s.lastY - y) * 2.2)) s.scrubbed = true
      s.lastY = y
    }
    const onTouchEnd = (e) => {
      const s = touch.current
      touch.current = null
      if (!s || s.scrubbed || !readyRef.current) return
      const t = e.changedTouches[0]
      const dy = s.y - t.clientY
      const dx = s.x - t.clientX
      if (Math.abs(dy) < SWIPE || Math.abs(dy) < Math.abs(dx)) return
      if (dy > 0 && s.bottom) next()
      if (dy < 0 && s.top) prev()
    }

    const onKey = (e) => {
      if (!readyRef.current || isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return
      const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)
      const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        goTo(e.key === 'Home' ? 0 : ids.length - 1)
        return
      }
      if (!down && !up) return
      e.preventDefault()
      if (locked.current) return
      const dir = down ? 1 : -1
      const el = scroller()
      if (scrub(dir * 340)) return
      if (canScroll(el, dir)) scrollInner(el, dir * el.clientHeight * 0.8)
      else goTo(indexRef.current + dir)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
    // canScroll reads refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goTo, next, prev, ids.length, scrollInner])

  // one stable register function per slide, for useSlideScrub
  const registers = useMemo(
    () =>
      ids.map((_, i) => (fn) => {
        scrubs.current[i] = fn
        return () => {
          if (scrubs.current[i] === fn) scrubs.current[i] = null
        }
      }),
    [ids],
  )

  const deck = useMemo(() => ({ index, count: ids.length, ids, goTo, next, prev }), [index, ids, goTo, next, prev])
  const t = { duration: reduce ? 0 : DURATION, ease }

  return (
    <DeckContext.Provider value={deck}>
      {children}
      {/* a native #anchor jump would scroll this frame and push the slide off screen: keep it pinned */}
      <main onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0 }} className="fixed inset-0 overflow-hidden bg-forest-deep">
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
              <SlideContext.Provider value={{ active: rel === 0 && ready, register: registers[i] }}>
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
