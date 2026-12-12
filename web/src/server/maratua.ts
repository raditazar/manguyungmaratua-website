import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { bawaanMaratua as bawaan } from '@/lib/cms/globals/Maratua'
import type { Media } from '@/lib/cms/payload-types'
import type { HalamanMaratua, KunciKampung, PoinProfil } from '@/types/contract'
import { kunciCache } from './cache'
import { toGambar } from './gambar'

function gambar(media?: Media | number | null) {
  if (!media || typeof media !== 'object' || !media.url || !media.width || !media.height)
    return null
  return toGambar(media)
}

function poin(data: PoinProfil[] | null | undefined, awal: PoinProfil[]) {
  return (data?.length ? data : awal).map(({ judul, isi }, i) => ({
    judul: judul?.trim() || awal[i]?.judul || '',
    isi: isi?.trim() || awal[i]?.isi || '',
  }))
}

export const getMaratua = unstable_cache(
  async (): Promise<HalamanMaratua> => {
    const payload = await getPayload({ config })
    const data = await payload.findGlobal({ slug: 'maratua', depth: 1, overrideAccess: false })
    function kampung(kunci: KunciKampung) {
      const blok = data.kampung?.[kunci]
      const awal = bawaan.kampung[kunci]
      return {
        ringkasan: blok?.ringkasan?.trim() || null,
        foto: gambar(blok?.foto),
        kalimatWarga: blok?.kalimatWarga?.trim() || null,
        pin: { x: blok?.pinX ?? awal.pinX, y: blok?.pinY ?? awal.pinY },
      }
    }
    return {
      fotoHero: gambar(data.fotoHero),
      kartuHero: {
        judul: data.kartuHero?.judul?.trim() || bawaan.kartuHero.judul,
        isi: data.kartuHero?.isi?.trim() || bawaan.kartuHero.isi,
        foto: gambar(data.kartuHero?.foto),
      },
      galeri: (data.galeri ?? []).flatMap((item) => {
        const foto = gambar(item.foto)
        return foto ? [{ foto, keterangan: item.keterangan?.trim() || null }] : []
      }),
      profil: poin(data.profil, bawaan.profil),
      fotoProfil: gambar(data.fotoProfil),
      jaga: (data.jaga ?? []).map(({ tab, judul, isi, foto, program }) => ({
        tab,
        judul,
        isi,
        foto: gambar(foto),
        program:
          program && typeof program === 'object' && program._status === 'published'
            ? { slug: program.slug, nama: program.nama }
            : null,
      })),
      kampung: { telukHarapan: kampung('telukHarapan'), payungPayung: kampung('payungPayung') },
      caraKeSana: {
        dariBerau: poin(data.caraKeSana?.dariBerau, bawaan.caraKeSana.dariBerau),
        dariLuar: poin(data.caraKeSana?.dariLuar, bawaan.caraKeSana.dariLuar),
      },
      contoh: data.contoh ?? false,
    }
  },
  kunciCache('maratua'),
  { tags: ['maratua', 'program'] },
)
