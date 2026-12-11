import { describe, expect, it } from 'vitest'

import type { Media } from '@/lib/cms/payload-types'
import { toGambar } from '@/server/gambar'

const media: Media = {
  id: 1,
  alt: 'Pantai Maratua',
  url: '/media/pantai.webp',
  width: 2400,
  height: 1600,
  createdAt: '2026-12-12T00:00:00Z',
  updatedAt: '2026-12-12T00:00:00Z',
}

describe('toGambar', () => {
  it('memetakan ukuran lengkap dan mengabaikan ukuran kosong', () => {
    expect(
      toGambar({
        ...media,
        sizes: {
          hp: { url: '/media/hp.webp', width: 828, height: 552 },
          desktop: { url: null, width: null, height: null },
        },
      }),
    ).toEqual({
      url: media.url,
      alt: media.alt,
      width: 2400,
      height: 1600,
      keterangan: null,
      ukuran: { hp: { url: '/media/hp.webp', width: 828, height: 552 } },
    })
  })

  it('menolak dokumen tanpa URL atau dimensi', () => {
    expect(() => toGambar({ ...media, url: null })).toThrow()
    expect(() => toGambar({ ...media, width: null })).toThrow()
  })
})
