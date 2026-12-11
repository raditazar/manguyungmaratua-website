import { revalidateTag } from 'next/cache'
import type { GlobalConfig } from 'payload'

import { isAdmin, publik } from '../access'

export const bawaanPengaturan = {
  statusKkn: 'persiapan',
  tanggalPenerjunan: '2027-06-18T00:00:00.000Z',
  instagram: 'manguyungmaratua',
  tiktok: 'manguyungmaratua',
} as const

export const Pengaturan: GlobalConfig = {
  slug: 'pengaturan',
  label: 'Pengaturan',
  access: { read: publik, update: isAdmin },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidateTag('pengaturan', { expire: 0 })
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'statusKkn',
      label: 'Status KKN',
      type: 'select',
      required: true,
      defaultValue: bawaanPengaturan.statusKkn,
      options: [
        { label: 'Persiapan', value: 'persiapan' },
        { label: 'Di Maratua', value: 'di-maratua' },
        { label: 'Selesai', value: 'selesai' },
      ],
    },
    {
      name: 'tanggalPenerjunan',
      label: 'Tanggal penerjunan',
      type: 'date',
      defaultValue: bawaanPengaturan.tanggalPenerjunan,
    },
    { name: 'tanggalPenarikan', label: 'Tanggal penarikan', type: 'date' },
    ...(['instagram', 'tiktok'] as const).map((name) => ({
      name,
      label: name === 'instagram' ? 'Instagram' : 'TikTok',
      type: 'text' as const,
      required: true,
      defaultValue: bawaanPengaturan[name],
      validate: (value: string | null | undefined) =>
        (typeof value === 'string' && /^[\w.]+$/.test(value)) ||
        'Isi nama akun tanpa @, spasi, atau URL.',
    })),
    {
      name: 'whatsapp',
      label: 'WhatsApp',
      type: 'text',
      hasMany: false,
      validate: (value) =>
        !value || /^62\d+$/.test(value) || 'Isi nomor berupa angka dengan awalan 62.',
    },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'proposal', label: 'Proposal', type: 'relationship', relationTo: 'dokumen' },
  ],
}
