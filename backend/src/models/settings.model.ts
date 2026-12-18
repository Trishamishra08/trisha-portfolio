import { Schema, model, Types } from 'mongoose'

/** A single document (key "site") holding identity and global copy. */
const settingsSchema = new Schema(
  {
    key: { type: String, default: 'site', unique: true, immutable: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    role: { type: String, default: '' },
    stack: { type: String, default: '' },
    monogram: { type: String, default: '' },
    availability: { on: { type: Boolean, default: true }, text: { type: String, default: '' } },
    socials: {
      email: { type: String, default: '' },
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    seo: { title: { type: String, default: '' }, description: { type: String, default: '' } },
    marquee: { type: [String], default: [] },
    preloaderText: { type: String, default: '' },
    footerText: { type: String, default: '' },
    resume: { type: Types.ObjectId, ref: 'Media', default: null },
    ogImage: { type: Types.ObjectId, ref: 'Media', default: null },
  },
  { timestamps: true, minimize: false },
)

export const Settings = model('Settings', settingsSchema)
