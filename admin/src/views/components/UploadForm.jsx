import { useId, useState } from 'react'
import { Button } from './ui.jsx'

const ACCEPT = { image: 'image/jpeg,image/png,image/webp', pdf: 'application/pdf', any: 'image/jpeg,image/png,image/webp,application/pdf' }
const MAX = 5 * 1024 * 1024

/** File + alt text. Alt text is required for images: screen readers and search engines use it. */
export default function UploadForm({ onUpload, accept = 'any', compact = false }) {
  const id = useId()
  const [file, setFile] = useState(null)
  const [alt, setAlt] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isPdf = file?.type === 'application/pdf'

  async function submit(e) {
    e.preventDefault()
    e.stopPropagation() // React bubbles submit through portals: keep it away from the page form
    if (!file) return setError('Choose a file first.')
    if (file.size > MAX) return setError('That file is larger than 5 MB.')
    if (!isPdf && !alt.trim()) return setError('Describe the image in a few words.')
    setError('')
    setBusy(true)
    try {
      await onUpload(file, alt.trim())
      setFile(null)
      setAlt('')
      e.target.reset()
    } finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} className={`grid gap-3 rounded-2xl bg-cream/60 p-4 ${compact ? 'md:grid-cols-[1fr_1.4fr_auto]' : 'md:grid-cols-[1fr_1.4fr_auto]'} md:items-end`}>
      <label htmlFor={`${id}-file`} className="grid gap-1.5 text-sm font-semibold">
        File <span className="font-normal text-mute">JPEG, PNG, WebP{accept !== 'image' ? ' or PDF' : ''} · max 5 MB</span>
        <input id={`${id}-file`} type="file" accept={ACCEPT[accept]} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="min-h-11 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cream" />
      </label>
      <label htmlFor={`${id}-alt`} className="grid gap-1.5 text-sm font-semibold">
        Description (alt text)
        <input id={`${id}-alt`} value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={300} placeholder={isPdf ? 'Optional for PDFs' : 'e.g. Trisha smiling at her desk'} className="min-h-11 rounded-xl border border-ink/15 bg-white px-3 text-base outline-none focus:border-brand" />
      </label>
      <Button type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</Button>
      {error && <p role="alert" className="text-sm text-danger md:col-span-3">{error}</p>}
    </form>
  )
}
