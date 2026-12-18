import { sectionContent, type SectionKey, type SectionPatch } from '@portfolio/shared'
import { Section } from '../models/section.model'
import { ApiError } from '../utils/ApiError'

export const listSections = () => Section.find().sort({ order: 1 })

/** Partial update. New content is merged over the old, then checked against that section's schema. */
export async function patchSection(key: SectionKey, patch: SectionPatch) {
  const doc = await Section.findOne({ key })
  if (!doc) throw ApiError.notFound(`Section "${key}" not found`)

  const { content, images, ...rest } = patch
  doc.set(rest)
  if (content) {
    const merged = { ...(doc.content as object), ...content }
    const result = sectionContent[key].strict().safeParse(merged)
    if (!result.success) throw ApiError.badRequest(`Invalid content for "${key}"`, result.error.issues)
    doc.content = result.data
    doc.markModified('content')
  }
  if (images) {
    if (images.portrait !== undefined) doc.set('images.portrait', images.portrait)
    if (images.banner !== undefined) doc.set('images.banner', images.banner)
  }
  return doc.save()
}

export async function reorderSections(keys: SectionKey[]) {
  const existing = await Section.countDocuments()
  if (new Set(keys).size !== keys.length || keys.length !== existing) {
    throw ApiError.badRequest('Send every section key exactly once')
  }
  await Section.bulkWrite(keys.map((key, order) => ({ updateOne: { filter: { key }, update: { $set: { order } } } })))
  return listSections()
}
