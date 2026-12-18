import multer from 'multer'

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

/** Keeps the upload in memory so its bytes can be checked before anything is written to storage. */
export const singleFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 5 },
}).single('file')
