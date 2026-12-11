import { expect, it } from 'vitest'
import { pastikanBukanProduksi } from '../../scripts/seed-contoh'
it('menolak seed pada produksi sebelum membuka database', () => {
  expect(() => pastikanBukanProduksi({ VERCEL_ENV: 'production', NODE_ENV: 'test' })).toThrow(
    /produksi/,
  )
  expect(() => pastikanBukanProduksi({ NODE_ENV: 'production' })).toThrow(/produksi/)
  expect(() =>
    pastikanBukanProduksi({ VERCEL_ENV: 'preview', NODE_ENV: 'development' }),
  ).not.toThrow()
})
