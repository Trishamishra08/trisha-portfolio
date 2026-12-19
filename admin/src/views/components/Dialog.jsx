import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/** Accessible modal built on <dialog>: Escape closes, focus stays inside. Rendered in a portal so forms inside it never nest in a page form. */
export default function Dialog({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return createPortal(
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
      className={`m-auto rounded-3xl border-0 bg-forest-2 p-0 text-cream shadow-2xl backdrop:bg-forest-deep/70`}
      style={{ width: `min(100% - 2rem, ${wide ? '64rem' : '32rem'})` }}
    >
      {open && (
        <div className="p-6 md:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="font-display text-xl font-bold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full text-2xl leading-none hover:bg-cream/5">×</button>
          </div>
          {children}
        </div>
      )}
    </dialog>,
    document.body,
  )
}

/** Yes/no confirmation. */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', tone = 'danger', onConfirm, onCancel, busy }) {
  return (
    <Dialog open={open} onClose={onCancel} title={title}>
      <p className="text-sand">{message}</p>
      <div className="mt-8 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="min-h-11 rounded-full border border-cream/15 px-5 text-sm font-semibold hover:border-terra-light">Cancel</button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className={`min-h-11 rounded-full px-5 text-sm font-semibold text-forest-deep disabled:opacity-50 ${tone === 'danger' ? 'bg-danger hover:bg-cream' : 'bg-terra-light hover:bg-cream'}`}
        >
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
