import { useCallback, useState } from 'react'
import { MessagesModel } from '../models/messages.model.js'
import { useResource } from './useResource.js'
import { useToast } from './useToast.jsx'

export function useMessagesController() {
  const { push } = useToast()
  const [filter, setFilter] = useState('new')
  const { data, setData, loading, error } = useResource(() => MessagesModel.list(filter === 'all' ? '' : filter), [filter])

  const setStatus = useCallback(async (msg, status) => {
    try {
      const updated = await MessagesModel.setStatus(msg.id, status)
      setData((list) => (filter === 'all' ? list.map((m) => (m.id === msg.id ? updated : m)) : list.filter((m) => m.id !== msg.id)))
    } catch (err) { push(err.message, 'error') }
  }, [filter, setData, push])

  return { messages: data ?? [], loading, error, filter, setFilter, setStatus }
}
