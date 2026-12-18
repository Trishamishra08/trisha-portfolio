import { useEffect, useId } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

/**
 * Decorative "luxury product shot" layer: gold silk ribbons that draw themselves in and sway,
 * glass cubes and gold beads that burst out from the centre (a splash) and then drift,
 * and soft steam rising. Everything moves at its own depth with scroll and with the pointer.
 * Purely visual: aria-hidden, pointer-events off, and static under prefers-reduced-motion.
 */

const ease = [0.22, 1, 0.36, 1]

// left/top in %, size in rem, depth drives parallax (bigger = closer = moves more)
const PIECES = [
  { kind: 'cube', l: 8, t: 22, s: 4.2, d: 1.4, r: 18, delay: 0.05 },
  { kind: 'bead', l: 18, t: 74, s: 3.4, d: 1.1, r: -30, delay: 0.15 },
  { kind: 'spark', l: 30, t: 14, s: 0.7, d: 0.5, r: 0, delay: 0.3 },
  { kind: 'bead', l: 44, t: 86, s: 2.2, d: 0.7, r: 40, delay: 0.25 },
  { kind: 'cube', l: 58, t: 10, s: 2.8, d: 0.8, r: -12, delay: 0.1 },
  { kind: 'spark', l: 64, t: 62, s: 0.5, d: 0.4, r: 0, delay: 0.4 },
  { kind: 'bead', l: 74, t: 20, s: 2.6, d: 0.9, r: 120, delay: 0.2 },
  { kind: 'cube', l: 86, t: 70, s: 5, d: 1.6, r: 30, delay: 0 },
  { kind: 'bead', l: 92, t: 38, s: 1.8, d: 0.6, r: -70, delay: 0.35 },
  { kind: 'spark', l: 80, t: 88, s: 0.8, d: 0.6, r: 0, delay: 0.45 },
  { kind: 'spark', l: 12, t: 50, s: 0.6, d: 0.3, r: 0, delay: 0.5 },
]

function Bead({ size, gid }) {
  return (
    <svg viewBox="0 0 40 56" style={{ width: `${size}rem`, height: `${size * 1.4}rem` }} className="drop-shadow-[0_12px_14px_rgba(80,50,10,0.35)]">
      <ellipse cx="20" cy="28" rx="18" ry="26" fill={`url(#${gid}-bead)`} />
      <path d="M20 4 C 12 18, 28 36, 20 52" fill="none" stroke="#5a3a0c" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
      <ellipse cx="13" cy="17" rx="4" ry="8" fill="#fff6d8" opacity=".55" transform="rotate(-18 13 17)" />
    </svg>
  )
}

function Cube({ size, dark }) {
  return (
    <div
      style={{ width: `${size}rem`, height: `${size}rem` }}
      className={`rounded-[22%] border shadow-[inset_0_0_18px_rgba(255,255,255,0.7),0_18px_30px_-12px_rgba(90,60,15,0.35)] ${
        dark ? 'border-white/30 bg-gradient-to-br from-white/25 via-white/5 to-gold/25' : 'border-white/80 bg-gradient-to-br from-white/80 via-white/30 to-gold/30'
      }`}
    >
      <div className="m-[14%] h-[30%] w-[45%] rounded-full bg-white/70 blur-[3px]" />
    </div>
  )
}

function Spark({ size }) {
  return <div style={{ width: `${size}rem`, height: `${size}rem` }} className="rounded-full bg-[#f3d896] shadow-[0_0_14px_4px_rgba(224,184,102,0.65)]" />
}

