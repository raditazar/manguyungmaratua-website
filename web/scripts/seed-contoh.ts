import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import type { Kampung, Klaster, TingkatMitra } from '../src/types/contract'
import { slugProgram } from '../src/lib/cms/collections/Program'
import { bawaanMaratua } from '../src/lib/cms/globals/Maratua'

const kartu: [Klaster, string, string][] = [
  ['saintek', 'Airlindung Maratua', 'Panen dan saring air hujan untuk rumah tangga'],
  ['saintek', 'Pilah Bahari', 'Rancang TPS 3R dan tempat sampah pesisir modular'],
  ['saintek', 'Arah Maratua', 'Rambu jalan dan informasi siaga bencana'],
  ['saintek', 'Jaga Pesisir', 'Peta drone, zona abrasi, dan vegetasi pantai'],
  ['saintek', 'Cahaya Maratua', 'Peta titik gelap dan perawatan lampu tenaga surya'],
  ['saintek', 'Resapan Berseri', 'Rumah percontohan pengolahan sampah organik'],
  ['soshum', 'Ceritua', 'Cerita Maratua lewat web game interaktif'],
  ['soshum', 'Sapa Maratua', 'Sapa warga, kenali kebutuhan kampung'],
  ['soshum', 'Pelita Maratua', 'Literasi dan numerasi untuk anak Maratua'],
  ['soshum', 'Ragam Rasa Bahari', 'Produk lokal baru dan uji pasar UMKM pesisir'],
  ['soshum', 'Maratua Guide Battle', 'Pemuda jadi bintang wisata Maratua'],
  ['agro', 'Sahabat Laut Maratua', 'Jaga telur penyu, lindungi biota laut'],
  ['agro', 'Bioreeftek', 'Transplantasi dan pemantauan terumbu karang'],
  ['agro', 'Hidro-Rawat Maratua', 'Pulihkan dan rawat kebun hidroponik'],
  ['agro', 'Cocogrow Maratua', 'Sabut kelapa untuk kebun warga'],
  ['agro', 'Surya Bahari Maratua', 'Olahan hasil laut dan produk lokal'],
  ['medika', 'Cekatan', 'Cek kesehatan rutin yang tanggap dan nyaman'],
  ['medika', 'Gemas', 'Gerakan Maratua Sehat'],
  ['medika', 'Gizi Bahari', 'Menu bergizi dari pangan laut lokal'],
  ['medika', 'Maratua Sigap', 'Siaga pertolongan pertama di kampung'],
  ['multidisipliner', 'Manguyung Cup', 'Turnamen voli pesisir antarkampung'],
  ['multidisipliner', 'Sentra Lapak Kontainer', 'Hidupkan kembali lapak UMKM'],
  ['multidisipliner', 'Pojok Siaga Bencana', 'Informasi dan edukasi kebencanaan'],
  ['multidisipliner', 'Pentas Seni Budaya Bahari', 'Panggung seni dan budaya pesisir'],
]
const foto = [
  'dermaga-kampung',
  'dermaga-pantai',
  'gua-kayak',
  'gua-tebing',
  'kano-laguna',
  'laut-speedboat',
  'pantai-dermaga',
  'penyu',
  'pesisir-pulau',
  'senja-laut',
]
const galeri = [
  ['dermaga-kampung', 'Dermaga kampung'],
  ['penyu', 'Penyu di laguna'],
  ['gua-tebing', 'Gua di sisi timur'],
  ['kano-laguna', 'Kano di laguna'],
  ['pantai-dermaga', 'Pantai dekat dermaga'],
  ['laut-speedboat', 'Menyeberang dengan speedboat'],
  ['senja-laut', 'Senja di laut'],
]
const jaga = [
  {
    tab: 'alam',
    judul: 'Penyu dan sarangnya',
    isi: 'Program Sahabat Laut Maratua mengajak warga dan anak-anak menjaga telur penyu.',
    slug: 'sahabat-laut-maratua',
    foto: 'penyu',
  },
  {
    tab: 'alam',
    judul: 'Terumbu karang',
    isi: 'Transplantasi dan pemantauan karang di perairan sekitar kampung.',
    slug: 'bioreeftek',
  },
  {
    tab: 'alam',
    judul: 'Garis pantai',
    isi: 'Peta drone untuk melihat zona abrasi dan vegetasi pantai.',
    slug: 'jaga-pesisir',
  },
  {
    tab: 'masyarakat',
    judul: 'Kesehatan warga',
    isi: 'Pemeriksaan dan edukasi kesehatan bersama kader kampung.',
    slug: 'cekatan',
    foto: 'dermaga-pantai',
  },
  {
    tab: 'masyarakat',
    judul: 'Gizi keluarga',
    isi: 'Edukasi gizi dari bahan pangan laut di sekitar kampung.',
    slug: 'gizi-bahari',
  },
  {
    tab: 'masyarakat',
    judul: 'Pemandu lokal',
    isi: 'Anak muda kampung dilatih menjadi pemandu wisata Maratua.',
    slug: 'maratua-guide-battle',
  },
  {
    tab: 'ekonomi',
    judul: 'Olahan hasil laut',
    isi: 'Mengolah hasil laut warga menjadi produk yang tahan lama dan siap jual.',
    slug: 'surya-bahari-maratua',
    foto: 'kano-laguna',
  },
  {
    tab: 'ekonomi',
    judul: 'Produk lokal',
    isi: 'Produk baru dari bahan kampung dan uji pasar bersama UMKM pesisir.',
    slug: 'ragam-rasa-bahari',
  },
  {
    tab: 'ekonomi',
    judul: 'Kebun kelapa',
    isi: 'Sabut kelapa diolah menjadi media tanam untuk kebun warga.',
    slug: 'cocogrow-maratua',
  },
] as const
const kosong = {
  fotoHero: null,
  kartuHero: { ...bawaanMaratua.kartuHero, foto: null },
  galeri: [],
  profil: [],
  fotoProfil: null,
  jaga: [],
  kampung: bawaanMaratua.kampung,
  caraKeSana: { dariBerau: [], dariLuar: [] },
  contoh: false,
}
const detail = {
  kenapa:
    'Penyu dan terumbu karang adalah bagian dari keseharian Maratua: dari laut tempat warga mencari nafkah sampai pantai tempat penyu bertelur. Menjaga keduanya berarti menjaga masa depan kampung sendiri.',
  tujuan: [
    {
      teks: 'Warga dan anak-anak mengenali biota laut yang dilindungi dan tanda penyu yang sedang sakit.',
    },
    {
      teks: 'Tersedia panduan ringkas: apa yang boleh dan tidak boleh dilakukan saat bertemu penyu dan sarangnya, serta ke mana melapor.',
    },
  ],
  kegiatan: [
    { teks: 'Edukasi dengan poster dan panduan ringkas tentang biota laut.' },
    {
      teks: 'Simulasi kasus: apa yang dilakukan jika menemukan penyu terdampar atau sarang telur.',
    },
    { teks: 'Permainan kartu "Boleh atau Jangan?" untuk anak-anak.' },
  ],
  bersamaSiapa:
    '[Mitra lokal: menunggu klaster Agro, contoh: kelompok pengawas masyarakat, sekolah]',
  status: 'berjalan' as const,
  waktu: 'Juni sampai Agustus 2027',
}

