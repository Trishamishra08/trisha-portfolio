import { useCallback, useState } from 'react'
import { PublishModel } from '../models/publish.model.js'
import { useToast } from './useToast.jsx'

/** Publishing the site and rolling it back. */
export function usePublishController({ onDone } = {}) {
  const { push } = useToast()
  const [busy, setBusy] = useState(false)

  const publish = useCallback(async (note) => {
    setBusy(true)
    try {
      const rev = await PublishModel.publish(note)
      push('Published. The live site updates within a minute or two.')
      onDone?.(rev)
      return rev
    } catch (err) {
      push(err.message, 'error')
      return null
    } finally { setBusy(false) }
  }, [push, onDone])

  const restore = useCallback(async (id) => {
    setBusy(true)
    try {
      const rev = await PublishModel.restore(id)
      push('Restored that version to the live site.')
      onDone?.(rev)
      return rev
    } catch (err) {
      push(err.message, 'error')
      return null
    } finally { setBusy(false) }
  }, [push, onDone])

  return { busy, publish, restore }
}
