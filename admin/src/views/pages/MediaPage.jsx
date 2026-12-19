import { useState } from 'react'
import { useMedia } from '../../controllers/useMedia.jsx'
import { useToast } from '../../controllers/useToast.jsx'
import { ConfirmDialog } from '../components/Dialog.jsx'
import MediaThumb from '../components/MediaThumb.jsx'
import UploadForm from '../components/UploadForm.jsx'
import { Card, EmptyState, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'
import { formatDate } from '../format.js'

const usageLabel = (u) => u.replace('section:', 'Section: ').replace('project:', 'Project: ').replace('settings', 'Site settings')
const size = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`)

export default function MediaPage() {
  const { items, loading, error, upload, updateAlt, remove } = useMedia()
  const { push } = useToast()
  const [toDelete, setToDelete] = useState(null)
  const [blocked, setBlocked] = useState(null)

  async function confirmDelete() {
    const target = toDelete
    setToDelete(null)
    try {
      await remove(target.id)
      push('Deleted.')
    } catch (err) {
      if (err.status === 409) setBlocked(err.details?.usedBy ?? [])
      else push(err.message, 'error')
    }
  }

  const copy = (url) => navigator.clipboard?.writeText(url).then(() => push('Link copied.'), () => push('Could not copy the link.', 'error'))

  return (
    <>
      <PageHeader title="Media library" description="Images, project clips and files used across the site. Upload here, or straight from any image or clip field." />
      <Card title="Upload">
        <UploadForm
          onUpload={async (file, alt) => {
            try {
              await upload(file, alt)
              push('Uploaded.')
            } catch (err) {
              push(err.message, 'error')
            }
          }}
        />
      </Card>

      <div className="mt-8">
        {loading && <Spinner />}
        <ErrorNote error={error} />
        {!loading && !error && items.length === 0 && <EmptyState title="No files yet">Upload a portrait or banner to get started.</EmptyState>}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-3xl border border-cream/10 bg-forest-2">
              <MediaThumb media={m} className="aspect-[4/3] w-full" />
              <div className="grid gap-3 p-4">
                <AltEditor
                  media={m}
                  onSave={async (alt) => {
                    try {
                      await updateAlt(m.id, alt)
                      push('Description saved.')
                    } catch (err) {
                      push(err.message, 'error')
                    }
                  }}
                />
                <p className="text-xs text-sand">
                  {m.format.toUpperCase()}
                  {m.width ? ` · ${m.width}×${m.height}` : ''} · {size(m.bytes)} · {formatDate(m.createdAt)}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => copy(m.url)} className="min-h-10 rounded-full border border-cream/15 px-4 text-sm font-semibold hover:border-terra-light hover:text-terra-light">
                    Copy link
                  </button>
                  <a href={m.url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-cream/15 px-4 text-sm font-semibold hover:border-terra-light hover:text-terra-light">
                    Open
                  </a>
                  <button type="button" onClick={() => setToDelete(m)} className="min-h-10 rounded-full border border-danger/30 px-4 text-sm font-semibold text-danger hover:bg-danger hover:text-cream">
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this file?"
        message="It will be removed from storage permanently."
        confirmLabel="Delete"
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
      <ConfirmDialog
        open={Boolean(blocked)}
        title="This file is still in use"
        message={blocked ? `Remove it from these places first: ${blocked.map(usageLabel).join(', ')}.` : ''}
        confirmLabel="OK"
        tone="brand"
        onCancel={() => setBlocked(null)}
        onConfirm={() => setBlocked(null)}
      />
    </>
  )
}

function AltEditor({ media, onSave }) {
  const [alt, setAlt] = useState(media.alt ?? '')
  const changed = alt !== (media.alt ?? '')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSave(alt.trim())
      }}
      className="flex gap-2"
    >
      <label className="sr-only" htmlFor={`alt-${media.id}`}>Description</label>
      <input
        id={`alt-${media.id}`}
        value={alt}
        maxLength={300}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="Describe this image"
        className="min-h-10 min-w-0 flex-1 rounded-xl border border-cream/15 px-3 text-sm outline-none focus:border-terra-light"
      />
      {changed && <button type="submit" className="min-h-10 rounded-full border border-cream/20 bg-forest-3 px-4 text-sm font-semibold text-cream hover:bg-terra-light hover:text-forest-deep">Save</button>}
    </form>
  )
}
