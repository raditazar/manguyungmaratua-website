import { revalidateTag } from 'next/cache'
import type { CollectionConfig, RequestContext } from 'payload'
import { URUTAN_KLASTER } from '../../../types/contract'
import type { Anggota as DataAnggota } from '../payload-types'
import { isAdmin, isEditorAtauAdmin, publik } from '../access'

export function revalidasiTim({ context }: { context: RequestContext }) {
  if (!context.lewatiRevalidasi) revalidateTag('tim', { expire: 0 })
}

export const Anggota: CollectionConfig = {
  slug: 'anggota',
  labels: { singular: 'Anggota', plural: 'Anggota' },
  admin: { useAsTitle: 'nama', defaultColumns: ['nama', 'peran', 'klaster'] },
  access: {
    read: publik,
    create: isEditorAtauAdmin,
    update: isEditorAtauAdmin,
    delete: isEditorAtauAdmin,
  },
  hooks: { afterChange: [revalidasiTim], afterDelete: [revalidasiTim] },
  fields: [
    { name: 'nama', type: 'text', required: true, maxLength: 60 },
    {
      name: 'peran',
      type: 'select',
      required: true,
      defaultValue: 'anggota',
      options: [
        { value: 'anggota', label: 'Anggota' },
        { value: 'dpl', label: 'Dosen Pembimbing Lapangan' },
      ],
    },
    {
      name: 'klaster',
      type: 'select',
      hasMany: false,
      options: URUTAN_KLASTER.map((value) => ({
        value,
        label: value[0].toUpperCase() + value.slice(1),
      })),
      admin: { condition: (_, data) => data.peran === 'anggota' },
      validate: (value, { siblingData }) =>
        (siblingData as Partial<DataAnggota>).peran === 'dpl' ||
        !!value ||
        'Klaster wajib untuk anggota.',
    },
    { name: 'prodi', type: 'text', maxLength: 60 },
    { name: 'fakultas', type: 'text', required: true, maxLength: 60 },
    { name: 'foto', type: 'upload', relationTo: 'media' },
    { name: 'urutan', type: 'number', defaultValue: 0 },
    { name: 'contoh', type: 'checkbox', defaultValue: false, access: { update: isAdmin } },
  ],
}
