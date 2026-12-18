import { useMessagesController } from '../../controllers/useMessagesController.js'
import { Badge, EmptyState, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'
import { formatDate } from '../format.js'

const FILTERS = [
  { value: 'new', label: 'New' },
  { value: 'read', label: 'Read' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
]
const small = 'min-h-10 rounded-full border border-ink/15 px-4 text-sm font-semibold hover:border-brand'

export default function MessagesPage() {
  const { messages, loading, error, filter, setFilter, setStatus } = useMessagesController()
  return (
    <>
      <PageHeader title="Messages" description="Everything sent through the contact form." />
      <div role="tablist" aria-label="Filter messages" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`min-h-11 rounded-full px-5 text-sm font-semibold transition ${filter === f.value ? 'bg-ink text-cream' : 'border border-ink/15 bg-white hover:border-brand'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {loading && <Spinner />}
      <ErrorNote error={error} />
      {!loading && !error && messages.length === 0 && <EmptyState title="Nothing here">No {filter === 'all' ? '' : filter} messages.</EmptyState>}
      <ul className="grid gap-4">
        {messages.map((m) => (
          <li key={m.id} className="rounded-3xl border border-ink/10 bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-lg font-bold">
                {m.name}{' '}
                <a href={`mailto:${m.email}`} className="ml-1 text-sm font-medium text-brand">{m.email}</a>
              </p>
              <p className="flex items-center gap-2 text-sm text-mute">
                {formatDate(m.createdAt)} {filter === 'all' && <Badge tone={m.status === 'new' ? 'brand' : 'neutral'}>{m.status}</Badge>}
              </p>
            </div>
            <p className="mt-3 whitespace-pre-line text-ink/80">{m.message}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message')}`} className="inline-flex min-h-10 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-ink">
                Reply by email
              </a>
              {m.status !== 'read' && <button type="button" onClick={() => setStatus(m, 'read')} className={small}>Mark read</button>}
              {m.status !== 'archived' && <button type="button" onClick={() => setStatus(m, 'archived')} className={small}>Archive</button>}
              {m.status !== 'new' && <button type="button" onClick={() => setStatus(m, 'new')} className={small}>Mark new</button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
