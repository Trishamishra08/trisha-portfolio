import { useMemo, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Preloader from './components/effects/Preloader'
import Cursor from './components/effects/Cursor'
import Nav from './components/layout/Nav'
import Deck from './components/layout/Deck'
import { registry } from './sections/registry'
import { useSite } from './state/SiteProvider'

const anchorId = (key) => (key === 'projectIndex' ? 'project-index' : key)

export default function App() {
  const site = useSite()
  const [ready, setReady] = useState(false)

  // every enabled section becomes one full-screen slide; numbers follow display order
  const { slides, labels } = useMemo(() => {
    const enabled = site.sections.filter((s) => s.enabled && registry[s.key])
    const numbered = enabled.filter((s) => registry[s.key].numbered).map((s) => s.key)
    const slides = enabled.map((section) => {
      const C = registry[section.key].component
      const i = numbered.indexOf(section.key)
      const num = i > -1 ? String(i + 1).padStart(2, '0') : undefined
      return { id: anchorId(section.key), label: section.navLabel || section.label, node: <C section={section} num={num} site={site} /> }
    })
    return { slides, labels: Object.fromEntries(enabled.map((s) => [anchorId(s.key), s.navLabel])) }
  }, [site])

  return (
    <MotionConfig reducedMotion="user">
      <Preloader onDone={() => setReady(true)} />
      <Cursor />
      <div className="noise" aria-hidden />
      <Deck slides={slides} ready={ready}>
        <Nav ready={ready} labels={labels} />
      </Deck>
    </MotionConfig>
  )
}