export function pastikanBukanProduksi(env: NodeJS.ProcessEnv = process.env) {
  if (env.VERCEL_ENV === 'production' || env.NODE_ENV === 'production')
    throw new Error('Seed contoh dilarang berjalan di lingkungan produksi.')
}

async function seed(hapus: boolean) {
  pastikanBukanProduksi()
  const { getPayload } = await import('payload')
  const config = (await import('@payload-config')).default
  const payload = await getPayload({ config })
  // Konteks baru mencegah flag skipCloudStorage dari plugin terbawa ke unggahan berikutnya.
  const context = () => ({ lewatiRevalidasi: true })
  const namaMedia = (nama: string) => 'contoh-program-' + nama + '.webp'
  const namaLogo = 'contoh-mitra-logo.webp'
  const contoh = { contoh: { equals: true } }
  function isiLanding(programId: Map<string, number>) {
    const unggulan = [
      'airlindung-maratua',
      'sahabat-laut-maratua',
      'ragam-rasa-bahari',
      'cekatan',
      'manguyung-cup',
    ]
    return payload.updateGlobal({
      slug: 'teksLanding',
      context: context(),
      data: {
        bab3: {
          masalah: {
            air: { program: programId.get('airlindung-maratua') ?? null },
            sampah: { program: programId.get('pilah-bahari') ?? null },
            pesisir: { program: programId.get('jaga-pesisir') ?? null },
            sehat: { program: programId.get('cekatan') ?? null },
            usaha: { program: programId.get('ragam-rasa-bahari') ?? null },
          },
        },
        bab5: {
          programUnggulan: unggulan
            .map((slug) => programId.get(slug))
            .filter((id) => id !== undefined),
        },
      },
    })
  }
  try {
    if (hapus) {
      await isiLanding(new Map())
      await payload.updateGlobal({ slug: 'maratua', data: kosong, context: context() })
      for (const collection of ['programs', 'anggota', 'mitra'] as const)
        await payload.delete({ collection, where: contoh, context: context() })
      await payload.delete({
        collection: 'media',
        where: { filename: { in: [...foto.map(namaMedia), namaLogo] } },
        context: context(),
      })
      return
    }
    const mediaId: Record<string, number> = {}
    for (const [i, [klaster, nama, subjudul]] of kartu.entries()) {
      let fotoUtama: number | null = null
      if (i < foto.length) {
        const sumber = foto[i]
        const hasil = await payload.find({
          collection: 'media',
          where: { filename: { equals: namaMedia(sumber) } },
          limit: 1,
        })
        let media = hasil.docs[0]
        if (!media) {
          const data = await readFile(path.resolve('../design/photos', sumber + '.jpg'))
          media = await payload.create({
            collection: 'media',
            context: context(),
            data: { alt: sumber.replaceAll('-', ' ') + ' di Maratua', memuatOrang: false },
            file: {
              data,
              size: data.length,
              mimetype: 'image/jpeg',
              name: 'contoh-program-' + sumber + '.jpg',
            },
          })
        }
        fotoUtama = media.id
        mediaId[sumber] = media.id
      }
      const slug = slugProgram(nama)
      const {
        docs: [lama],
      } = await payload.find({
        collection: 'programs',
        where: { slug: { equals: slug } },
        limit: 1,
        draft: true,
      })
      const data = {
        slug,
        nama,
        subjudul,
        klaster,
        status: 'rencana' as const,
        kampung: ['teluk-harapan', 'payung-payung'] as Kampung[],
        contoh: true,
        _status: 'published' as const,
        fotoUtama,
        ...(slug === 'sahabat-laut-maratua' ? detail : {}),
      }
      if (lama)
        await payload.update({ collection: 'programs', id: lama.id, data, context: context() })
      else await payload.create({ collection: 'programs', data, context: context() })
    }
    const { docs } = await payload.find({
      collection: 'programs',
      where: {
        slug: { in: [...jaga.map((k) => k.slug), ...kartu.map(([, nama]) => slugProgram(nama))] },
      },
      pagination: false,
      depth: 0,
      context: context(),
    })
    const programId = new Map(docs.map((p) => [p.slug, p.id]))
    await isiLanding(programId)
    await payload.updateGlobal({
      slug: 'maratua',
      context: context(),
      data: {
        ...kosong,
        contoh: true,
        fotoHero: mediaId['pesisir-pulau'],
        kartuHero: { ...bawaanMaratua.kartuHero, foto: mediaId['dermaga-kampung'] },
        fotoProfil: mediaId.penyu,
        galeri: galeri.map(([nama, keterangan]) => ({ foto: mediaId[nama], keterangan })),
        jaga: jaga.map((k) => ({
          tab: k.tab,
          judul: k.judul,
          isi: k.isi,
          foto: 'foto' in k ? mediaId[k.foto] : null,
          program: programId.get(k.slug) ?? null,
        })),
        kampung: {
          telukHarapan: {
            ...kosong.kampung.telukHarapan,
            ringkasan: '[Deskripsi 2 kalimat: menunggu tim unit Teluk Harapan]',
          },
          payungPayung: {
            ...kosong.kampung.payungPayung,
            ringkasan: '[Deskripsi 2 kalimat: menunggu tim unit Payung-Payung]',
          },
        },
      },
    })
    const anggota = await payload.find({ collection: 'anggota', where: contoh, pagination: false })
    const fakultas = '[Fakultas]'
    if (!anggota.docs.some((a) => a.nama === '[Nama DPL contoh]'))
      await payload.create({
        collection: 'anggota',
        context: context(),
        data: { nama: '[Nama DPL contoh]', peran: 'dpl', fakultas, contoh: true },
      })
    for (const klaster of ['saintek', 'soshum', 'agro', 'medika'] as const) {
      const label = klaster[0].toUpperCase() + klaster.slice(1)
      for (let n = 1; n <= 4; n++) {
        const nama = `Anggota Contoh ${label} ${n}`
        if (!anggota.docs.some((a) => a.nama === nama))
          await payload.create({
            collection: 'anggota',
            context: context(),
            data: { nama, peran: 'anggota', klaster, prodi: '[Prodi]', fakultas, contoh: true },
          })
      }
    }

    const media = await payload.find({
      collection: 'media',
      where: { filename: { equals: namaLogo } },
      limit: 1,
    })
    let logo = media.docs[0]
    if (!logo) {
      const data = await sharp({ text: { text: 'Logo contoh', font: 'sans 48' } })
        .png()
        .toBuffer()
      logo = await payload.create({
        collection: 'media',
        context: context(),
        data: { alt: 'Logo contoh', memuatOrang: false },
        file: { data, size: data.length, mimetype: 'image/png', name: 'contoh-mitra-logo.png' },
      })
    }
    const mitra = await payload.find({ collection: 'mitra', where: contoh, pagination: false })
    const tingkatan: TingkatMitra[] = [
      'utama',
      'utama',
      'pendukung',
      'pendukung',
      'pendukung',
      'media',
      'media',
    ]
    for (const [i, tingkat] of tingkatan.entries()) {
      const nama = 'Mitra Contoh ' + (i + 1)
      if (!mitra.docs.some((m) => m.nama === nama))
        await payload.create({
          collection: 'mitra',
          context: context(),
          data: { nama, tingkat, logo: logo.id, contoh: true },
        })
    }
  } finally {
    await payload.destroy()
  }
}

// Payload menghapus flag dari argv sebelum memuat skrip.
if (/[\\/]payload[\\/]bin\.js$/.test(process.argv[1] ?? '')) {
  const { header } = process.report.getReport() as { header: { commandLine: string[] } }
  await seed(process.argv.includes('--hapus') || header.commandLine.includes('--hapus'))
}
