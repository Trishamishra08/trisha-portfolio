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
          <li key={s.key} className={`grid gap-3 rounded-3xl border bg-forest-2 px-4 py-4 sm:px-5 md:flex md:items-center md:gap-4 ${s.enabled ? 'border-cream/10' : 'border-dashed border-cream/20 opacity-70'}`}>
            <div className="flex min-w-0 items-center gap-3 md:order-2 md:flex-1 md:gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight break-words">{SECTION_LABELS[s.key] ?? s.key}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-sand md:truncate">
                  {s.title ? s.title.replaceAll('_', '') : 'No title'}
                  {s.navLabel ? ` · in menu as "${s.navLabel}"` : ''}
                </p>
              </div>
              <span className="shrink-0">
                <Badge tone={s.enabled ? 'success' : 'neutral'}>{s.enabled ? 'Shown' : 'Hidden'}</Badge>
              </span>
            </div>
            {/* phones: arrows left, actions right; from md the wrapper dissolves into the row */}
            <div className="flex items-center justify-between gap-2 md:contents">
              <div className="flex gap-1.5 md:order-1">
                <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</IconButton>
                <IconButton label="Move down" disabled={i === sections.length - 1} onClick={() => move(i, 1)}>↓</IconButton>
              </div>
              <div className="flex gap-2 md:order-3">
                <button type="button" onClick={() => toggle(s.key, !s.enabled)} className="min-h-11 rounded-full border border-cream/15 px-4 text-sm font-semibold hover:border-terra-light hover:text-terra-light">
                  {s.enabled ? 'Hide' : 'Show'}
                </button>
                <Link to={`/sections/${s.key}`} className="inline-flex min-h-11 items-center rounded-full border border-cream/20 bg-forest-3 px-5 text-sm font-semibold text-cream hover:bg-terra-light hover:text-forest-deep">
                  Edit
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
