import { useCallback, useMemo } from 'react'
import { SectionsModel } from '../models/sections.model.js'
import { useResource } from './useResource.js'
import { useToast } from './useToast.jsx'

/** Section list: show/hide and reorder. */
export function useSectionsController() {
  const { push } = useToast()
  const { data, setData, loading, error, reload } = useResource(() => SectionsModel.list(), [])
  const sections = useMemo(() => data ?? [], [data])

  const toggle = useCallback(async (key, enabled) => {
    try {
      const updated = await SectionsModel.update(key, { enabled })
      setData((list) => list.map((s) => (s.key === key ? updated : s)))
      push(`${enabled ? 'Shown' : 'Hidden'}. Publish to update the site.`)
    } catch (err) { push(err.message, 'error') }
  }, [setData, push])

  const move = useCallback(async (index, delta) => {
    const keys = sections.map((s) => s.key)
    const to = index + delta
    if (to < 0 || to >= keys.length) return
    ;[keys[index], keys[to]] = [keys[to], keys[index]]
    try {
      setData(await SectionsModel.reorder(keys))
    } catch (err) { push(err.message, 'error'); reload() }
  }, [sections, setData, push, reload])

  return { sections, loading, error, toggle, move }
}
