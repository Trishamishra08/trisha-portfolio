import { createContext, useCallback, useContext, useMemo } from 'react'
import { MediaModel } from '../models/media.model.js'
import { useResource } from './useResource.js'

const MediaContext = createContext(null)

/** The media library, loaded once and shared by the Media page and every image picker. */
export function MediaProvider({ children }) {
  const { data, setData, loading, error, reload } = useResource(() => MediaModel.list(), [])
  const items = useMemo(() => data ?? [], [data])
  const byId = useMemo(() => new Map(items.map((m) => [m.id, m])), [items])

  const upload = useCallback(async (file, alt) => {
    const m = await MediaModel.upload(file, alt)
    setData((list) => [m, ...(list ?? [])])
    return m
  }, [setData])

  const updateAlt = useCallback(async (id, alt) => {
    const m = await MediaModel.updateAlt(id, alt)
    setData((list) => list.map((x) => (x.id === id ? m : x)))
    return m
  }, [setData])

  const remove = useCallback(async (id) => {
    await MediaModel.remove(id)
    setData((list) => list.filter((x) => x.id !== id))
  }, [setData])

  const value = useMemo(() => ({ items, byId, loading, error, reload, upload, updateAlt, remove }), [items, byId, loading, error, reload, upload, updateAlt, remove])
  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export const useMedia = () => useContext(MediaContext)
