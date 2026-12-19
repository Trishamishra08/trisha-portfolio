import { useEffect, useRef, useState } from 'react'

const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

const CELL = 4 // screen pixels per water cell
const DAMPING = 0.965 // how quickly ripples die out
const CLICKABLE = 'a,button,input,textarea,[data-cursor]'

/**
 * Water cursor: the page behaves like a still pond. Moving the mouse drags a wake of ripples behind
 * it and a click drops a stone; the waves spread, bounce and fade. It is a small wave simulation
 * drawn as light and shade on a transparent canvas over the page, and it sleeps once the water is
 * calm. A cream dot and a thin ring mark the pointer itself.
 */
export default function Cursor() {
  const [enabled] = useState(finePointer)
  const canvas = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const html = document.documentElement
    html.classList.add('has-cursor')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const cv = canvas.current
    const ctx = cv.getContext('2d')
    let w = 0
    let h = 0
    let cur, prev, img, px
    const size = () => {
      w = Math.ceil(window.innerWidth / CELL) + 2
      h = Math.ceil(window.innerHeight / CELL) + 2
      cv.width = w
      cv.height = h
      cur = new Float32Array(w * h)
      prev = new Float32Array(w * h)
      img = ctx.createImageData(w, h)
      px = new Uint32Array(img.data.buffer)
    }
    size()

    let raf = 0
    let last = null
    const wake = () => {
      if (!raf && !calm) raf = requestAnimationFrame(step)
    }

    // push the surface down in a soft circle
    const drop = (x, y, radius, force) => {
      const cx = x / CELL + 1
      const cy = y / CELL + 1
      const r = Math.ceil(radius)
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j)
          if (d > radius) continue
          const gx = Math.round(cx + i)
          const gy = Math.round(cy + j)
          if (gx < 1 || gy < 1 || gx >= w - 1 || gy >= h - 1) continue
          cur[gy * w + gx] += force * (0.5 + 0.5 * Math.cos((d / radius) * Math.PI))
        }
      }
    }

    const step = () => {
      let energy = 0
      // classic two-buffer wave equation
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          const v = ((cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) * 0.5 - prev[i]) * DAMPING
          prev[i] = v
          if (v > energy) energy = v
          else if (-v > energy) energy = -v
        }
      }
      const t = cur
      cur = prev
      prev = t

      // light from the top-left: slopes facing it glint cream, the others fall into shadow
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          const s = (cur[i - 1] - cur[i + 1] + cur[i - w] - cur[i + w]) * 0.02
          if (s > 0.02) {
            const a = Math.min(s, 1) * 170
            px[i] = (a << 24) | (208 << 16) | (229 << 8) | 239 // cream (ABGR)
          } else if (s < -0.02) {
            const a = Math.min(-s, 1) * 180
            px[i] = (a << 24) | (8 << 16) | (14 << 8) | 6 // deep shadow
          } else px[i] = 0
        }
      }
      ctx.putImageData(img, 0, 0)

      raf = energy > 0.6 ? requestAnimationFrame(step) : 0
      if (!raf) ctx.clearRect(0, 0, w, h)
    }

    const move = (e) => {
      const { clientX: x, clientY: y } = e
      const pos = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      dot.current.style.transform = pos
      ring.current.style.transform = pos
      ring.current.dataset.big = e.target?.closest?.(CLICKABLE) ? '1' : '0'

      // a continuous wake: drops along the path since the last event, stronger when faster
      if (last) {
        const dist = Math.hypot(x - last.x, y - last.y)
        const n = Math.max(1, Math.ceil(dist / (CELL * 2)))
        const force = Math.min(6 + dist * 0.6, 40)
        for (let k = 1; k <= n; k++) drop(last.x + ((x - last.x) * k) / n, last.y + ((y - last.y) * k) / n, 3, force / n + 4)
      }
      last = { x, y }
      wake()
    }
    const down = (e) => {
      drop(e.clientX, e.clientY, 7, 160)
      wake()
    }
    const leave = () => {
      last = null
      dot.current.style.transform = ring.current.style.transform = 'translate(-200px, -200px)'
    }
    const resize = () => {
      size()
      last = null
    }

    window.addEventListener('mousemove', move)
    window.addEventListener('mousedown', down)
    window.addEventListener('resize', resize)
    document.addEventListener('mouseleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('resize', resize)
      document.removeEventListener('mouseleave', leave)
      html.classList.remove('has-cursor')
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed -top-1 -left-1 z-[94] h-[calc(100%+8px)] w-[calc(100%+8px)]" />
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
  )
}
