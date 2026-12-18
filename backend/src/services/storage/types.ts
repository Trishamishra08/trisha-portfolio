export type StoredFile = { url: string; publicId: string; provider: 'local' | 'cloudinary' }

/** Where uploaded files live. Swap drivers without touching the media service. */
export interface StorageDriver {
  save(buffer: Buffer, opts: { ext: string; mime: string }): Promise<StoredFile>
  remove(publicId: string): Promise<void>
}
