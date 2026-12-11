import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Footer } from '@/components/kerangka/Footer'
import { Navbar } from '@/components/kerangka/Navbar'
import { situsTerkunci } from '../situs'
import { pengaturanSementara } from './pengaturanSementara'

export const metadata: Metadata = situsTerkunci() ? { robots: { index: false, follow: false } } : {}

export default function HalamanLayout({ children }: { children: ReactNode }) {
  if (situsTerkunci()) notFound()

  const pengaturan = pengaturanSementara

  return (
    <>
      <a className="lewati" href="#isi">
        Lewati ke isi
      </a>
      <Navbar proposalUrl={pengaturan.proposalUrl} />
      <main id="isi">{children}</main>
      <Footer labelStatus={pengaturan.labelStatus} sosial={pengaturan.sosial} />
    </>
  )
}
