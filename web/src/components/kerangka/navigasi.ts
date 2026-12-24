export type TautanNavigasi = { label: string; href: string }

// Urutan mengikuti navbar di pen.dev (page 00, Navbar Desktop).
export const NAVIGASI: TautanNavigasi[] = [
  { label: 'Maratua', href: '/maratua' },
  { label: 'Program', href: '/program' },
  { label: 'Jurnal', href: '/jurnal' },
  { label: 'Galeri', href: '/galeri' },
  { label: 'Tim', href: '/tim' },
  { label: 'Mitra & Sponsor', href: '/mitra' },
]

// Footer pen.dev tidak memuat Galeri.
export const NAVIGASI_FOOTER = NAVIGASI.filter((t) => t.href !== '/galeri')

export function sedangAktif(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

// Halaman berhero foto penuh: navbar berteks putih di atas foto sampai hero lewat.
const POLA_HERO = [/^\/program\/[^/]+$/, /^\/maratua$/]

export function punyaHero(pathname: string) {
  return POLA_HERO.some((p) => p.test(pathname))
}
