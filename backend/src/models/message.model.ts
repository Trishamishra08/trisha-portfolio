import { Schema, model } from 'mongoose'
import { MESSAGE_STATUSES } from '@portfolio/shared'

const messageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: MESSAGE_STATUSES, default: 'new', index: true },
    /** Salted hash: lets you spot repeat senders without storing raw IPs. */
    ipHash: { type: String },
  },
  { timestamps: true },
)
messageSchema.index({ createdAt: -1 })

export const Message = model('Message', messageSchema)
