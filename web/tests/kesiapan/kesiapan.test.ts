import { beforeEach, expect, test, vi } from 'vitest'
import { cariTeksSementara, getKesiapanRilis, statusDiharapkan } from '@/server/kesiapan'
import { URUTAN_KLASTER } from '@/types/contract'

const { getTim, getPengaturan, getProgramBySlug } = vi.hoisted(() => ({
  getTim: vi.fn(),
  getPengaturan: vi.fn(),
  getProgramBySlug: vi.fn(),
}))
vi.mock('@/server/pengaturan', () => ({ getPengaturan }))
vi.mock('@/server/tim', () => ({ getTim }))
vi.mock('@/server/program', () => ({
  getProgramList: async () => [{ slug: 'air', nama: 'Air', contoh: false }],
  getProgramBySlug,
}))
vi.mock('@/server/maratua', () => ({
  getMaratua: async () => ({
    contoh: false,
    kampung: { telukHarapan: { ringkasan: 'Teluk' }, payungPayung: { ringkasan: 'Payung' } },
  }),
}))
vi.mock('@/server/mitra', () => ({
  getMitra: async () => ({
    contoh: false,
    kontak: { email: 'mitra@example.org' },
    tingkat: [{ mitra: [{ nama: 'Mitra' }] }],
  }),
}))
vi.mock('@/server/landing', () => ({ getTeksLanding: async () => ({ pemuat: 'Memuat' }) }))

const awal = '2026-07-01'
const akhir = '2026-07-31'
const kini = new Date('2026-07-15')

test.each([
  ['2026-06-30T15:59:00Z', 'persiapan'],
  ['2026-06-30T16:30:00Z', 'di-maratua'],
  ['2026-07-15', 'di-maratua'],
  ['2026-07-31T15:59:00Z', 'di-maratua'],
  ['2026-07-31T16:00:00Z', 'selesai'],
])('status KKN pada %s mengikuti hari WITA', (tanggal, status) => {
  expect(statusDiharapkan(awal, akhir, new Date(tanggal))).toBe(status)
})

test('status tanpa tanggal penerjunan atau penarikan', () => {
  expect(statusDiharapkan(null, null, kini)).toBe('persiapan')
  expect(statusDiharapkan(awal, null, kini)).toBe('di-maratua')
})

test('lokasi teks sementara melewati gambar dan teks di luar pola', () => {
  expect(
    cariTeksSementara({
      caraKeSana: { dariBerau: [{ isi: 'Naik [kapal]' }] },
      lain: ['teks', '[x]', null, 1, { url: '/foto', alt: '[Foto]' }, '[isi]'],
    }),
  ).toEqual(['caraKeSana.dariBerau[0].isi', 'lain[5]'])
})

const tim = {
  contoh: false,
  dpl: [{ nama: 'Dosen' }],
  klaster: Object.fromEntries(URUTAN_KLASTER.map((k) => [k, [{ prodi: 'Biologi' }]])),
  divisi: ['Humas'],
}
const pengaturan = {
  statusKkn: 'di-maratua',
  tanggalPenerjunan: awal,
  tanggalPenarikan: akhir,
  proposalUrl: '/proposal.pdf',
  email: { label: 'Email' },
  whatsapp: { label: 'WhatsApp' },
}

beforeEach(() => {
  getTim.mockResolvedValue(tim)
  getPengaturan.mockResolvedValue(pengaturan)
  getProgramBySlug.mockResolvedValue({ nama: 'Air', contoh: false })
})

test('data lengkap memenuhi semua butir sesuai urutan dasbor', async () => {
  const { siap, butir } = await getKesiapanRilis(kini)
  expect(siap).toBe(true)
  expect(butir.every((b) => b.siap && b.catatan === null)).toBe(true)
  expect(butir.map((b) => b.kunci)).toEqual([
    'dataContoh',
    'teksSementara',
    'program',
    'dpl',
    'anggotaKlaster',
    'kampung',
    'proposal',
    'kontakSponsorship',
    'tanggalKkn',
    'statusKkn',
    'divisi',
    'mitra',
    'kontakPublik',
  ])
})

test('anggota wajib di empat klaster selain multidisipliner', async () => {
  const klaster = { ...tim.klaster, multidisipliner: [] }
  getTim.mockResolvedValue({ ...tim, klaster })
  const lengkap = await getKesiapanRilis(kini)
  expect(lengkap.butir[4]).toMatchObject({ kunci: 'anggotaKlaster', siap: true, catatan: null })

  getTim.mockResolvedValue({ ...tim, klaster: { ...klaster, soshum: [] } })
  const kurang = await getKesiapanRilis(kini)
  expect(kurang.butir[4]).toMatchObject({
    siap: false,
    catatan: 'Belum ada anggota di klaster soshum.',
  })
})

test('data contoh dan prodi sementara menghambat rilis', async () => {
  getTim.mockResolvedValue({
    ...tim,
    contoh: true,
    klaster: { ...tim.klaster, saintek: [{ prodi: '[Prodi]' }] },
  })
  const { siap, butir } = await getKesiapanRilis(kini)
  expect(siap).toBe(false)
  expect(butir[0]).toMatchObject({ siap: false, catatan: expect.stringContaining('Tim') })
  expect(butir[1]).toMatchObject({
    siap: false,
    catatan: 'Tim: klaster.saintek[0].prodi',
    tautan: '/admin/collections/anggota',
  })
})

test('catatan membatasi lokasi teks di detail program', async () => {
  getProgramBySlug.mockResolvedValue({ tujuan: ['[aa]', '[bb]', '[cc]', '[dd]'] })
  const { butir } = await getKesiapanRilis(kini)
  expect(getProgramBySlug).toHaveBeenCalledWith('air')
  expect(butir[1]).toMatchObject({
    siap: false,
    tautan: '/admin/collections/programs',
    catatan: 'Program Air: tujuan[0], Program Air: tujuan[1], Program Air: tujuan[2], +1 lainnya',
  })
})

test('saran dan tanggal penarikan boleh menyusul', async () => {
  getPengaturan.mockResolvedValue({ ...pengaturan, whatsapp: null, tanggalPenarikan: null })
  const { siap, butir } = await getKesiapanRilis(kini)
  expect(siap).toBe(true)
  expect(butir[8]).toMatchObject({ siap: true, catatan: 'Tanggal penarikan belum diisi.' })
  expect(butir[12]).toMatchObject({
    siap: false,
    catatan: expect.stringContaining('(menunggu izin Humas)'),
  })
})

test('satu butir wajib yang belum siap menghambat rilis', async () => {
  getPengaturan.mockResolvedValue({ ...pengaturan, statusKkn: 'persiapan' })
  const { siap, butir } = await getKesiapanRilis(kini)
  expect(siap).toBe(false)
  expect(butir.filter((b) => !b.siap)).toMatchObject([
    { kunci: 'statusKkn', catatan: expect.stringMatching(/Persiapan.*Di Maratua/) },
  ])
})
