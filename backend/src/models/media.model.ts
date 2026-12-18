import { Schema, model, type InferSchemaType } from 'mongoose'

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    provider: { type: String, enum: ['local', 'cloudinary'], required: true },
    mime: { type: String, required: true },
    format: { type: String, required: true },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    bytes: { type: Number, required: true },
    alt: { type: String, default: '' },
    /** Tiny base64 WebP used as a blur placeholder while the real image loads. */
    lqip: { type: String },
    originalName: { type: String },
  },
  { timestamps: true },
)

export type MediaDoc = InferSchemaType<typeof mediaSchema> & { _id: unknown }
export const Media = model('Media', mediaSchema)
