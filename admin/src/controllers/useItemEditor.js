import { useCallback, useMemo } from 'react'
import { useResource } from './useResource.js'
import { useForm } from './useForm.js'
import { useToast } from './useToast.jsx'

/** Create (id === 'new') or edit one item of a collection. */
export function useItemEditor(def, id) {
  const { push } = useToast()
  const isNew = id === 'new'
  const { data, setData, loading, error } = useResource(() => (isNew ? Promise.resolve(def.blank) : def.model.get(id)), [def, id])

  // keep only the fields the form edits (drops id, order, timestamps)
  const initial = useMemo(() => {
    if (!data) return null
    const out = {}
    for (const key of Object.keys(def.blank)) out[key] = data[key] ?? def.blank[key]
    return out
  }, [data, def])

  const onSave = useCallback(async (values) => {
    const saved = isNew ? await def.model.create(values) : await def.model.update(id, values)
    setData(saved)
    push(`${isNew ? 'Created' : 'Saved'}. Publish to put it live.`)
    return saved
  }, [def, id, isNew, setData, push])

  const form = useForm({ initial, schema: def.schema, onSave })
  return { isNew, loading, error, form }
}
