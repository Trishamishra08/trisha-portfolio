import { createContext, useContext, useEffect, useState } from 'react'
import { API_URL, fetchSite } from '../api/client'
import bundled from '../content/site.json'

/**
 * Content controller.
 * Paints instantly from the content bundled at build time (written from the API by
 * scripts/fetch-content.mjs on deploy), then quietly checks the API in case something
 * was published after this build. If the API is down, the bundled copy still renders.
 */
const initial = bundled
const SiteContext = createContext(initial)

/**
 * An API that predates project clips sends projects without a clip field at all: keep the bundled
 * clip and screens for those. A clip removed in the admin panel arrives as null and stays removed.
 */
function withBundledMedia(fresh) {
  const projects = fresh.projects?.map((p) => {
    if ('clip' in p) return p
    const b = initial.projects.find((x) => x.slug === p.slug)
    return b ? { ...p, clip: b.clip, screens: b.screens, screenStyle: b.screenStyle } : p
  })
  return { ...fresh, projects }
}

export function SiteProvider({ children }) {
  const [site, setSite] = useState(initial)

  useEffect(() => {
    if (!API_URL) return
    const ctrl = new AbortController()
    fetchSite(ctrl.signal)
      .then((fresh) => {
        if (fresh.version !== initial.version) setSite(withBundledMedia(fresh))
      })
      .catch(() => {
        /* keep bundled content */
      })
    return () => ctrl.abort()
  }, [])

  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export const useSite = () => useContext(SiteContext)
