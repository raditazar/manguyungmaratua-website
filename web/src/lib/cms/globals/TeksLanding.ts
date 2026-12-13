import { revalidateTag } from 'next/cache'
import type { Field, GlobalConfig } from 'payload'
import { URUTAN_KLASTER, URUTAN_MASALAH, type KunciMasalah } from '../../../types/contract'
import { isEditorAtauAdmin, publik } from '../access'

export const bawaanTeksLanding = {
  pemuat: 'Menyiapkan perjalanan ke Maratua...',
  bab1: {
    judul: 'Maratua',
    kalimat: 'Satu pulau atol, dua kampung, satu musim KKN bersama warga.',
    ajakan: 'Gulir untuk berlayar',
  },
  bab2: {
    judul: 'Atol di ujung timur Kalimantan',
    isi: 'Maratua ada di Kabupaten Berau, Kalimantan Timur. Lautnya toska, pulaunya melingkari laguna.',
  },
  bab3: {
    masalah: {
      air: {
        kata: 'Air',
        kalimat: 'Air bersih masih bergantung pada hujan.',
        isi: 'Sebagian besar rumah menampung air hujan untuk kebutuhan sehari-hari. Saat kemarau, tampungan cepat habis dan kualitas airnya belum terjaga.',
      },
      sampah: {
        kata: 'Sampah',
        kalimat: 'Sampah dari laut sampai ke pantai kami.',
        isi: 'Sampah dari laut dan dari kampung bertemu di pantai. Tempat memilah dan mengolahnya belum cukup.',
      },
      pesisir: {
        kata: 'Pesisir',
        kalimat: 'Garis pantai pelan-pelan bergeser.',
        isi: 'Ombak dan arus mengikis pantai sedikit demi sedikit. Perlu peta zona yang rawan dan tanaman pantai yang menahan pasir.',
      },
      sehat: {
        kata: 'Sehat',
        kalimat: 'Layanan kesehatan perlu lebih dekat.',
        isi: 'Pemeriksaan kesehatan rutin belum selalu dekat dengan warga. Pemeriksaan sederhana di kampung membantu mengenali masalah lebih awal.',
      },
      usaha: {
        kata: 'Usaha',
        kalimat: 'Hasil laut bisa jadi produk kampung.',
        isi: 'Hasil laut melimpah, tetapi sebagian besar dijual mentah. Olahan dan kemasan yang baik bisa menambah penghasilan kampung.',
      },
    },
    penutup: 'Semua ini kami kerjakan bersama warga, bukan untuk warga.',
  },
  bab4: {
    judul: '{jumlah} mahasiswa UGM, satu tim',
    isi: 'Empat klaster dan satu tim lintas klaster: Saintek, Soshum, Agro, Medika, Multidisipliner.',
    klaster: {
      saintek: {
        bidang: 'Teknik dan MIPA',
        fokus: 'Air bersih, sampah, pesisir, dan penerangan kampung.',
      },
      soshum: {
        bidang: 'Sosial, humaniora, dan ekonomi',
        fokus: 'Literasi anak, wisata, dan usaha warga.',
      },
      agro: {
        bidang: 'Pertanian, kehutanan, dan perikanan',
        fokus: 'Penyu, terumbu karang, dan kebun warga.',
      },
      medika: {
        bidang: 'Kesehatan dan gizi',
        fokus: 'Pemeriksaan kesehatan, gizi, dan pertolongan pertama.',
      },
      multidisipliner: {
        bidang: 'Gabungan semua klaster',
        fokus: 'Kegiatan bersama warga dua kampung, dari olahraga sampai seni.',
      },
    },
  },
  bab5: {
    judul: 'Program yang kami siapkan',
    isi: '{jumlah} program, dirancang bersama warga Teluk Harapan dan Payung-Payung.',
  },
  bab6: {
    judul: 'Jejak kami',
    persiapan: 'Desember 2026 sampai Juni 2027',
  },
  bab7: {
    kalimat: 'Ingin ikut menjaga Maratua? Dukung program kami.',
  },
}

function masalah(name: KunciMasalah): Field {
  return {
    name,
    label: bawaanTeksLanding.bab3.masalah[name].kata,
    type: 'group',
    fields: [
      { name: 'kata', type: 'text', maxLength: 20 },
      { name: 'kalimat', type: 'text', maxLength: 80 },
      { name: 'isi', type: 'textarea', maxLength: 300 },
      { name: 'program', type: 'relationship', relationTo: 'programs' },
    ],
  }
}

export const TeksLanding: GlobalConfig = {
  slug: 'teksLanding',
  label: 'Teks Landing',
  access: { read: publik, update: isEditorAtauAdmin },
  hooks: {
    afterChange: [
      ({ context, doc }) => {
        if (!context.lewatiRevalidasi) revalidateTag('teksLanding', { expire: 0 })
        return doc
      },
    ],
  },
  fields: [
    { name: 'pemuat', type: 'text', maxLength: 60 },
    {
      name: 'bab1',
      type: 'group',
      fields: [
        { name: 'judul', type: 'text', maxLength: 30 },
        { name: 'kalimat', type: 'text', maxLength: 120 },
        { name: 'ajakan', type: 'text', maxLength: 40 },
      ],
    },
    {
      name: 'bab2',
      type: 'group',
      fields: [
        { name: 'judul', type: 'text', maxLength: 60 },
        { name: 'isi', type: 'textarea', maxLength: 200 },
      ],
    },
    {
      name: 'bab3',
      type: 'group',
      fields: [
        { name: 'masalah', type: 'group', fields: URUTAN_MASALAH.map(masalah) },
        { name: 'penutup', type: 'text', maxLength: 120 },
      ],
    },
    {
      name: 'bab4',
      type: 'group',
      fields: [
        {
          name: 'judul',
          type: 'text',
          maxLength: 80,
          admin: { description: '{jumlah} diganti jumlah anggota secara otomatis.' },
        },
        { name: 'isi', type: 'textarea', maxLength: 200 },
        {
          name: 'klaster',
          type: 'group',
          fields: URUTAN_KLASTER.map((name): Field => ({
            name,
            label: name[0].toUpperCase() + name.slice(1),
            type: 'group',
            fields: [
              { name: 'bidang', type: 'text', maxLength: 60 },
              { name: 'fokus', type: 'text', maxLength: 140 },
            ],
          })),
        },
      ],
    },
    {
      name: 'bab5',
      type: 'group',
      fields: [
        { name: 'judul', type: 'text', maxLength: 60 },
        {
          name: 'isi',
          type: 'textarea',
          maxLength: 200,
          admin: { description: '{jumlah} diganti jumlah program secara otomatis.' },
        },
        {
          name: 'programUnggulan',
          type: 'relationship',
          relationTo: 'programs',
          hasMany: true,
          maxRows: 5,
        },
      ],
    },
    {
      name: 'bab6',
      type: 'group',
      fields: [
        { name: 'judul', type: 'text', maxLength: 40 },
        { name: 'persiapan', type: 'text', maxLength: 60 },
      ],
    },
    { name: 'bab7', type: 'group', fields: [{ name: 'kalimat', type: 'text', maxLength: 120 }] },
  ],
}
