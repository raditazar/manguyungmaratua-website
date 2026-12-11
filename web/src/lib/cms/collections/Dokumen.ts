import type { CollectionConfig } from 'payload'

import { isEditorAtauAdmin, publik } from '../access'
import { validasiUnggahan } from '../hooks/validasiUnggahan'

export const Dokumen: CollectionConfig = {
  slug: 'dokumen',
  typescript: { interface: 'Dokumen' },
  labels: { singular: 'Dokumen', plural: 'Dokumen' },
  admin: { useAsTitle: 'judul', defaultColumns: ['judul'] },
  access: {
    read: publik,
    create: isEditorAtauAdmin,
    update: isEditorAtauAdmin,
    delete: isEditorAtauAdmin,
  },
  hooks: { beforeOperation: [validasiUnggahan('pdf', 15)] },
  upload: { staticDir: 'media/dokumen', mimeTypes: ['application/pdf'], pasteURL: false },
  fields: [{ name: 'judul', label: 'Judul', type: 'text', required: true }],
}
