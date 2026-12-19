import { useId } from 'react'
import MediaPicker from './MediaPicker.jsx'

const input = 'min-h-11 w-full rounded-xl border border-cream/15 bg-forest-deep/60 px-3 placeholder:text-cream/35 py-2 text-base outline-none transition focus:border-terra-light aria-[invalid=true]:border-danger'

/** Renders one field from a form definition (models/forms.js). */
export default function Field({ def, value, error, onChange }) {
  const id = useId()
  const describedBy = [def.help && `${id}-help`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const common = { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy }

  let control
  switch (def.type) {
    case 'textarea':
      control = <textarea {...common} rows={def.rows ?? 4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={input} />
      break
    case 'number':
      control = <input {...common} type="number" step="any" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} className={`${input} max-w-48`} />
      break
    case 'select':
      control = (
        <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={`${input} max-w-md`}>
          {def.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
      break
    case 'toggle':
      return (
        <div className="flex items-start gap-3 py-1">
          <button
            {...common}
            type="button"
            role="switch"
            aria-checked={Boolean(value)}
            onClick={() => onChange(!value)}
            className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition ${value ? 'bg-terra-light' : 'bg-cream/20'}`}
          >
            <span className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-cream shadow transition ${value ? 'translate-x-5' : ''}`} />
          </button>
          <label htmlFor={id} className="cursor-pointer">
            <span className="font-semibold">{def.label}</span>
            {def.help && <span id={`${id}-help`} className="block text-sm text-sand">{def.help}</span>}
          </label>
        </div>
      )
    case 'list':
      control = <ListInput id={id} value={value ?? []} onChange={onChange} multiline={def.multiline} />
      break
    case 'media':
      control = <MediaPicker value={value ?? null} onChange={onChange} accept={def.accept} />
      break
    case 'mediaList':
      control = <MediaListInput value={value ?? []} onChange={onChange} accept={def.accept} max={def.max ?? 4} />
      break
    default:
      control = <input {...common} type={def.inputType ?? 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={input} />
  }

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{def.label}</label>
      {control}
      {def.help && <p id={`${id}-help`} className="text-sm text-sand">{def.help}</p>}
      {error && <p id={`${id}-err`} role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  )
}

/** Several media picks (ids) in order: change, remove, reorder, add up to max. */
function MediaListInput({ value, onChange, accept, max }) {
  const set = (i, id) => onChange(id == null ? value.filter((_, j) => j !== i) : value.map((x, j) => (j === i ? id : x)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="grid gap-3">
      {value.map((id, i) => (
        <div key={`${id}-${i}`} className="flex flex-wrap items-center gap-3 rounded-2xl border border-cream/10 p-3">
          <span className="w-6 text-sm font-semibold text-sand">{i + 1}</span>
          <div className="flex-1"><MediaPicker value={id} onChange={(v) => set(i, v)} accept={accept} /></div>
          <div className="flex gap-1">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="grid size-9 place-items-center rounded-full border border-cream/15 disabled:opacity-30">↑</button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move down" className="grid size-9 place-items-center rounded-full border border-cream/15 disabled:opacity-30">↓</button>
          </div>
        </div>
      ))}
      {value.length < max && (
        <div className="rounded-2xl border border-dashed border-cream/20 p-3">
          <MediaPicker key={value.length} value={null} onChange={(v) => v && onChange([...value, v])} accept={accept} />
        </div>
      )}
    </div>
  )
}

/** Editable list of strings: add, remove, reorder. */
function ListInput({ id, value, onChange, multiline }) {
  const update = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)))
  const remove = (i) => onChange(value.filter((_, j) => j !== i))
  const move = (i, d) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div id={id} className="grid gap-2">
      {value.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          {multiline ? (
            <textarea aria-label={`Item ${i + 1}`} rows={3} value={item} onChange={(e) => update(i, e.target.value)} className={input} />
          ) : (
            <input aria-label={`Item ${i + 1}`} value={item} onChange={(e) => update(i, e.target.value)} className={input} />
          )}
          <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-11 w-9 shrink-0 place-items-center rounded-xl text-sand hover:bg-cream/5 disabled:opacity-25">↑</button>
          <button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid h-11 w-9 shrink-0 place-items-center rounded-xl text-sand hover:bg-cream/5 disabled:opacity-25">↓</button>
          <button type="button" aria-label="Remove" onClick={() => remove(i)} className="grid h-11 w-9 shrink-0 place-items-center rounded-xl text-danger hover:bg-danger/10">×</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ''])} className="min-h-11 justify-self-start rounded-full border border-dashed border-cream/25 px-4 text-sm font-semibold text-sand hover:border-terra-light hover:text-terra-light">
        + Add item
      </button>
    </div>
  )
}
