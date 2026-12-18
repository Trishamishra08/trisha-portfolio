import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { initLenis } from './hooks/useLenis'
import Preloader from './components/effects/Preloader'
import Cursor from './components/effects/Cursor'
import Ambient from './components/effects/Ambient'
import Nav from './components/layout/Nav'
import { registry } from './sections/registry'
import { useSite } from './state/SiteProvider'

export default function App() {
  const site = useSite()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    initLenis()
  }, [])

  // numbers follow display order, so hiding or moving a section renumbers the rest
  const numbered = site.sections.filter((s) => s.enabled && registry[s.key]?.numbered).map((s) => s.key)
  return (
    <MotionConfig reducedMotion="user">
      <Preloader onDone={() => setReady(true)} />
      <Cursor />
      <Ambient />
      <div className="noise" aria-hidden />
      <Nav ready={ready} />
      <main>
        {site.sections.map((section) => {
          const entry = registry[section.key]
          if (!entry || !section.enabled) return null
          const C = entry.component
          const i = numbered.indexOf(section.key)
          const num = i > -1 ? String(i + 1).padStart(2, '0') : undefined
          return <C key={section.key} section={section} num={num} site={site} ready={ready} />
        })}
      </main>
    </MotionConfig>
  )
}
