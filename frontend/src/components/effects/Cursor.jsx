import { useEffect, useRef, useState } from 'react'
import { createFluid } from './fluid'

const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const CLICKABLE = 'a,button,input,textarea,[data-cursor]'
const FORCE = 5200 // how hard the mouse or touch stirs the smoke
const IDLE_MS = 6000 // stop simulating this long after the last movement

// smoke colours that sit well on the dark green: terracotta, amber gold, sage, dusty rose and
// cream. The trail drifts smoothly from one to the next, kept dim so the glow (screen blend)
// never hides the text.
const PALETTE = [
  [0.78, 0.41, 0.25], // terracotta
  [0.9, 0.68, 0.32], // amber gold
  [0.45, 0.7, 0.56], // sage
  [0.86, 0.47, 0.5], // dusty rose
  [0.94, 0.9, 0.82], // cream
]
/** Colour at position h (0..1) around the palette, blended between neighbours. */
const tint = (h, strength) => {
  const f = (((h % 1) + 1) % 1) * PALETTE.length
  const a = PALETTE[Math.floor(f)]
  const b = PALETTE[(Math.floor(f) + 1) % PALETTE.length]
  const t = f - Math.floor(f)
  return a.map((c, i) => (c + (b[i] - c) * t) * strength)
}

/**
 * Smoke cursor & touch fluid: desktop mouse and mobile touch stir a WebGL2 fluid simulation,
 * leaving curling terracotta/amber/sage/cream smoke that swirls, spreads and fades. Desktop fine
 * pointers also get the custom dot and ring; touch devices get the fluid trail only.
 */
export default function Cursor() {
  const [pointer] = useState(finePointer)
  const [fluidOn] = useState(() => !reducedMotion())
  const canvas = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (!pointer && !fluidOn) return
    const html = document.documentElement
    if (pointer) html.classList.add('has-cursor')

    let fluid = null
    if (fluidOn && canvas.current) {
      try {
        fluid = createFluid(canvas.current)
      } catch {
        fluid = null
      }
    }

    let raf = 0
    let then = 0
    let lastInput = 0
    let last = null
    let hue = 0

    const frame = (now) => {
      const dt = Math.min((now - then) / 1000, 1 / 30)
      then = now
      fluid.step(dt)
      if (now - lastInput > IDLE_MS) {
        fluid.clear()
        raf = 0
        return
      }
      raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      lastInput = performance.now()
      if (fluid && !raf) {
        then = lastInput
        raf = requestAnimationFrame(frame)
      }
    }

    const pushTrail = (clientX, clientY) => {
      if (!fluid) return
      const x = clientX / window.innerWidth
      const y = 1 - clientY / window.innerHeight
      if (last) {
        const a = fluid.aspect()
        let dx = x - last.x
        let dy = y - last.y
        if (a < 1) dx *= a
        if (a > 1) dy /= a
        const speed = Math.min(Math.hypot(dx, dy) * 40, 1)
        hue = (hue + 0.006 + speed * 0.02) % 1
        if (speed > 0.002) fluid.splat(x, y, dx * FORCE, dy * FORCE, tint(hue, 0.04 + speed * 0.13))
      }
      last = { x, y }
      wake()
    }

    const puff = (clientX, clientY) => {
      if (!fluid) return
      const x = clientX / window.innerWidth
      const y = 1 - clientY / window.innerHeight
      hue = (hue + 0.08) % 1
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2
        fluid.splat(x, y, Math.cos(angle) * 260, Math.sin(angle) * 260, tint(hue + i / 6, 0.12))
      }
      wake()
    }

    const move = (e) => {
      if (pointer && dot.current && ring.current) {
        const pos = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
        dot.current.style.transform = pos
        ring.current.style.transform = pos
        ring.current.dataset.big = e.target?.closest?.(CLICKABLE) ? '1' : '0'
      }
      pushTrail(e.clientX, e.clientY)
    }
    const down = (e) => puff(e.clientX, e.clientY)
    const leave = () => {
      last = null
      if (dot.current && ring.current) dot.current.style.transform = ring.current.style.transform = 'translate(-200px, -200px)'
    }

    const touchStart = (e) => {
      const t = e.touches[0]
      if (!t) return
      last = { x: t.clientX / window.innerWidth, y: 1 - t.clientY / window.innerHeight }
      puff(t.clientX, t.clientY)
    }
    const touchMove = (e) => {
      const t = e.touches[0]
      if (!t) return
      pushTrail(t.clientX, t.clientY)
    }
    const touchEnd = () => {
      last = null
    }
    const resize = () => fluid?.resize()

    if (pointer) {
      window.addEventListener('mousemove', move)
      window.addEventListener('mousedown', down)
      document.addEventListener('mouseleave', leave)
    }
    window.addEventListener('touchstart', touchStart, { passive: true })
    window.addEventListener('touchmove', touchMove, { passive: true })
    window.addEventListener('touchend', touchEnd, { passive: true })
    window.addEventListener('touchcancel', touchEnd, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      if (pointer) {
        window.removeEventListener('mousemove', move)
        window.removeEventListener('mousedown', down)
        document.removeEventListener('mouseleave', leave)
        html.classList.remove('has-cursor')
      }
      window.removeEventListener('touchstart', touchStart)
      window.removeEventListener('touchmove', touchMove)
      window.removeEventListener('touchend', touchEnd)
      window.removeEventListener('touchcancel', touchEnd)
      window.removeEventListener('resize', resize)
    }
  }, [pointer, fluidOn])

  if (!pointer && !fluidOn) return null
  return (
    <>
      {fluidOn && <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[94] h-full w-full mix-blend-screen" />}
      {pointer && (
        <>
          <div
            ref={ring}
            aria-hidden
            data-big="0"
            className="pointer-events-none fixed top-0 left-0 z-[95] h-7 w-7 rounded-full border border-cream/50 transition-[width,height,border-color] duration-300 data-[big=1]:h-14 data-[big=1]:w-14 data-[big=1]:border-terra-light"
            style={{ transform: 'translate(-200px, -200px)' }}
          />
          <div
            ref={dot}
            aria-hidden
            className="pointer-events-none fixed top-0 left-0 z-[96] h-1.5 w-1.5 rounded-full bg-cream"
            style={{ transform: 'translate(-200px, -200px)' }}
          />
        </>
      )}
    </>
  )
}