function Piece({ p, progress, px, py, ready, still, dark, gid }) {
  const y = useTransform(progress, [0, 1], [0, -p.d * 320])
  const x = useTransform(px, (v) => v * p.d * 26)
  const yp = useTransform(py, (v) => v * p.d * 18)
  const shape = p.kind === 'bead' ? <Bead size={p.s} gid={gid} /> : p.kind === 'cube' ? <Cube size={p.s} dark={dark} /> : <Spark size={p.s} />

  if (still) {
    return (
      <div className="absolute" style={{ left: `${p.l}%`, top: `${p.t}%`, transform: `rotate(${p.r}deg)` }}>
        {shape}
      </div>
    )
  }
  return (
    <motion.div className="absolute" style={{ left: `${p.l}%`, top: `${p.t}%`, x, y }}>
      <motion.div style={{ y: yp }}>
        {/* the splash: each piece flies out from the middle of the scene */}
        <motion.div
          initial={{ opacity: 0, scale: 0.2, x: `${(50 - p.l) * 0.7}vw`, y: `${(50 - p.t) * 0.6}vh`, rotate: p.r - 90 }}
          animate={ready ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: p.r } : {}}
          transition={{ duration: 1.8, ease, delay: 0.15 + p.delay }}
        >
          <motion.div
            animate={{ y: [0, -16 * p.d, 0], rotate: [0, p.kind === 'spark' ? 0 : 14, 0], opacity: p.kind === 'spark' ? [0.4, 1, 0.4] : 1 }}
            transition={{ duration: 6 + p.d * 3, repeat: Infinity, ease: 'easeInOut', delay: p.delay * 4 }}
          >
            {shape}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

const RIBBONS = [
  { d: 'M-120 700 C 200 560, 430 820, 760 640 S 1200 380, 1560 540', w: 30, o: 0.9, delay: 0.2 },
  { d: 'M-120 730 C 220 600, 460 850, 790 680 S 1220 420, 1560 590', w: 6, o: 0.6, delay: 0.35 },
  { d: 'M620 -60 C 760 140, 1000 60, 1120 260 S 1320 520, 1540 440', w: 18, o: 0.55, delay: 0.5 },
]

function Ribbons({ progress, ready, still, gid }) {
  const y = useTransform(progress, [0, 1], [0, 180])
  const rotate = useTransform(progress, [0, 1], [0, -4])
  return (
    <motion.svg style={still ? undefined : { y, rotate }} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`${gid}-silk`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor="#7d5414" />
          <stop offset=".25" stopColor="#d7a94b" />
          <stop offset=".45" stopColor="#f8e7b4" />
          <stop offset=".6" stopColor="#c4923a" />
          <stop offset=".8" stopColor="#f1d38c" />
          <stop offset="1" stopColor="#8a5d17" />
        </linearGradient>
      </defs>
      <motion.g
        animate={still ? undefined : { y: [0, -14, 0], skewY: [0, 1.2, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      >
        {RIBBONS.map((r, i) => (
          <motion.path
            key={i}
            d={r.d}
            fill="none"
            stroke={`url(#${gid}-silk)`}
            strokeWidth={r.w}
            strokeLinecap="round"
            opacity={r.o}
            initial={still ? false : { pathLength: 0 }}
            animate={ready ? { pathLength: 1 } : {}}
            transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: r.delay }}
          />
        ))}
      </motion.g>
    </motion.svg>
  )
}

function Steam({ at, dark }) {
  return (
    <div className="absolute" style={{ left: at[0], top: at[1] }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={`absolute h-40 w-16 rounded-full blur-2xl ${dark ? 'bg-white/20' : 'bg-gradient-to-t from-gold/35 to-white/0'}`}
          style={{ left: `${(i - 1) * 2.2}rem` }}
          animate={{ y: [40, -160], opacity: [0, 0.8, 0], scaleX: [0.7, 1.3, 0.9], x: [0, i % 2 ? 18 : -18, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeOut', delay: i * 1.8 }}
        />
      ))}
    </div>
  )
}

/** progress: a scroll MotionValue (0→1) of the section this sits in. */
export default function GoldScene({ progress, ready = true, dark = false, steamAt = ['70%', '38%'], pieces = PIECES.length }) {
  const still = useReducedMotion()
  const gid = useId().replaceAll(':', '')
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const px = useSpring(rawX, { stiffness: 40, damping: 18 })
  const py = useSpring(rawY, { stiffness: 40, damping: 18 })

  useEffect(() => {
    if (still) return
    const on = (e) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1)
      rawY.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [still, rawX, rawY])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg width="0" height="0" className="absolute">
        <defs>
          <radialGradient id={`${gid}-bead`} cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#f6dc98" />
            <stop offset=".45" stopColor="#c9973f" />
            <stop offset="1" stopColor="#6e4a12" />
          </radialGradient>
        </defs>
      </svg>
      <Ribbons progress={progress} ready={ready} still={still} gid={gid} />
      {!still && <Steam at={steamAt} dark={dark} />}
      {PIECES.slice(0, pieces).map((p, i) => (
        <Piece key={i} p={p} progress={progress} px={px} py={py} ready={ready} still={still} dark={dark} gid={gid} />
      ))}
    </div>
  )
}
