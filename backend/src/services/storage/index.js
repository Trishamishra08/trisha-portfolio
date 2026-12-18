import { env } from '../../config/env.js'
import { ApiError } from '../../utils/ApiError.js'
import { cloudinaryDriver } from './cloudinary.driver.js'
import { localDriver } from './local.driver.js'

const local = localDriver(env.UPLOAD_DIR, env.PUBLIC_URL)
const cloud = env.CLOUDINARY_URL ? cloudinaryDriver(env.CLOUDINARY_URL) : null

/** New uploads go to Cloudinary when configured, otherwise to local disk. */
export const storage = cloud ?? local

/** Deletes go to whichever driver stored the file, even if the active driver changed since. */
export function driverFor(provider) {
  if (provider === 'local') return local
  if (!cloud) throw new ApiError(500, 'File is on Cloudinary but CLOUDINARY_URL is not set')
  return cloud
}
