/** Static stand-in for the 3D shape: shown on touch devices, reduced motion, data saver, and while three.js loads. */
export default function HeroShape() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <ellipse cx="200" cy="200" rx="185" ry="62" fill="none" stroke="#f6f0e4" strokeWidth="5" transform="rotate(-18 200 200)" />
      <polygon points="200,70 312,135 312,265 200,330 88,265 88,135" fill="#2748f0" />
      <polygon points="200,70 312,135 200,200" fill="#3a5af5" />
      <polygon points="88,135 200,70 200,200" fill="#1f3bd0" />
      <polygon points="88,265 200,330 200,200" fill="#1a32b8" />
      <polygon points="312,265 200,330 200,200" fill="#2a47e6" />
      <polygon points="200,58 324,130 324,270 200,342 76,270 76,130" fill="none" stroke="#0a0e1a" strokeWidth="1.5" />
      <path d="M200 58V342M76 130L324 270M324 130L76 270" stroke="#0a0e1a" strokeWidth="1" opacity=".5" />
      <circle cx="350" cy="250" r="13" fill="#f6f0e4" />
      <polygon points="52,150 66,130 80,150 66,170" fill="#0a0e1a" />
    </svg>
  )
}
