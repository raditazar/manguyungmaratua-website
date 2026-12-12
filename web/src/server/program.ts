import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'
import type { Program } from '@/lib/cms/payload-types'
import {
  URUTAN_KLASTER,
  type Klaster,
  type ProgramRingkas,
  type ProgramDetail,
} from '@/types/contract'
import { kunciCache } from './cache'
import { toGambar } from './gambar'

const publik = { collection: 'programs', draft: false, depth: 1, overrideAccess: false } as const
const cache = { tags: ['program'] }

async function daftar(where?: Where) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ ...publik, where, pagination: false })
  return docs.sort(
    (a, b) =>
      URUTAN_KLASTER.indexOf(a.klaster) - URUTAN_KLASTER.indexOf(b.klaster) ||
      (a.urutan ?? Infinity) - (b.urutan ?? Infinity) ||
      a.nama.localeCompare(b.nama, 'id'),
  )
}

function ringkas(p: Program): ProgramRingkas {
  return {
    slug: p.slug,
    nama: p.nama,
    subjudul: p.subjudul,
    klaster: p.klaster,
    kampung: p.kampung,
    status: p.status,
    foto: p.fotoUtama && typeof p.fotoUtama === 'object' ? toGambar(p.fotoUtama) : null,
    contoh: p.contoh ?? false,
  }
}

export const getProgramList = unstable_cache(
  async (): Promise<ProgramRingkas[]> => (await daftar()).map(ringkas),
  kunciCache('program-list'),
  cache,
)

export const getProgramBySlug = unstable_cache(
  async (slug: string): Promise<ProgramDetail | null> => {
    const payload = await getPayload({ config })
    const {
      docs: [p],
    } = await payload.find({ ...publik, where: { slug: { equals: slug } }, limit: 1 })
    if (!p) return null
    return {
      ...ringkas(p),
      kenapa: p.kenapa ?? null,
      tujuan: p.tujuan?.map((item) => item.teks) ?? [],
      kegiatan: p.kegiatan?.map((item) => item.teks) ?? [],
      bersamaSiapa: p.bersamaSiapa ?? null,
      waktu: p.waktu ?? null,
    }
  },
  kunciCache('program-detail'),
  cache,
)

export const getProgramLain = unstable_cache(
  async (slug: string, klaster: Klaster, batas = 3): Promise<ProgramRingkas[]> => {
    const docs = await daftar({ klaster: { equals: klaster }, slug: { not_equals: slug } })
    return docs.slice(0, Math.max(0, batas)).map(ringkas)
  },
  kunciCache('program-lain'),
  cache,
)

export const getSlugProgram = unstable_cache(
  async (): Promise<string[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ ...publik, pagination: false, select: { slug: true } })
    return docs.map((p) => p.slug)
  },
  kunciCache('program-slug'),
  cache,
)
