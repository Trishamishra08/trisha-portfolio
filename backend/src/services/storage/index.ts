import { env } from '../../config/env'
import { ApiError } from '../../utils/ApiError'
import { cloudinaryDriver } from './cloudinary.driver'
import { localDriver } from './local.driver'
import type { StorageDriver, StoredFile } from './types'

const local = localDriver(env.UPLOAD_DIR, env.PUBLIC_URL)
const cloud = env.CLOUDINARY_URL ? cloudinaryDriver(env.CLOUDINARY_URL) : null

/** New uploads go to Cloudinary when configured, otherwise to local disk. */
export const storage: StorageDriver = cloud ?? local

/** Deletes go to whichever driver stored the file, even if the active driver changed since. */
export function driverFor(provider: StoredFile['provider']): StorageDriver {
  if (provider === 'local') return local
  if (!cloud) throw new ApiError(500, 'File is on Cloudinary but CLOUDINARY_URL is not set')
  return cloud
}
