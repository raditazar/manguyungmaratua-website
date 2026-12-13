import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { bawaanHalamanMitra as bawaan } from '@/lib/cms/globals/HalamanMitra'
import type { HalamanMitra } from '@/types/contract'
import { kunciCache } from './cache'
import { gambar } from './gambar'

export const getMitra = unstable_cache(
  async (): Promise<HalamanMitra> => {
    const payload = await getPayload({ config })
    const [{ docs }, data] = await Promise.all([
      payload.find({
        collection: 'mitra',
        limit: 200,
        depth: 1,
        overrideAccess: false,
        sort: ['urutan', 'nama'],
      }),
      payload.findGlobal({ slug: 'halamanMitra', depth: 1, overrideAccess: false }),
    ])
    return {
      alasan: (data.alasan?.length ? data.alasan : bawaan.alasan).map(({ judul, isi }, i) => ({
        judul: judul.trim() || bawaan.alasan[i]?.judul || '',
        isi: isi.trim() || bawaan.alasan[i]?.isi || '',
      })),
      fotoAlasan: gambar(data.fotoAlasan),
      tingkat: (['utama', 'pendukung', 'media'] as const).map((kunci) => ({
        kunci,
        label: data.labelTingkat?.[kunci]?.trim() || bawaan.labelTingkat[kunci],
        mitra: docs.flatMap((m) => {
          if (m.tingkat !== kunci) return []
          const logo = gambar(m.logo)
          return logo ? [{ nama: m.nama, logo, tautan: m.tautan?.trim() || null }] : []
        }),
      })),
      kontak: {
        email: data.emailSponsorship?.trim() || null,
        wa: data.waSponsorship?.trim() || null,
      },
      contoh: docs.some((d) => d.contoh),
    }
  },
  kunciCache('mitra'),
  { tags: ['mitra'] },
)
