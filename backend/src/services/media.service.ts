import { fileTypeFromBuffer } from 'file-type'
import { isValidObjectId } from 'mongoose'
import sharp from 'sharp'
import { Media } from '../models/media.model'
import { Settings } from '../models/settings.model'
import { Section } from '../models/section.model'
import { Project } from '../models/collections.model'
import { ApiError } from '../utils/ApiError'
import { driverFor, storage } from './storage'

/** Checked against the file's real bytes, never its name or the browser's claim. SVG is excluded: it can carry script. */
const ALLOWED = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['application/pdf', 'pdf'],
])
const MAX_EDGE = 2400

export async function uploadMedia(file: Express.Multer.File | undefined, alt: string) {
  if (!file) throw ApiError.badRequest('Attach a file in the "file" field')
  const type = await fileTypeFromBuffer(file.buffer)
  if (!type || !ALLOWED.has(type.mime)) throw ApiError.badRequest('Only JPEG, PNG, WebP images or PDF files are allowed')

  let buffer = file.buffer
  let width = 0
  let height = 0
  let lqip: string | undefined

  if (type.mime.startsWith('image/')) {
    // re-encode: strips EXIF (incl. GPS), fixes orientation, caps the size
    const img = sharp(file.buffer, { failOn: 'error' }).rotate().resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
    const out = await img.toBuffer({ resolveWithObject: true })
    buffer = out.data
    width = out.info.width
    height = out.info.height
    const tiny = await sharp(buffer).resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer()
    lqip = `data:image/webp;base64,${tiny.toString('base64')}`
  }

  const stored = await storage.save(buffer, { ext: ALLOWED.get(type.mime)!, mime: type.mime })
  return Media.create({
    ...stored,
    mime: type.mime,
    format: type.ext,
    width,
    height,
    bytes: buffer.length,
    alt: alt.trim().slice(0, 300),
    lqip,
    originalName: file.originalname.slice(0, 200),
  })
}

export const listMedia = () => Media.find().sort({ createdAt: -1 })

export async function updateMediaAlt(id: string, alt: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid id')
  const doc = await Media.findByIdAndUpdate(id, { alt: alt.trim().slice(0, 300) }, { new: true })
  if (!doc) throw ApiError.notFound()
  return doc
}

/** Where an image is used, so it can't be deleted out from under a page. */
export async function findMediaUsage(id: string) {
  const [settings, sections, projects] = await Promise.all([
    Settings.find({ $or: [{ resume: id }, { ogImage: id }] }).select('key').lean(),
    Section.find({ $or: [{ 'images.portrait': id }, { 'images.banner': id }] }).select('key').lean<{ key: string }[]>(),
    Project.find({ cover: id }).select('slug').lean<{ slug: string }[]>(),
  ])
  return [
    ...settings.map(() => 'settings'),
    ...sections.map((s) => `section:${s.key}`),
    ...projects.map((p) => `project:${p.slug}`),
  ]
}

export async function deleteMedia(id: string) {
  if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid id')
  const doc = await Media.findById(id)
  if (!doc) throw ApiError.notFound()
  const usedBy = await findMediaUsage(id)
  if (usedBy.length) throw ApiError.conflict('This file is still in use', { usedBy })
  await driverFor(doc.provider).remove(doc.publicId)
  await doc.deleteOne()
}
