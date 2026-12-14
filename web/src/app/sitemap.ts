import type { MetadataRoute } from 'next'

import { siteUrl } from './(site)/siteUrl'
import { situsTerkunci } from './(site)/situs'
import { getProgramList } from '@/server/program'

export const revalidate = 3600

// Jurnal dan Galeri baru masuk saat V2 berisi konten.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => ({ url: new URL(path, siteUrl).href })
  if (situsTerkunci()) return [url('/')]
  const program = await getProgramList()
  return [
    ...['/', '/maratua', '/program', '/tim', '/mitra'].map(url),
    ...program.map((p) => url(`/program/${p.slug}`)),
  ]
}
