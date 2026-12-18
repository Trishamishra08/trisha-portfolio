import { Schema, model, Types } from 'mongoose'
import { SECTION_KEYS } from '@portfolio/shared'

const sectionSchema = new Schema(
  {
    key: { type: String, enum: SECTION_KEYS, required: true, unique: true, immutable: true },
    order: { type: Number, default: 0, index: true },
    enabled: { type: Boolean, default: true },
    navLabel: { type: String, default: '' },
    label: { type: String, default: '' },
    title: { type: String, default: '' },
    /** Shape depends on `key`; validated against sectionContent[key] from @portfolio/shared. */
    content: { type: Schema.Types.Mixed, default: {} },
    images: {
      portrait: { type: Types.ObjectId, ref: 'Media', default: null },
      banner: { type: Types.ObjectId, ref: 'Media', default: null },
    },
  },
  { timestamps: true, minimize: false },
)

export const Section = model('Section', sectionSchema)
