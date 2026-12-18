import { useCallback, useMemo } from 'react'
import { z } from 'zod'
import { objectId } from '@portfolio/shared'
import { SectionsModel } from '../models/sections.model.js'
import { sectionContentSchema } from '../models/forms.js'
import { useForm } from './useForm.js'
import { useResource } from './useResource.js'
import { useToast } from './useToast.jsx'

/** Editing one section: common fields, its own copy, and its images. */
export function useSectionEditor(key) {
  const { push } = useToast()
  const { data, setData, loading, error } = useResource(async () => {
    const list = await SectionsModel.list()
    return list.find((s) => s.key === key) ?? null
  }, [key])

  const schema = useMemo(() => z.object({
    enabled: z.boolean(),
    navLabel: z.string().trim().max(30),
    label: z.string().trim().max(60),
    title: z.string().trim().max(120),
    content: sectionContentSchema(key) ?? z.object({}),
    images: z.object({ portrait: objectId.nullable(), banner: objectId.nullable() }),
  }), [key])

  const initial = useMemo(() => data && {
    enabled: data.enabled,
    navLabel: data.navLabel ?? '',
    label: data.label ?? '',
    title: data.title ?? '',
    content: data.content ?? {},
    images: { portrait: data.images?.portrait ?? null, banner: data.images?.banner ?? null },
  }, [data])

  const onSave = useCallback(async (values) => {
    const saved = await SectionsModel.update(key, values)
    setData(saved)
    push('Section saved. Publish to put it live.')
    return saved
  }, [key, setData, push])

  const form = useForm({ initial, schema, onSave })
  return { section: data, loading, error, form }
}
