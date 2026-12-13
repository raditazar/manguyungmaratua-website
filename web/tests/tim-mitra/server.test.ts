import { expect, it, vi } from 'vitest'
import { getTim } from '@/server/tim'
import { getMitra } from '@/server/mitra'
import { kunciCache } from '@/server/cache'
import { URUTAN_KLASTER } from '@/types/contract'

const { find, findGlobal, cache } = vi.hoisted(() => ({
  find: vi.fn(),
  findGlobal: vi.fn(),
  cache: vi.fn((fn: unknown) => fn),
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find, findGlobal }) }))
vi.mock('next/cache', () => ({ unstable_cache: cache }))

const opsi = { limit: 200, depth: 1, overrideAccess: false, sort: ['urutan', 'nama'] }
const foto = { url: '/foto.webp', alt: 'Foto', width: 80, height: 40 }
it('memisahkan DPL, mempertahankan urutan Payload dan hanya menampilkan foto berizin', async () => {
  const anggota = { peran: 'anggota', klaster: 'agro', fakultas: 'Pertanian' }
  find.mockResolvedValueOnce({
    docs: [
      { ...anggota, nama: 'C', urutan: 1, foto: { ...foto, izinFoto: false } },
      { ...anggota, nama: 'Dosen', peran: 'dpl', urutan: 1 },
      { ...anggota, nama: 'A', urutan: 2, foto: { ...foto, izinFoto: true } },
      { ...anggota, nama: 'B', urutan: 2, foto, contoh: true },
    ],
  })
  findGlobal.mockResolvedValueOnce({ divisi: [] })
  const data = await getTim()
  expect(find).toHaveBeenCalledWith({ ...opsi, collection: 'anggota' })
  expect(findGlobal).toHaveBeenCalledWith({ slug: 'halamanTim', depth: 1, overrideAccess: false })
  expect(cache).toHaveBeenCalledWith(expect.any(Function), kunciCache('tim'), { tags: ['tim'] })
  expect(Object.keys(data.klaster)).toEqual(URUTAN_KLASTER)
  expect(data.klaster.agro).toMatchObject([
    { nama: 'C', foto: null },
    { nama: 'A', foto },
    { nama: 'B', foto: null },
  ])
  expect(data.klaster.multidisipliner).toEqual([])
  expect(data.dpl).toEqual([{ nama: 'Dosen', prodi: null, fakultas: 'Pertanian', foto: null }])
  expect(data.divisi).toHaveLength(8)
  expect(data.contoh).toBe(true)
})
it('memakai tiga tingkat dan alasan bawaan tanpa kontak', async () => {
  find.mockResolvedValueOnce({ docs: [] })
  findGlobal.mockResolvedValueOnce({})
  const data = await getMitra()
  expect(find).toHaveBeenCalledWith({ ...opsi, collection: 'mitra' })
  expect(findGlobal).toHaveBeenCalledWith({ slug: 'halamanMitra', depth: 1, overrideAccess: false })
  expect(cache).toHaveBeenCalledWith(expect.any(Function), kunciCache('mitra'), { tags: ['mitra'] })
  expect(data.tingkat).toEqual([
    { kunci: 'utama', label: 'Sponsor utama', mitra: [] },
    { kunci: 'pendukung', label: 'Pendukung', mitra: [] },
    { kunci: 'media', label: 'Media partner', mitra: [] },
  ])
  expect(data.alasan).toHaveLength(3)
  expect(data.kontak).toEqual({ email: null, wa: null })
  expect(data.contoh).toBe(false)
})
it('menyaring logo tidak terbaca dan memakai teks global yang terisi', async () => {
  find.mockResolvedValueOnce({
    docs: [
      { tingkat: 'utama', logo: 1 },
      { tingkat: 'utama', logo: {} },
      { tingkat: 'media', nama: 'Pers', logo: foto, contoh: true },
    ],
  })
  findGlobal.mockResolvedValueOnce({
    labelTingkat: { utama: ' ', media: 'Pers lokal' },
    alasan: [{ judul: ' ', isi: 'Program' }],
    waSponsorship: '62123',
  })
  const data = await getMitra()
  expect(data.tingkat[0]).toEqual({ kunci: 'utama', label: 'Sponsor utama', mitra: [] })
  expect(data.tingkat[2]).toMatchObject({
    label: 'Pers lokal',
    mitra: [{ nama: 'Pers', logo: foto, tautan: null }],
  })
  expect(data.alasan).toEqual([{ judul: 'Dampak nyata', isi: 'Program' }])
  expect(data.kontak.wa).toBe('62123')
  expect(data.contoh).toBe(true)
})
