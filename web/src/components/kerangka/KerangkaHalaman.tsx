import type { ReactNode } from 'react'

import { getPengaturan } from '@/server/pengaturan'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

// Navbar dan footer bersama untuk grup halaman dan halaman 404.
export async function KerangkaHalaman({ children }: { children: ReactNode }) {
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
