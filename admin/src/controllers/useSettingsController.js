import { useCallback } from 'react'
import { SettingsModel } from '../models/settings.model.js'
import { useForm } from './useForm.js'
import { useResource } from './useResource.js'
import { useToast } from './useToast.jsx'

export function useSettingsController() {
  const { push } = useToast()
  const { data, setData, loading, error } = useResource(() => SettingsModel.get(), [])

  const onSave = useCallback(async (values) => {
    const saved = await SettingsModel.save(values)
    setData(saved)
    push('Settings saved. Publish to put them live.')
    return saved
  }, [setData, push])

  const form = useForm({ initial: data, schema: SettingsModel.schema, onSave })
  return { loading, error, form }
}
