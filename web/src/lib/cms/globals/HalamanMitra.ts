import type { GlobalConfig } from 'payload'
import { isEditorAtauAdmin, publik } from '../access'
import { revalidasiMitra } from '../collections/Mitra'

export const bawaanHalamanMitra = {
  alasan: [
    {
      judul: 'Dampak nyata',
      isi: 'Dana dan barang dipakai langsung untuk program di Teluk Harapan dan Payung-Payung.',
    },
    {
      judul: 'Laporan terbuka',
      isi: 'Mitra menerima laporan kegiatan dan dokumentasi setelah KKN.',
    },
    {
      judul: 'Terlihat publik',
      isi: 'Logo tampil di website, media sosial, dan materi kegiatan sesuai tingkat dukungan.',
    },
  ],
  labelTingkat: { utama: 'Sponsor utama', pendukung: 'Pendukung', media: 'Media partner' },
}

export const HalamanMitra: GlobalConfig = {
  slug: 'halamanMitra',
  label: 'Halaman Mitra',
  access: { read: publik, update: isEditorAtauAdmin },
  hooks: { afterChange: [revalidasiMitra] },
  fields: [
    {
      name: 'alasan',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'judul', type: 'text', required: true, maxLength: 40 },
        { name: 'isi', type: 'textarea', required: true, maxLength: 160 },
      ],
    },
    { name: 'fotoAlasan', type: 'upload', relationTo: 'media' },
    {
      name: 'labelTingkat',
      type: 'group',
      fields: Object.keys(bawaanHalamanMitra.labelTingkat).map((name) => ({
        name,
        type: 'text',
        maxLength: 30,
      })),
    },
    { name: 'emailSponsorship', type: 'email' },
    {
      name: 'waSponsorship',
      type: 'text',
      hasMany: false,
      validate: (value) => !value || /^62\d+$/.test(value) || 'Nomor WA diawali 62, tanpa spasi.',
    },
  ],
}
