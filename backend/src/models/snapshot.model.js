import { Schema, model, Types } from 'mongoose'

/** A published copy of the whole site. The newest one is what visitors see; older ones are revision history. */
const snapshotSchema = new Schema(
  {
    data: { type: Schema.Types.Mixed, required: true },
    publishedBy: { type: Types.ObjectId, ref: 'Admin', default: null },
    note: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, minimize: false },
)
snapshotSchema.index({ createdAt: -1 })

export const Snapshot = model('Snapshot', snapshotSchema)
