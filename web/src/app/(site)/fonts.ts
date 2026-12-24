import { Fraunces, Poppins } from 'next/font/google'

// Fraunces menggantikan Reikna sampai font judul final dipilih (DESIGN.md bagian 3).
export const fontDisplay = Fraunces({
  subsets: ['latin'],
  variable: '--font-display-face',
  display: 'swap',
})

export const fontBody = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body-face',
  display: 'swap',
})

// Judul /maratua: Poppins tipis dan tebal. Hanya dipasang di halaman itu, jadi berkasnya tidak dimuat halaman lain.
export const fontJudul = Poppins({
  subsets: ['latin'],
  weight: ['300', '800'],
  variable: '--font-judul-face',
  display: 'swap',
})
