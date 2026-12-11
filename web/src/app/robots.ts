import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const produksi = process.env.VERCEL_ENV === 'production'

  return {
    rules: produksi
      ? { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }
      : { userAgent: '*', disallow: '/' },
  }
}
