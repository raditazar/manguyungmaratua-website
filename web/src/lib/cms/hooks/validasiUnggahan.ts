import { ValidationError, type CollectionBeforeOperationHook } from 'payload'

export const validasiUnggahan =
  (jenis: 'gambar' | 'pdf', maksimalMB: number): CollectionBeforeOperationHook =>
  ({ operation, req }) => {
    if ((operation !== 'create' && operation !== 'update') || !req.file) return

    const { mimetype, size, data } = req.file
    const sesuai =
      jenis === 'gambar' ? mimetype.startsWith('image/') : mimetype === 'application/pdf'
    if (!sesuai || Math.max(size, data.length) > maksimalMB * 1024 * 1024) {
      throw new ValidationError({
        errors: [
          {
            path: 'file',
            message: !sesuai
              ? `Berkas harus berupa ${jenis === 'gambar' ? 'gambar' : 'PDF'}.`
              : `Ukuran berkas maksimal ${maksimalMB} MB.`,
          },
        ],
      })
    }
  }
