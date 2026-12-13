import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { bawaanHalamanTim as bawaan } from '@/lib/cms/globals/HalamanTim'
import { URUTAN_KLASTER, type Anggota, type HalamanTim } from '@/types/contract'
import { kunciCache } from './cache'
import { gambar } from './gambar'

export const getTim = unstable_cache(
  async (): Promise<HalamanTim> => {
    const payload = await getPayload({ config })
    const [{ docs }, data] = await Promise.all([
      payload.find({
        collection: 'anggota',
        limit: 200,
        depth: 1,
        overrideAccess: false,
        sort: ['urutan', 'nama'],
      }),
      payload.findGlobal({ slug: 'halamanTim', depth: 1, overrideAccess: false }),
    ])
    const dpl: HalamanTim['dpl'] = []
    const klaster = Object.fromEntries(
      URUTAN_KLASTER.map((k) => [k, [] as Anggota[]]),
    ) as HalamanTim['klaster']
    for (const a of docs) {
      const anggota = {
        nama: a.nama,
        prodi: a.peran === 'dpl' ? null : a.prodi?.trim() || null,
        fakultas: a.fakultas,
        foto:
          a.foto && typeof a.foto === 'object' && a.foto.izinFoto === true ? gambar(a.foto) : null,
      }
      if (a.peran === 'dpl') dpl.push(anggota)
      else if (a.klaster) klaster[a.klaster].push(anggota)
    }
    return {
      dpl,
      klaster,
      divisi: data.divisi?.length ? data.divisi.map((d) => d.nama) : bawaan.divisi,
      contoh: docs.some((d) => d.contoh),
    }
  },
  kunciCache('tim'),
  { tags: ['tim'] },
)
