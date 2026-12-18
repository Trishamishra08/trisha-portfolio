import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/** Loads data from a model function and tracks loading / error state. */
export function useResource(loader, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const loaderRef = useRef(loader)
  useLayoutEffect(() => { loaderRef.current = loader })

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await loaderRef.current()
      setData(result)
      return result
    } catch (err) {
      setError(err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // fetching on mount / when deps change is exactly what this effect is for
  // eslint-disable-next-line react-hooks/exhaustive-deps, react/set-state-in-effect
  useEffect(() => { reload() }, deps)

  return { data, setData, loading, error, reload }
}
