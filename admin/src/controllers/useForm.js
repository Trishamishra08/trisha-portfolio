import { useCallback, useEffect, useState } from 'react'
import { getIn, setIn, validate } from '../models/forms.js'

/**
 * Form state for any model: values, field errors, dirty flag, and a submit that
 * validates with the shared zod schema before calling `onSave` with clean data.
 */
export function useForm({ initial, schema, onSave }) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  // when fresh data arrives from the server, start over from it
  const [source, setSource] = useState(initial)
  if (source !== initial) {
    setSource(initial)
    setValues(initial)
    setDirty(false)
    setErrors({})
  }

  // warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = useCallback((name, value) => {
    setValues((v) => setIn(v, name, value))
    setDirty(true)
    setErrors((e) => {
      if (!Object.keys(e).some((k) => k === name || k.startsWith(name + '.'))) return e
      const next = { ...e }
      for (const k of Object.keys(next)) if (k === name || k.startsWith(name + '.')) delete next[k]
      return next
    })
  }, [])

  const submit = useCallback(async (e) => {
    e?.preventDefault?.()
    const { data, errors: found } = schema ? validate(schema, values) : { data: values, errors: {} }
    if (!data) { setErrors(found); return { ok: false, errors: found } }
    setSaving(true)
    try {
      const result = await onSave(data)
      setDirty(false)
      return { ok: true, result }
    } catch (err) {
      // server-side validation errors come back as [{ path, message }]
      if (Array.isArray(err.details)) {
        const map = {}
        for (const d of err.details) if (d.path) map[Array.isArray(d.path) ? d.path.join('.') : d.path] ??= d.message
        setErrors(map)
      }
      throw err
    } finally {
      setSaving(false)
    }
  }, [schema, values, onSave])

  const field = useCallback((name) => ({
    value: getIn(values, name),
    error: errors[name] ?? Object.entries(errors).find(([k]) => k.startsWith(name + '.'))?.[1],
    onChange: (v) => set(name, v),
  }), [values, errors, set])

  return { values, errors, dirty, saving, set, submit, field, setValues }
}
