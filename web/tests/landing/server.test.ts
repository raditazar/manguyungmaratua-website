import { expect, it, vi } from 'vitest'
import { bawaanTeksLanding as bawaan } from '@/lib/cms/globals/TeksLanding'
import { getTeksLanding } from '@/server/landing'
import { kunciCache } from '@/server/cache'
import { URUTAN_MASALAH } from '@/types/contract'

const { findGlobal, cache } = vi.hoisted(() => ({
  findGlobal: vi.fn(),
  cache: vi.fn((fn: unknown) => fn),
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ findGlobal }) }))
vi.mock('next/cache', () => ({ unstable_cache: cache }))

it('membaca sebagai publik dan memakai semua bawaan saat global kosong', async () => {
  findGlobal.mockResolvedValueOnce({})
  const data = await getTeksLanding()
  expect(findGlobal).toHaveBeenCalledWith({ slug: 'teksLanding', depth: 1, overrideAccess: false })
  expect(cache).toHaveBeenCalledWith(expect.any(Function), kunciCache('teksLanding'), {
    tags: ['teksLanding', 'program'],
  })
  expect(data).toMatchObject(bawaan)
  for (const kunci of URUTAN_MASALAH) expect(data.bab3.masalah[kunci].program).toBeNull()
  expect(data.bab5.programUnggulan).toEqual([])
})

it('mengisi teks kosong per field dan menyaring program sesuai urutan admin', async () => {
  const draf = { slug: 'draf', _status: 'draft' }
  const laut = { slug: 'laut', nama: 'Laut', _status: 'published' }
  const air = { slug: 'air', nama: 'Air', _status: 'published' }
  findGlobal.mockResolvedValueOnce({
    bab3: { masalah: { air: { program: draf, kata: '', isi: 'Baru' } } },
    bab4: { klaster: { agro: { bidang: 'Kebun', fokus: null } } },
    bab5: { programUnggulan: [laut, draf, 1, null, air] },
  })
  const data = await getTeksLanding()
  expect(data.bab3.masalah.air).toEqual({ ...bawaan.bab3.masalah.air, isi: 'Baru', program: null })
  expect(data.bab4.klaster.agro).toEqual({ ...bawaan.bab4.klaster.agro, bidang: 'Kebun' })
  expect(data.bab5.programUnggulan).toEqual(['laut', 'air'])
  findGlobal.mockResolvedValueOnce({ bab3: { masalah: { air: { program: air } } } })
  expect((await getTeksLanding()).bab3.masalah.air.program).toEqual({ slug: 'air', nama: 'Air' })
})
