import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import type { StorageDriver } from './types'

/** Stores files on disk in UPLOAD_DIR, served by the API at /uploads. Good for development and single-VPS setups. */
export function localDriver(dir: string, publicUrl: string): StorageDriver {
  const root = path.resolve(dir)
  return {
    async save(buffer, { ext }) {
      await mkdir(root, { recursive: true })
      const name = `${randomUUID()}.${ext}`
      await writeFile(path.join(root, name), buffer)
      return { url: `${publicUrl.replace(/\/$/, '')}/uploads/${name}`, publicId: name, provider: 'local' }
    },
    async remove(publicId) {
      // publicId is a generated "<uuid>.<ext>"; basename() blocks any path traversal
      await unlink(path.join(root, path.basename(publicId))).catch(() => {})
    },
  }
}
