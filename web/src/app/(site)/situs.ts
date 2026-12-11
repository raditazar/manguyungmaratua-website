// Halaman selain beranda baru dibuka untuk publik saat V1 rilis (SITE_LIVE=true di Vercel Production).
// Pratinjau dan lokal selalu terbuka untuk review.
export function situsTerkunci() {
  return process.env.VERCEL_ENV === 'production' && process.env.SITE_LIVE !== 'true'
}

export function produksi() {
  return process.env.VERCEL_ENV === 'production'
}
