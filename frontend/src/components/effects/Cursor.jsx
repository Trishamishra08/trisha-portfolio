import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/** Soft terracotta orb that trails the pointer and swells over anything clickable. */
export default function Cursor() {
  const [enabled] = useState(finePointer)
  const [big, setBig] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 320, damping: 32, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 320, damping: 32, mass: 0.5 })

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setBig(!!e.target?.closest('a,button,input,textarea,[data-cursor]'))
    }
    window.addEventListener('mousemove', move)
    return () => {
      window.removeEventListener('mousemove', move)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [enabled, x, y])

  if (!enabled) return null
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[95] rounded-full bg-terra-light/70 shadow-[0_0_24px_6px_rgba(221,154,102,0.45)] mix-blend-screen"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: big ? 56 : 22, height: big ? 56 : 22, opacity: big ? 0.45 : 0.85 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[96] h-1.5 w-1.5 rounded-full bg-cream"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      />
    </>
  )
}
