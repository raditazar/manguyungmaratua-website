import type { CollectionConfig } from 'payload'

import { isEditorAtauAdmin, isLoggedIn, publik } from '../access'
import { validasiUnggahan } from '../hooks/validasiUnggahan'
import type { Media as MediaData } from '../payload-types'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media', plural: 'Media' },
  admin: { useAsTitle: 'alt', defaultColumns: ['alt', 'keterangan'] },
  access: { read: publik, create: isLoggedIn, update: isLoggedIn, delete: isEditorAtauAdmin },
  hooks: { beforeOperation: [validasiUnggahan('gambar', 8)] },
  upload: {
    staticDir: 'media/gambar',
    pasteURL: false,
    focalPoint: false,
    mimeTypes: ['image/*'],
    resizeOptions: { width: 2400, withoutEnlargement: true },
    formatOptions: { format: 'webp' },
    imageSizes: [
      { name: 'hp', width: 828, withoutEnlargement: true, formatOptions: { format: 'webp' } },
      { name: 'desktop', width: 1600, withoutEnlargement: true, formatOptions: { format: 'webp' } },
      {
        name: 'og',
        width: 1200,
        height: 630,
        fit: 'cover',
        position: 'centre',
        withoutEnlargement: true,
        formatOptions: { format: 'jpeg' },
      },
    ],
  },
  fields: [
    { name: 'alt', label: 'Teks alternatif', type: 'text', required: true },
    { name: 'keterangan', label: 'Keterangan', type: 'text' },
    { name: 'memuatOrang', label: 'Memuat orang', type: 'checkbox' },
    {
      name: 'izinFoto',
      label: 'Foto warga atau anak sudah mendapat izin',
      type: 'checkbox',
      validate: (value, { siblingData }) =>
        !(siblingData as Partial<MediaData>).memuatOrang ||
        value === true ||
        'Izin foto wajib untuk foto yang memuat orang.',
    },
  ],
}
