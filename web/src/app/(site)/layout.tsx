import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import 'lenis/dist/lenis.css'
import '@/styles/tokens.css'
import '@/styles/globals.css'
import { SmoothScroll } from '@/components/SmoothScroll'
import { fontBody, fontDisplay } from './fonts'

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (productionHost ? `https://${productionHost}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
        {children}
      </body>
    </html>
  )
}
