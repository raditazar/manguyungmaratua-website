import type { GlobalConfig } from 'payload'
import { isEditorAtauAdmin, publik } from '../access'
import { revalidasiTim } from '../collections/Anggota'

export const bawaanHalamanTim = {
  divisi: [
    'Kormanit',
    'Sekretaris',
    'Bendahara',
    'Humas dan Publikasi',
    'Media Kreatif',
    'Acara',
    'Logistik',
    'Sponsorship',
  ],
}

export const HalamanTim: GlobalConfig = {
  slug: 'halamanTim',
  label: 'Halaman Tim',
  access: { read: publik, update: isEditorAtauAdmin },
  hooks: { afterChange: [revalidasiTim] },
  fields: [
    {
      name: 'divisi',
      type: 'array',
      maxRows: 20,
      fields: [{ name: 'nama', type: 'text', required: true, maxLength: 40 }],
    },
  ],
}
