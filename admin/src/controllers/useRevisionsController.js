import { PublishModel } from '../models/publish.model.js'
import { usePublishController } from './usePublishController.js'
import { useResource } from './useResource.js'

/** Publish history: the list plus restore. */
export function useRevisionsController() {
  const { data, loading, error, reload } = useResource(() => PublishModel.revisions(), [])
  const { busy, restore } = usePublishController({ onDone: reload })
  return { revisions: data ?? [], loading, error, busy, restore }
}
