import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCollectionController } from '../../controllers/useCollectionController.js'
import { useMedia } from '../../controllers/useMedia.jsx'
import { collections } from '../../models/forms.js'
import { ConfirmDialog } from '../components/Dialog.jsx'
import MediaThumb from '../components/MediaThumb.jsx'
import { Badge, EmptyState, ErrorNote, IconButton, PageHeader, Spinner } from '../components/ui.jsx'

export default function CollectionPage() {
  const { name } = useParams()
  const def = collections[name]
  if (!def) return <ErrorNote error={{ message: `Unknown list "${name}".` }} />
  return <CollectionList key={name} name={name} def={def} />
}

function CollectionList({ name, def }) {
  const { items, loading, error, togglePublished, move, remove } = useCollectionController(def)
  const { byId } = useMedia()
  const [toDelete, setToDelete] = useState(null)
  const hasCover = 'cover' in def.blank

  return (
    <>
      <PageHeader
        title={def.label}
        description="Order here is the order on the site. Hidden items stay saved."
        actions={
          <Link to={`/collections/${name}/new`} className="inline-flex min-h-11 items-center rounded-full bg-terra-light px-5 text-sm font-semibold text-forest-deep hover:bg-cream">
            + Add {def.singular}
          </Link>
        }
      />
      {loading && <Spinner />}
      <ErrorNote error={error} />
      {!loading && !error && items.length === 0 && <EmptyState title={`No ${def.label.toLowerCase()} yet`}>Add the first one with the button above.</EmptyState>}
      <ol className="grid gap-3">
        {items.map((item, i) => (
          <li key={item.id} className={`grid gap-3 rounded-3xl border bg-forest-2 px-4 py-4 sm:px-5 lg:flex lg:items-center lg:gap-4 ${item.published ? 'border-cream/10' : 'border-dashed border-cream/20'}`}>
            <div className="flex min-w-0 items-center gap-3 lg:order-2 lg:flex-1 lg:gap-4">
              {hasCover && <MediaThumb media={item.cover ? byId.get(item.cover) : null} className="h-12 w-16 shrink-0 overflow-hidden rounded-xl lg:h-14 lg:w-20" />}
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight break-words">{def.title(item)}</p>
                {def.subtitle(item) && <p className="mt-0.5 line-clamp-2 text-sm text-sand lg:truncate">{def.subtitle(item)}</p>}
              </div>
              <button type="button" onClick={() => togglePublished(item)} className="min-h-11 shrink-0 rounded-full px-1" aria-label={item.published ? 'Hide from site' : 'Show on site'} title="Click to toggle">
                <Badge tone={item.published ? 'success' : 'neutral'}>{item.published ? 'Published' : 'Hidden'}</Badge>
              </button>
            </div>
            {/* phones: arrows left, actions right; from lg the wrapper dissolves into the row */}
            <div className="flex items-center justify-between gap-2 lg:contents">
              <div className="flex gap-1.5 lg:order-1">
                <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</IconButton>
                <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</IconButton>
              </div>
              <div className="flex gap-2 lg:order-3">
                <Link to={`/collections/${name}/${item.id}`} className="inline-flex min-h-11 items-center rounded-full border border-cream/20 bg-forest-3 px-5 text-sm font-semibold text-cream hover:bg-terra-light hover:text-forest-deep">
                  Edit
                </Link>
                <button type="button" onClick={() => setToDelete(item)} className="min-h-11 rounded-full border border-danger/30 px-4 text-sm font-semibold text-danger hover:bg-danger hover:text-cream">
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete this ${def.singular}?`}
        message={toDelete ? `"${def.title(toDelete)}" will be removed permanently. To take it off the site but keep it, hide it instead.` : ''}
        confirmLabel="Delete"
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          await remove(toDelete)
          setToDelete(null)
        }}
      />
    </>
  )
}
