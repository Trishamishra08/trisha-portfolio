import { useToast } from '../../controllers/useToast.jsx'

export default function Toasts() {
  const { toasts, dismiss } = useToast()
  return (
    <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex w-[min(100%-2rem,24rem)] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.tone === 'error' ? 'alert' : 'status'}
          className={`flex items-start justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${t.tone === 'error' ? 'bg-danger text-forest-deep' : 'bg-forest-3 text-cream'}`}
        >
          <span>{t.message}</span>
          <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="-mr-1 text-lg leading-none opacity-70 hover:opacity-100">×</button>
        </div>
      ))}
    </div>
  )
}
