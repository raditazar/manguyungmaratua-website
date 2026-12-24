import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import 'lenis/dist/lenis.css'
import '@/styles/tokens.css'
import '@/styles/globals.css'
import { SmoothScroll } from '@/components/SmoothScroll'
import { TransisiHalaman } from '@/components/kerangka/TransisiHalaman'
import { fontBody, fontDisplay } from './fonts'
import { siteUrl } from './siteUrl'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: 'Manguyung Maratua 2027',
    template: '%s | Manguyung Maratua 2027',
  },
  description:
    'Website tim KKN-PPM UGM Manguyung Maratua 2027 di Pulau Maratua, Berau, Kalimantan Timur.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Manguyung Maratua 2027',
  },
}

export const viewport: Viewport = {
  themeColor: '#2E2E66',
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${fontDisplay.variable} ${fontBody.variable}`}>
      <body>
        <SmoothScroll />
        <TransisiHalaman>{children}</TransisiHalaman>
        {/* Skrip analytics hanya ada di Vercel; di luar Vercel permintaannya 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  )
}
