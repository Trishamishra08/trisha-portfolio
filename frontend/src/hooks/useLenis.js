import Lenis from 'lenis'

let instance = null
export const getLenis = () => instance

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth scrolling, skipped for visitors who ask for reduced motion. */
export function initLenis() {
  if (instance || prefersReducedMotion()) return instance
  instance = new Lenis({ lerp: 0.09, smoothWheel: true })
  const raf = (t) => {
    instance?.raf(t)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
  return instance
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (instance) instance.scrollTo(el, { offset: 0, duration: 1.4 })
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}
