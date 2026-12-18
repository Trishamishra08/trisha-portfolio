import { useState } from 'react'
import { PublishModel } from '../../models/publish.model.js'
import { usePublishController } from '../../controllers/usePublishController.js'
import { useResource } from '../../controllers/useResource.js'
import { ConfirmDialog } from '../components/Dialog.jsx'
import { Badge, EmptyState, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'
import { formatDate } from '../format.js'

export default function RevisionsPage() {
  const { data, loading, error, reload } = useResource(() => PublishModel.revisions(), [])
  const { busy, restore } = usePublishController({ onDone: reload })
  const [target, setTarget] = useState(null)
  const revisions = data ?? []

  return (
    <>
      <PageHeader
        title="Publish history"
        description="Every publish is kept. Restoring an older one makes it the live site again; your saved edits stay as they are."
      />
      {loading && <Spinner />}
      <ErrorNote error={error} />
      {!loading && !error && revisions.length === 0 && <EmptyState title="Nothing published yet" />}
      <ol className="grid gap-3">
        {revisions.map((r, i) => (
          <li key={r.id} className="flex flex-wrap items-center gap-4 rounded-3xl border border-ink/10 bg-white px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-semibold">
                {formatDate(r.createdAt)} {i === 0 && <Badge tone="success">Live</Badge>}
              </p>
              <p className="truncate text-sm text-mute">
                {r.note || 'No note'}
                {r.publishedBy ? '' : ' · by the seed script'}
              </p>
            </div>
            {i > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setTarget(r)}
                className="min-h-11 rounded-full border border-ink/15 px-5 text-sm font-semibold hover:border-brand hover:text-brand disabled:opacity-50"
              >
                Restore
              </button>
            )}
          </li>
        ))}
      </ol>
      <ConfirmDialog
        open={Boolean(target)}
        title="Restore this version?"
        message={target ? `The live site goes back to how it was on ${formatDate(target.createdAt)}.` : ''}
        confirmLabel="Restore"
        tone="brand"
        busy={busy}
        onCancel={() => setTarget(null)}
        onConfirm={async () => {
          await restore(target.id)
          setTarget(null)
        }}
      />
    </>
  )
}
