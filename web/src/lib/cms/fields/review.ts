import type { Field } from 'payload'

import { isEditorAtauAdmin } from '../access'

export const review: Field[] = [
  {
    name: 'tahapReview',
    label: 'Tahap review',
    type: 'select',
    hasMany: false,
    defaultValue: 'menulis',
    admin: { position: 'sidebar' },
    options: [
      { label: 'Menulis', value: 'menulis' },
      { label: 'Menunggu', value: 'menunggu' },
      { label: 'Perlu revisi', value: 'perlu-revisi' },
      { label: 'Disetujui', value: 'disetujui' },
    ],
    validate: (value, { req }) =>
      req.user?.peran !== 'kontributor' ||
      value === 'menulis' ||
      value === 'menunggu' ||
      'Kontributor hanya boleh memilih Menulis atau Menunggu.',
  },
  {
    name: 'catatanRevisi',
    label: 'Catatan revisi',
    type: 'textarea',
    admin: { position: 'sidebar' },
    access: { create: isEditorAtauAdmin, update: isEditorAtauAdmin },
  },
]
