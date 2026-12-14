import type { MetadataRoute } from 'next'

import { siteUrl } from './(site)/siteUrl'

export default function robots(): MetadataRoute.Robots {
  const produksi = process.env.VERCEL_ENV === 'production'

  return {
    rules: produksi
      ? { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }
      : { userAgent: '*', disallow: '/' },
    sitemap: new URL('/sitemap.xml', siteUrl).href,
  }
}
