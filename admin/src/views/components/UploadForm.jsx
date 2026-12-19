import { useId, useState } from 'react'
import { Button } from './ui.jsx'

const ACCEPT = { image: 'image/jpeg,image/png,image/webp', pdf: 'application/pdf', video: 'video/mp4,video/webm', any: 'image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm' }
const HINT = { image: 'JPEG, PNG, WebP · max 5 MB', pdf: 'PDF · max 5 MB', video: 'MP4 or WebM · max 25 MB', any: 'Images or PDF · max 5 MB, MP4/WebM video · max 25 MB' }
const MB = 1024 * 1024

/** File + alt text. Alt text is required for images: screen readers and search engines use it. */
export default function UploadForm({ onUpload, accept = 'any', compact = false }) {
  const id = useId()
  const [file, setFile] = useState(null)
  const [alt, setAlt] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isPdf = file?.type === 'application/pdf'
  const isVideo = file?.type.startsWith('video/')

  async function submit(e) {
    e.preventDefault()
    e.stopPropagation() // React bubbles submit through portals: keep it away from the page form
    if (!file) return setError('Choose a file first.')
    if (file.size > (isVideo ? 25 : 5) * MB) return setError(isVideo ? 'Videos can be up to 25 MB.' : 'That file is larger than 5 MB.')
    if (!isPdf && !alt.trim()) return setError(isVideo ? 'Describe the video in a few words.' : 'Describe the image in a few words.')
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
    <form onSubmit={submit} className={`grid grid-cols-1 gap-3 rounded-2xl bg-forest-3/60 p-4 ${compact ? 'md:grid-cols-[1fr_1.4fr_auto]' : 'md:grid-cols-[1fr_1.4fr_auto]'} md:items-end`}>
      <label htmlFor={`${id}-file`} className="grid min-w-0 gap-1.5 text-sm font-semibold">
        File <span className="font-normal text-sand">{HINT[accept] ?? HINT.any}</span>
        <input id={`${id}-file`} type="file" accept={ACCEPT[accept]} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="min-h-11 w-full min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:text-sm file:font-semibold file:text-forest-deep" />
      </label>
      <label htmlFor={`${id}-alt`} className="grid min-w-0 gap-1.5 text-sm font-semibold">
        Description (alt text)
        <input id={`${id}-alt`} value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={300} placeholder={isPdf ? 'Optional for PDFs' : accept === 'video' || isVideo ? 'e.g. Scrolling through the Exnshop home page' : 'e.g. Trisha smiling at her desk'} className="min-h-11 w-full min-w-0 rounded-xl border border-cream/15 bg-forest-deep/60 px-3 placeholder:text-cream/35 text-base outline-none focus:border-terra-light" />
      </label>
      <Button type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</Button>
      {error && <p role="alert" className="text-sm text-danger md:col-span-3">{error}</p>}
    </form>
  )
}
