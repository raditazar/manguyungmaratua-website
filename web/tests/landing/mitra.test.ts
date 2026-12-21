import { it, expect, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LogoMitra } from '@/components/landing/Landing'
vi.mock('@/server/program', () => ({}))
it.each([0, 1, 6, 8])('menampilkan prioritas CMS untuk %i mitra', (jumlah) => {
  const mitra = Array.from({ length: jumlah }, (_, i) => ({
    nama: 'Mitra ' + i,
    tautan: null,
    logo: {
      url: '/logo.svg',
      alt: 'Logo ' + i,
      width: 100,
      height: 50,
      keterangan: null,
      ukuran: {},
    },
  }))
  const html = renderToStaticMarkup(createElement(LogoMitra, { mitra }))
  expect(html.match(/<img /g) ?? []).toHaveLength(Math.min(6, jumlah))
  expect(html.includes('href="/mitra"')).toBe(jumlah > 0)
  expect([...html.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1])).toEqual(
    mitra.slice(0, 6).map((m) => m.nama),
  )
})
