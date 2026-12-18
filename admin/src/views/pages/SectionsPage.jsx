import { Link } from 'react-router'
import { useSectionsController } from '../../controllers/useSectionsController.js'
import { SECTION_LABELS } from '../../models/forms.js'
import { Badge, ErrorNote, IconButton, PageHeader, Spinner } from '../components/ui.jsx'

export default function SectionsPage() {
  const { sections, loading, error, toggle, move } = useSectionsController()
  if (loading) return <Spinner />
  if (error) return <ErrorNote error={error} />

  return (
    <>
      <PageHeader
        title="Sections"
        description="The page's sections, top to bottom. Reorder or hide them, or open one to edit its text and images. Numbers and the menu follow automatically."
      />
      <ol className="grid gap-3">
        {sections.map((s, i) => (
          <li key={s.key} className={`flex flex-wrap items-center gap-4 rounded-3xl border bg-white px-5 py-4 ${s.enabled ? 'border-ink/10' : 'border-dashed border-ink/20 opacity-70'}`}>
            <div className="flex gap-1.5">
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</IconButton>
              <IconButton label="Move down" disabled={i === sections.length - 1} onClick={() => move(i, 1)}>↓</IconButton>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold">{SECTION_LABELS[s.key] ?? s.key}</p>
              <p className="truncate text-sm text-mute">
                {s.title ? s.title.replaceAll('_', '') : 'No title'}
                {s.navLabel ? ` · in menu as "${s.navLabel}"` : ''}
              </p>
            </div>
            <Badge tone={s.enabled ? 'success' : 'neutral'}>{s.enabled ? 'Shown' : 'Hidden'}</Badge>
            <button type="button" onClick={() => toggle(s.key, !s.enabled)} className="min-h-11 rounded-full border border-ink/15 px-4 text-sm font-semibold hover:border-brand hover:text-brand">
              {s.enabled ? 'Hide' : 'Show'}
            </button>
            <Link to={`/sections/${s.key}`} className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-cream hover:bg-brand">
              Edit
            </Link>
          </li>
        ))}
      </ol>
    </>
  )
}
