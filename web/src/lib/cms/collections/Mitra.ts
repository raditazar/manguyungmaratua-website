import { revalidateTag } from 'next/cache'
import type { CollectionConfig, RequestContext } from 'payload'
import { isAdmin, isEditorAtauAdmin, publik } from '../access'

export function revalidasiMitra({ context }: { context: RequestContext }) {
  if (!context.lewatiRevalidasi) revalidateTag('mitra', { expire: 0 })
}

export const Mitra: CollectionConfig = {
  slug: 'mitra',
  labels: { singular: 'Mitra', plural: 'Mitra' },
  admin: { useAsTitle: 'nama', defaultColumns: ['nama', 'tingkat'] },
  access: {
    read: publik,
    create: isEditorAtauAdmin,
    update: isEditorAtauAdmin,
    delete: isEditorAtauAdmin,
  },
  hooks: { afterChange: [revalidasiMitra], afterDelete: [revalidasiMitra] },
  fields: [
    { name: 'nama', type: 'text', required: true, maxLength: 80 },
    { name: 'logo', type: 'upload', relationTo: 'media', required: true },
    { name: 'tingkat', type: 'select', required: true, options: ['utama', 'pendukung', 'media'] },
    {
      name: 'tautan',
      type: 'text',
      hasMany: false,
      validate: (value) =>
        !value || value.startsWith('https://') || 'Tautan harus diawali https://.',
    },
    { name: 'urutan', type: 'number', defaultValue: 0 },
    { name: 'contoh', type: 'checkbox', defaultValue: false, access: { update: isAdmin } },
  ],
}
