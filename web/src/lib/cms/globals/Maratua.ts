import { revalidateTag } from 'next/cache'
import type { Field, GlobalConfig } from 'payload'
import { LABEL_TAB_JAGA, URUTAN_TAB_JAGA, type KunciKampung } from '../../../types/contract'
import { isAdmin, isEditorAtauAdmin, publik } from '../access'

export const bawaanMaratua = {
  kartuHero: { judul: 'Dua kampung, satu pulau', isi: 'Teluk Harapan dan Payung-Payung' },
  profil: [
    {
      judul: 'Lokasi',
      isi: 'Kecamatan Maratua, Kabupaten Berau, Kalimantan Timur. Ditempuh dengan speedboat dari Tanjung Redeb atau Pulau Derawan.',
    },
    {
      judul: 'Alam',
      isi: 'Laguna di tengah atol, gua, tebing karang, dan perairan tempat penyu dan terumbu karang hidup.',
    },
    { judul: 'Masyarakat', isi: 'Warga pesisir yang hidup dari laut, kebun, dan pariwisata.' },
    {
      judul: 'Potensi',
      isi: 'Wisata bahari, hasil laut, dan produk lokal yang bisa tumbuh bersama warga.',
    },
  ],
  kampung: {
    telukHarapan: { ringkasan: null, foto: null, kalimatWarga: null, pinX: 31, pinY: 43 },
    payungPayung: { ringkasan: null, foto: null, kalimatWarga: null, pinX: 46, pinY: 69 },
  },
  caraKeSana: {
    dariBerau: [
      { judul: 'Tiba di Tanjung Redeb', isi: 'Ibu kota Kabupaten Berau, lewat bandara Kalimarau.' },
      { judul: 'Menuju pelabuhan speedboat', isi: '[Nama pelabuhan dan jarak: data menyusul]' },
      {
        judul: 'Menyeberang ke Maratua',
        isi: 'Speedboat menuju pulau. [Waktu tempuh: data menyusul]',
      },
      {
        judul: 'Tiba di kampung',
        isi: 'Teluk Harapan atau Payung-Payung, sesuai unit yang dikunjungi.',
      },
    ],
    dariLuar: [
      {
        judul: 'Terbang ke Kalimantan Timur',
        isi: 'Penerbangan ke Balikpapan atau langsung ke Berau. [Maskapai dan rute: data menyusul]',
      },
      {
        judul: 'Lanjut ke Berau',
        isi: 'Penerbangan lanjutan ke bandara Kalimarau, Tanjung Redeb. [Waktu tempuh: data menyusul]',
      },
      {
        judul: 'Menyeberang ke Maratua',
        isi: 'Speedboat dari Tanjung Redeb atau Pulau Derawan. [Waktu tempuh: data menyusul]',
      },
      {
        judul: 'Tiba di kampung',
        isi: 'Teluk Harapan atau Payung-Payung, sesuai unit yang dikunjungi.',
      },
    ],
  },
}

function kampung(name: KunciKampung, label: string): Field {
  const { pinX, pinY } = bawaanMaratua.kampung[name]
  return {
    name,
    label,
    type: 'group',
    fields: [
      { name: 'ringkasan', type: 'textarea', maxLength: 240 },
      { name: 'foto', type: 'upload', relationTo: 'media' },
      { name: 'kalimatWarga', type: 'text', maxLength: 140 },
      { name: 'pinX', type: 'number', required: true, min: 0, max: 100, defaultValue: pinX },
      { name: 'pinY', type: 'number', required: true, min: 0, max: 100, defaultValue: pinY },
    ],
  }
}

function poin(name: string, judul: number, isi: number): Field {
  return {
    name,
    type: 'array',
    maxRows: 6,
    fields: [
      { name: 'judul', type: 'text', required: true, maxLength: judul },
      { name: 'isi', type: 'textarea', required: true, maxLength: isi },
    ],
  }
}

export const Maratua: GlobalConfig = {
  slug: 'maratua',
  label: 'Halaman Maratua',
  access: { read: publik, update: isEditorAtauAdmin },
  hooks: {
    afterChange: [
      ({ context, doc }) => {
        if (!context.lewatiRevalidasi) revalidateTag('maratua', { expire: 0 })
        return doc
      },
    ],
  },
  fields: [
    { name: 'fotoHero', type: 'upload', relationTo: 'media' },
    {
      name: 'kartuHero',
      type: 'group',
      fields: [
        {
          name: 'judul',
          type: 'text',
          required: true,
          maxLength: 40,
          defaultValue: bawaanMaratua.kartuHero.judul,
        },
        {
          name: 'isi',
          type: 'text',
          required: true,
          maxLength: 80,
          defaultValue: bawaanMaratua.kartuHero.isi,
        },
        { name: 'foto', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'galeri',
      type: 'array',
      maxRows: 10,
      fields: [
        { name: 'foto', type: 'upload', relationTo: 'media', required: true },
        { name: 'keterangan', type: 'text', maxLength: 60 },
      ],
    },
    poin('profil', 30, 200),
    { name: 'fotoProfil', type: 'upload', relationTo: 'media' },
    {
      name: 'jaga',
      type: 'array',
      maxRows: 9,
      validate: (value) => {
        if (
          Array.isArray(value) &&
          URUTAN_TAB_JAGA.some(
            (tab) =>
              value.filter((kartu) => (kartu as { tab?: string } | null)?.tab === tab).length > 3,
          )
        )
          return 'Setiap tab paling banyak 3 kartu.'
        return true
      },
      fields: [
        {
          name: 'tab',
          type: 'select',
          required: true,
          options: URUTAN_TAB_JAGA.map((value) => ({ value, label: LABEL_TAB_JAGA[value] })),
        },
        { name: 'judul', type: 'text', required: true, maxLength: 40 },
        { name: 'isi', type: 'textarea', required: true, maxLength: 160 },
        { name: 'foto', type: 'upload', relationTo: 'media' },
        { name: 'program', type: 'relationship', relationTo: 'programs' },
      ],
    },
    {
      name: 'kampung',
      type: 'group',
      fields: [kampung('telukHarapan', 'Teluk Harapan'), kampung('payungPayung', 'Payung-Payung')],
    },
    {
      name: 'caraKeSana',
      type: 'group',
      fields: [poin('dariBerau', 60, 160), poin('dariLuar', 60, 160)],
    },
    { name: 'contoh', type: 'checkbox', defaultValue: false, access: { update: isAdmin } },
  ],
}
