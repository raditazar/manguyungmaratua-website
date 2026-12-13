import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { bawaanTeksLanding as bawaan } from '@/lib/cms/globals/TeksLanding'
import type { Klaster, KunciMasalah, TeksLanding } from '@/types/contract'
import { kunciCache } from './cache'

export const getTeksLanding = unstable_cache(
  async (): Promise<TeksLanding> => {
    const payload = await getPayload({ config })
    const data = await payload.findGlobal({ slug: 'teksLanding', depth: 1, overrideAccess: false })
    function masalah(kunci: KunciMasalah) {
      const blok = data.bab3?.masalah?.[kunci]
      const awal = bawaan.bab3.masalah[kunci]
      const program = blok?.program
      return {
        kata: blok?.kata?.trim() || awal.kata,
        kalimat: blok?.kalimat?.trim() || awal.kalimat,
        isi: blok?.isi?.trim() || awal.isi,
        program:
          program && typeof program === 'object' && program._status === 'published'
            ? { slug: program.slug, nama: program.nama }
            : null,
      }
    }
    function klaster(kunci: Klaster) {
      const blok = data.bab4?.klaster?.[kunci]
      const awal = bawaan.bab4.klaster[kunci]
      return {
        bidang: blok?.bidang?.trim() || awal.bidang,
        fokus: blok?.fokus?.trim() || awal.fokus,
      }
    }
    return {
      pemuat: data.pemuat?.trim() || bawaan.pemuat,
      bab1: {
        judul: data.bab1?.judul?.trim() || bawaan.bab1.judul,
        kalimat: data.bab1?.kalimat?.trim() || bawaan.bab1.kalimat,
        ajakan: data.bab1?.ajakan?.trim() || bawaan.bab1.ajakan,
      },
      bab2: {
        judul: data.bab2?.judul?.trim() || bawaan.bab2.judul,
        isi: data.bab2?.isi?.trim() || bawaan.bab2.isi,
      },
      bab3: {
        masalah: {
          air: masalah('air'),
          sampah: masalah('sampah'),
          pesisir: masalah('pesisir'),
          sehat: masalah('sehat'),
          usaha: masalah('usaha'),
        },
        penutup: data.bab3?.penutup?.trim() || bawaan.bab3.penutup,
      },
      bab4: {
        judul: data.bab4?.judul?.trim() || bawaan.bab4.judul,
        isi: data.bab4?.isi?.trim() || bawaan.bab4.isi,
        klaster: {
          saintek: klaster('saintek'),
          soshum: klaster('soshum'),
          agro: klaster('agro'),
          medika: klaster('medika'),
          multidisipliner: klaster('multidisipliner'),
        },
      },
      bab5: {
        judul: data.bab5?.judul?.trim() || bawaan.bab5.judul,
        isi: data.bab5?.isi?.trim() || bawaan.bab5.isi,
        programUnggulan: (data.bab5?.programUnggulan ?? []).flatMap((program) =>
          program && typeof program === 'object' && program._status === 'published'
            ? [program.slug]
            : [],
        ),
      },
      bab6: {
        judul: data.bab6?.judul?.trim() || bawaan.bab6.judul,
        persiapan: data.bab6?.persiapan?.trim() || bawaan.bab6.persiapan,
      },
      bab7: { kalimat: data.bab7?.kalimat?.trim() || bawaan.bab7.kalimat },
    }
  },
  kunciCache('teksLanding'),
  { tags: ['teksLanding', 'program'] },
)
