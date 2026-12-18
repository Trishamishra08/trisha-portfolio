import { collections } from '../models/forms.js'
import { MessagesModel } from '../models/messages.model.js'
import { PublishModel } from '../models/publish.model.js'
import { useResource } from './useResource.js'

/** Everything the dashboard shows, loaded in parallel. */
export function useDashboardController() {
  const { data, loading, error } = useResource(async () => {
    const [newMessages, revisions, projects] = await Promise.all([MessagesModel.list('new'), PublishModel.revisions(), collections.projects.model.list()])
    return { newMessages, lastPublish: revisions[0] ?? null, projects }
  }, [])
  return { ...data, loading, error }
}
