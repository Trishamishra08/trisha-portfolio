import { useCallback, useMemo } from 'react'
import { useResource } from './useResource.js'
import { useToast } from './useToast.jsx'

/** List screen for any collection: publish toggle, reorder, delete. */
export function useCollectionController(def) {
  const { push } = useToast()
  const { data, setData, loading, error, reload } = useResource(() => def.model.list(), [def])
  const items = useMemo(() => data ?? [], [data])

  const togglePublished = useCallback(async (item) => {
    try {
      const updated = await def.model.update(item.id, { published: !item.published })
      setData((list) => list.map((x) => (x.id === item.id ? updated : x)))
    } catch (err) { push(err.message, 'error') }
  }, [def, setData, push])

  const move = useCallback(async (index, delta) => {
    const ids = items.map((x) => x.id)
    const to = index + delta
    if (to < 0 || to >= ids.length) return
    ;[ids[index], ids[to]] = [ids[to], ids[index]]
    try {
      setData(await def.model.reorder(ids))
    } catch (err) { push(err.message, 'error'); reload() }
  }, [def, items, setData, push, reload])

  const remove = useCallback(async (item) => {
    try {
      await def.model.remove(item.id)
      setData((list) => list.filter((x) => x.id !== item.id))
      push(`Deleted "${def.title(item)}".`)
    } catch (err) { push(err.message, 'error') }
  }, [def, setData, push])

  return { items, loading, error, togglePublished, move, remove }
}
