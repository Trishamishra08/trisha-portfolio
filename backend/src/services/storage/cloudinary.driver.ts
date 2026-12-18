import { v2 as cloudinary } from 'cloudinary'
import type { StorageDriver } from './types'

/** Stores files on Cloudinary; the frontend then requests resized, auto-format variants by URL. */
export function cloudinaryDriver(cloudinaryUrl: string): StorageDriver {
  const { username: key, password: secret, hostname: cloud } = new URL(cloudinaryUrl)
  cloudinary.config({ cloud_name: cloud, api_key: key, api_secret: secret, secure: true })
  return {
    save(buffer, { mime }) {
      const resource_type = mime === 'application/pdf' ? 'raw' : 'image'
      return new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: 'portfolio', resource_type }, (err, result) => {
            if (err || !result) return reject(err ?? new Error('Cloudinary upload failed'))
            resolve({ url: result.secure_url, publicId: `${resource_type}:${result.public_id}`, provider: 'cloudinary' })
          })
          .end(buffer)
      })
    },
    async remove(publicId) {
      const [resource_type, id] = publicId.split(':')
      await cloudinary.uploader.destroy(id, { resource_type })
    },
  }
}
