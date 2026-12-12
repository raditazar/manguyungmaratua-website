import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Kampung, Klaster } from '../src/types/contract'
import { slugProgram } from '../src/lib/cms/collections/Program'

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
  try {
    if (hapus) {
      await payload.delete({
        collection: 'programs',
        where: { contoh: { equals: true } },
        context: context(),
      })
      await payload.delete({
        collection: 'media',
        where: { filename: { in: foto.map(namaMedia) } },
        context: context(),
      })
      return
    }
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
  } finally {
    await payload.destroy()
  }
}

// Payload menghapus flag dari argv sebelum memuat skrip.
if (/[\\/]payload[\\/]bin\.js$/.test(process.argv[1] ?? '')) {
  const { header } = process.report.getReport() as { header: { commandLine: string[] } }
  await seed(process.argv.includes('--hapus') || header.commandLine.includes('--hapus'))
}
