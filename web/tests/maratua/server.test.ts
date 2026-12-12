import { expect, it, vi } from 'vitest'
import { getMaratua } from '@/server/maratua'
import { kunciCache } from '@/server/cache'

const { findGlobal, cache } = vi.hoisted(() => ({
  findGlobal: vi.fn(),
  cache: vi.fn((fn: unknown) => fn),
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ findGlobal }) }))
vi.mock('next/cache', () => ({ unstable_cache: cache }))

it('memakai akses publik, cache per deployment, dan bawaan saat kosong', async () => {
  findGlobal.mockResolvedValueOnce({
    profil: [],
    caraKeSana: { dariBerau: [] },
    kartuHero: { judul: ' ' },
  })
  const data = await getMaratua()
  expect(findGlobal).toHaveBeenCalledWith({ slug: 'maratua', depth: 1, overrideAccess: false })
  expect(cache).toHaveBeenCalledWith(expect.any(Function), kunciCache('maratua'), {
    tags: ['maratua', 'program'],
  })
  expect(data.profil).toHaveLength(4)
  expect(data.caraKeSana.dariBerau).toHaveLength(4)
  expect(data.caraKeSana.dariLuar).toHaveLength(4)
  expect(data).toMatchObject({
    fotoHero: null,
    kartuHero: {
      judul: 'Dua kampung, satu pulau',
      isi: 'Teluk Harapan dan Payung-Payung',
      foto: null,
    },
    fotoProfil: null,
    galeri: [],
    jaga: [],
    kampung: { telukHarapan: { pin: { x: 31, y: 43 } }, payungPayung: { pin: { x: 46, y: 69 } } },
    contoh: false,
  })
})
it('menyaring foto tidak terbaca dan menjaga pin nol', async () => {
  const foto = { url: '/laut.webp', alt: 'Laut', width: 80, height: 40 }
  findGlobal.mockResolvedValueOnce({
    fotoHero: 1,
    fotoProfil: {},
    galeri: [{ foto: 3 }, { foto: {} }, { foto }],
    kampung: { telukHarapan: { pinX: 0, pinY: 0, foto } },
    profil: [{ judul: '', isi: 'Isi baru' }],
  })
  const data = await getMaratua()
  expect(data.fotoHero).toBeNull()
  expect(data.fotoProfil).toBeNull()
  expect(data.galeri).toEqual([
    { foto: { ...foto, keterangan: null, ukuran: {} }, keterangan: null },
  ])
  expect(data.kampung.telukHarapan).toMatchObject({ foto, pin: { x: 0, y: 0 } })
  expect(data.profil).toEqual([{ judul: 'Lokasi', isi: 'Isi baru' }])
})
it('membuang ID dan draf serta membatasi data program terbit', async () => {
  const p = { slug: 'laut', nama: 'Laut' }
  findGlobal.mockResolvedValueOnce({
    jaga: [1, null, { ...p, _status: 'draft' }, { ...p, _status: 'published' }].map((program) => ({
      program,
    })),
  })
  expect((await getMaratua()).jaga.map((k) => k.program)).toEqual([null, null, null, p])
})
