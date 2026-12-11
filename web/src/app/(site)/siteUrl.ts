function toUrl(value: string | undefined): URL | null {
  const cleaned = value
    ?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\/+$/, '')
  if (!cleaned) return null
  try {
    return new URL(/^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`)
  } catch {
    return null
  }
}

// Nilai env yang ditulis tanpa "https://" atau dengan spasi tidak boleh menggagalkan build.
export const siteUrl: URL =
  toUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
  toUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  new URL('http://localhost:3000')
