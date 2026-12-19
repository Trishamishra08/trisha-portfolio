import { useState } from 'react'
import { useMedia } from '../../controllers/useMedia.jsx'
import { useToast } from '../../controllers/useToast.jsx'
import Dialog from './Dialog.jsx'
import MediaThumb from './MediaThumb.jsx'
import UploadForm from './UploadForm.jsx'
import { Button } from './ui.jsx'

const matches = (m, accept) =>
  accept === 'pdf' ? m.mime === 'application/pdf' : accept === 'image' ? m.mime.startsWith('image/') : accept === 'video' ? m.mime.startsWith('video/') : true
const TITLES = { pdf: 'Choose a PDF', image: 'Choose an image', video: 'Choose a video' }

/** Form control for an image, video or PDF field: shows the current choice, opens the library to pick or upload. */
export default function MediaPicker({ value, onChange, accept = 'image' }) {
  const { items, byId, upload } = useMedia()
  const { push } = useToast()
  const [open, setOpen] = useState(false)
  const current = value ? byId.get(value) : null
  const choices = items.filter((m) => matches(m, accept))

  const choose = (id) => { onChange(id); setOpen(false) }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <MediaThumb media={current} className="h-24 w-32 overflow-hidden rounded-2xl border border-cream/10" />
      <div className="flex flex-wrap gap-2">
        <Button tone="ghost" onClick={() => setOpen(true)}>{current ? 'Change' : 'Choose'}</Button>
        {current && <Button tone="ghost" onClick={() => onChange(null)}>Remove</Button>}
      </div>
      {value && !current && <p className="w-full text-sm text-danger">The selected file was not found in the library.</p>}

      <Dialog open={open} onClose={() => setOpen(false)} title={TITLES[accept] ?? 'Choose a file'} wide>
        <UploadForm
          accept={accept}
          compact
          onUpload={async (file, alt) => {
            try {
              const m = await upload(file, alt)
              push('Uploaded.')
              choose(m.id)
            } catch (err) { push(err.message, 'error') }
          }}
        />
        <div className="mt-6 grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 md:grid-cols-4">
          {choices.length === 0 && <p className="col-span-full py-8 text-center text-sm text-sand">Nothing in the library yet. Upload one above.</p>}
          {choices.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => choose(m.id)}
              className={`group overflow-hidden rounded-2xl border-2 text-left transition ${m.id === value ? 'border-terra-light' : 'border-transparent hover:border-terra-light/50'}`}
            >
              <MediaThumb media={m} className="aspect-[4/3] w-full" />
              <span className="block truncate px-2 py-1.5 text-xs text-sand">{m.alt || m.originalName || 'Untitled'}</span>
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  )
}
