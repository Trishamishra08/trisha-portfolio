import mongoose from 'mongoose'
import { logger } from '../utils/logger'

// Every document serialises with `id` instead of `_id` and without `__v`.
mongoose.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = String(ret._id)
    delete ret._id
    return ret
  },
})
mongoose.set('strictQuery', true)

export async function connectDb(uri: string) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 })
  logger.info({ db: mongoose.connection.name }, 'mongo connected')
}

export const disconnectDb = () => mongoose.disconnect()
export const dbState = () => (mongoose.connection.readyState === 1 ? 'up' : 'down')
