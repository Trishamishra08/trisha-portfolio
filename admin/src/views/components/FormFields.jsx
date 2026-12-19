import Field from './Field.jsx'

/** Renders a list of field definitions against a useForm() instance. `prefix` scopes names, e.g. "content". */
export default function FormFields({ fields, form, prefix = '' }) {
  return (
    <div className="grid gap-6">
      {fields.map((def) => {
        const name = prefix ? `${prefix}.${def.name}` : def.name
        const f = form.field(name)
        return <Field key={name} def={def} value={f.value} error={f.error} onChange={f.onChange} />
      })}
    </div>
  )
}

/** Sticky save bar shown at the bottom of every editor. */
export function SaveBar({ form, label = 'Save changes', extra }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-cream/10 bg-forest-deep/95 px-4 py-4 backdrop-blur md:-mx-10 md:px-10">
      <p className="text-sm text-sand" aria-live="polite">
        {Object.keys(form.errors).length > 0 ? <span className="text-danger">Fix the highlighted fields.</span> : form.dirty ? 'Unsaved changes' : 'All changes saved'}
      </p>
      <div className="flex gap-3">
        {extra}
        <button type="submit" disabled={form.saving || !form.dirty} className="min-h-11 rounded-full bg-terra-light px-6 text-sm font-semibold text-forest-deep transition hover:bg-cream disabled:opacity-40">
          {form.saving ? 'Saving…' : label}
        </button>
      </div>
    </div>
  )
}
