import { useEffect, useRef, useState } from 'react'

const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

const TRAIL = 12 // drops in the liquid tail
const CLICKABLE = 'a,button,input,textarea,[data-cursor]'

/**
 * Liquid cursor: a terracotta drop with a tail of smaller drops, melted together by an SVG
 * "goo" filter. The head stretches in the direction of travel and swells over anything clickable;
 * a cream dot marks the exact pointer. Drawn straight to the DOM each frame, and the loop sleeps
 * once everything has settled.
 */
export default function Cursor() {
  const [enabled] = useState(finePointer)
  const svg = useRef(null)
  const dot = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const html = document.documentElement
    html.classList.add('has-cursor')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const head = svg.current.querySelector('[data-head]')
    const drops = [...svg.current.querySelectorAll('[data-drop]')]
    const mouse = { x: -200, y: -200 }
    const pts = Array.from({ length: TRAIL + 1 }, () => ({ x: -200, y: -200 }))
    let radius = 12
    let target = 12
    let raf = 0

    const frame = () => {
      const lead = pts[0]
      const px = lead.x
      const py = lead.y
      lead.x += (mouse.x - lead.x) * (reduce ? 1 : 0.3)
      lead.y += (mouse.y - lead.y) * (reduce ? 1 : 0.3)
      for (let i = 1; i < pts.length; i++) {
        pts[i].x += (pts[i - 1].x - pts[i].x) * 0.5
        pts[i].y += (pts[i - 1].y - pts[i].y) * 0.5
      }
      radius += (target - radius) * 0.18

      // stretch along the direction of travel, squeeze across it
      const vx = lead.x - px
      const vy = lead.y - py
      const speed = Math.min(Math.hypot(vx, vy) / 30, 0.7)
      const angle = (Math.atan2(vy, vx) * 180) / Math.PI
      head.setAttribute('transform', `translate(${lead.x} ${lead.y}) rotate(${angle}) scale(${1 + speed} ${1 - speed * 0.45})`)
      head.setAttribute('r', radius.toFixed(2))
      drops.forEach((d, i) => {
        const p = pts[i + 1]
        d.setAttribute('cx', p.x.toFixed(1))
        d.setAttribute('cy', p.y.toFixed(1))
      })

      const tail = pts[pts.length - 1]
      const settled = Math.abs(mouse.x - tail.x) < 0.2 && Math.abs(mouse.y - tail.y) < 0.2 && Math.abs(target - radius) < 0.05
      raf = settled ? 0 : requestAnimationFrame(frame)
    }

    const move = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      dot.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
      target = e.target?.closest?.(CLICKABLE) ? 30 : 12
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const leave = () => {
      mouse.x = mouse.y = -200
      dot.current.style.transform = 'translate(-200px, -200px)'
      if (!raf) raf = requestAnimationFrame(frame)
    }

    window.addEventListener('mousemove', move)
    document.addEventListener('mouseleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', leave)
      html.classList.remove('has-cursor')
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <svg ref={svg} aria-hidden className="pointer-events-none fixed inset-0 z-[95] h-full w-full opacity-80 mix-blend-screen">
        <defs>
          <filter id="cursor-goo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
        <g filter="url(#cursor-goo)" fill="#dd9a66">
          {Array.from({ length: TRAIL }, (_, i) => (
            <circle key={i} data-drop cx={-200} cy={-200} r={11 * (1 - i / TRAIL) + 3.5} />
          ))}
          <circle data-head cx={0} cy={0} r={12} transform="translate(-200 -200)" />
        </g>
      </svg>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[96] h-1.5 w-1.5 rounded-full bg-cream"
        style={{ transform: 'translate(-200px, -200px)' }}
      />
    </>
  )
}
