import { Link } from 'react-router'
import { MessagesModel } from '../../models/messages.model.js'
import { PublishModel } from '../../models/publish.model.js'
import { collections } from '../../models/forms.js'
import { useResource } from '../../controllers/useResource.js'
import { useMedia } from '../../controllers/useMedia.jsx'
import { Card, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'
import { formatDate } from '../format.js'

const SHORTCUTS = [
  { to: '/sections/hero', label: 'Change the hero banner' },
  { to: '/sections/intro', label: 'Change the intro portrait' },
  { to: '/sections/about', label: 'Edit the About text and photo' },
  { to: '/collections/projects/new', label: 'Add a project' },
  { to: '/settings', label: 'Update links, SEO and résumé' },
]

export default function DashboardPage() {
  const media = useMedia()
  const { data, loading, error } = useResource(async () => {
    const [newMessages, revisions, projects] = await Promise.all([
      MessagesModel.list('new'),
      PublishModel.revisions(),
      collections.projects.model.list(),
    ])
    return { newMessages, revisions, projects }
  }, [])

  if (loading) return <Spinner />
  if (error) return <ErrorNote error={error} />

  const last = data.revisions[0]
  const tiles = [
    { label: 'Last published', value: last ? formatDate(last.createdAt) : 'Never', to: '/revisions', note: last?.note },
    { label: 'New messages', value: data.newMessages.length, to: '/messages' },
    { label: 'Projects', value: `${data.projects.filter((p) => p.published).length} live · ${data.projects.length} total`, to: '/collections/projects' },
    { label: 'Media files', value: media.items.length, to: '/media' },
  ]

  return (
    <>
      <PageHeader title="Dashboard" description="Edit anything, then press Publish (top right) to put it live. Nothing you save is visible to visitors until you publish." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className="rounded-3xl border border-ink/10 bg-white p-6 transition hover:border-brand">
            <p className="text-sm text-mute">{t.label}</p>
            <p className="mt-2 font-display text-2xl font-extrabold">{t.value}</p>
            {t.note && <p className="mt-1 truncate text-xs text-mute">{t.note}</p>}
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Common changes">
          <ul className="grid gap-1">
            {SHORTCUTS.map((s) => (
              <li key={s.to}>
                <Link to={s.to} className="flex min-h-11 items-center justify-between rounded-xl px-3 font-medium hover:bg-cream">
                  {s.label} <span className="text-brand">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Latest messages" actions={<Link to="/messages" className="text-sm font-semibold text-brand">All messages →</Link>}>
          {data.newMessages.length === 0 ? (
            <p className="text-mute">No new messages.</p>
          ) : (
            <ul className="grid gap-3">
              {data.newMessages.slice(0, 4).map((m) => (
                <li key={m.id} className="rounded-2xl bg-cream/60 px-4 py-3">
                  <p className="font-semibold">{m.name} <span className="font-normal text-mute">· {formatDate(m.createdAt)}</span></p>
                  <p className="mt-1 line-clamp-2 text-sm text-mute">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
