import { beforeEach, describe, expect, it, vi } from 'vitest'

const { findGlobal, cache } = vi.hoisted(() => ({
  findGlobal: vi.fn(),
  cache: vi.fn((fn: () => Promise<unknown>) => fn),
}))
vi.mock('@payload-config', () => ({ default: Promise.resolve({}) }))
vi.mock('payload', () => ({ getPayload: vi.fn(async () => ({ findGlobal })) }))
vi.mock('next/cache', () => ({ unstable_cache: cache, revalidateTag: vi.fn() }))

import { getPengaturan } from '@/server/pengaturan'

beforeEach(() => {
  findGlobal.mockReset()
})

describe('getPengaturan', () => {
  it('memakai nilai bawaan saat global belum disimpan dan cache bertag pengaturan', async () => {
    findGlobal.mockResolvedValue({})
    expect(await getPengaturan()).toEqual({
      statusKkn: 'persiapan',
      labelStatus: 'Persiapan KKN · Penerjunan 18 Juni 2027',
      tanggalPenerjunan: '2027-06-18T00:00:00.000Z',
      tanggalPenarikan: null,
      instagram: {
        label: 'Instagram @manguyungmaratua',
        href: 'https://www.instagram.com/manguyungmaratua/',
      },
      tiktok: {
        label: 'TikTok @manguyungmaratua',
        href: 'https://www.tiktok.com/@manguyungmaratua',
      },
      whatsapp: null,
      email: null,
      proposalUrl: null,
    })
    expect(cache).toHaveBeenCalledWith(expect.any(Function), ['pengaturan', expect.any(String)], {
      tags: ['pengaturan'],
    })
    expect(findGlobal).toHaveBeenCalledWith({ slug: 'pengaturan', depth: 1, overrideAccess: false })
  })

  it.each([
    [{ statusKkn: 'persiapan', tanggalPenerjunan: null }, 'Persiapan KKN'],
    [
      { statusKkn: 'persiapan', tanggalPenerjunan: '2027-06-17T20:00:00Z' },
      'Persiapan KKN · Penerjunan 18 Juni 2027',
    ],
    [{ statusKkn: 'di-maratua' }, 'Sedang di Maratua'],
    [
      { statusKkn: 'di-maratua', tanggalPenarikan: '2027-08-06T20:00:00Z' },
      'Sedang di Maratua · sampai 7 Agustus 2027',
    ],
    [{ statusKkn: 'selesai' }, 'KKN selesai'],
  ])('membentuk label %j dalam zona Asia/Makassar', async (data, labelStatus) => {
    findGlobal.mockResolvedValue(data)
    expect((await getPengaturan()).labelStatus).toBe(labelStatus)
  })

  it('membentuk URL sosial dan proposal dari relasi yang dipopulasi', async () => {
    findGlobal.mockResolvedValue({
      instagram: 'tim.maratua',
      tiktok: 'tim_maratua',
      whatsapp: '628123456789',
      email: 'tim@example.com',
      proposal: { id: 1, url: 'https://contoh.com/proposal.pdf' },
    })
    expect(await getPengaturan()).toMatchObject({
      instagram: { href: 'https://www.instagram.com/tim.maratua/' },
      tiktok: { href: 'https://www.tiktok.com/@tim_maratua' },
      whatsapp: { href: 'https://wa.me/628123456789' },
      email: { href: 'mailto:tim@example.com' },
      proposalUrl: 'https://contoh.com/proposal.pdf',
    })
  })

  it('kontak kosong dan relasi tanpa URL menjadi null', async () => {
    findGlobal.mockResolvedValue({ whatsapp: '', email: '', proposal: 1 })
    expect(await getPengaturan()).toMatchObject({ whatsapp: null, email: null, proposalUrl: null })
  })

  it('kegagalan database diteruskan, bukan disamarkan sebagai nilai bawaan', async () => {
    findGlobal.mockRejectedValue(new Error('Koneksi terputus'))
    await expect(getPengaturan()).rejects.toThrow('Koneksi terputus')
  })
})
