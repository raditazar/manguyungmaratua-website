import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Footer } from '@/components/kerangka/Footer'
import { Navbar } from '@/components/kerangka/Navbar'
import { situsTerkunci } from '../situs'
import { getPengaturan } from '@/server/pengaturan'

export const metadata: Metadata = situsTerkunci() ? { robots: { index: false, follow: false } } : {}

export default async function HalamanLayout({ children }: { children: ReactNode }) {
  if (situsTerkunci()) notFound()

  const pengaturan = await getPengaturan()
  // Urutan dan label mengikuti footer pen.dev; email dan WhatsApp hanya tampil bila diisi di admin.
  const sosial = [
    pengaturan.instagram,
    pengaturan.tiktok,
    pengaturan.email && { ...pengaturan.email, label: 'Email tim' },
    pengaturan.whatsapp,
  ].filter((t) => t !== null)

  return (
    <>
      <a className="lewati" href="#isi">
        Lewati ke isi
      </a>
      <Navbar proposalUrl={pengaturan.proposalUrl} />
      <main id="isi">{children}</main>
      <Footer labelStatus={pengaturan.labelStatus} sosial={sosial} />
    </>
  )
}
