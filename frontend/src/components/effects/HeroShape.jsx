/** Static stand-in for the 3D shape: shown on touch devices, reduced motion, data saver, and while three.js loads. */
export default function HeroShape() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hs-ring" x1="0" x2="1">
          <stop offset="0" stopColor="#8a5d17" />
          <stop offset=".5" stopColor="#f6e0a4" />
          <stop offset="1" stopColor="#b07f2c" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="185" ry="62" fill="none" stroke="url(#hs-ring)" strokeWidth="6" transform="rotate(-18 200 200)" />
      <polygon points="200,70 312,135 312,265 200,330 88,265 88,135" fill="#c9973f" />
      <polygon points="200,70 312,135 200,200" fill="#f1d38c" />
      <polygon points="88,135 200,70 200,200" fill="#dcb05a" />
      <polygon points="88,265 200,330 200,200" fill="#8a5d17" />
      <polygon points="312,265 200,330 200,200" fill="#a87528" />
      <polygon points="200,58 324,130 324,270 200,342 76,270 76,130" fill="none" stroke="#14110b" strokeWidth="1.5" />
      <path d="M200 58V342M76 130L324 270M324 130L76 270" stroke="#14110b" strokeWidth="1" opacity=".35" />
      <circle cx="350" cy="250" r="13" fill="#f5ecd9" stroke="#c9973f" strokeWidth="2" />
      <polygon points="52,150 66,130 80,150 66,170" fill="#14110b" />
    </svg>
  )
}
