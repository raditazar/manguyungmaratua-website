import type { Metadata } from 'next'
import Image from 'next/image'

import { Footer } from '@/components/kerangka/Footer'
import { Navbar } from '@/components/kerangka/Navbar'
import { Landing } from '@/components/landing/Landing'
import { PosterBab } from '@/components/landing/PosterBab'
import { SkripTirai } from '@/components/landing/Tirai'
import { getTeksLanding } from '@/server/landing'
import { getMaratua } from '@/server/maratua'
import { getMitra } from '@/server/mitra'
import { getPengaturan } from '@/server/pengaturan'
import { getProgramList } from '@/server/program'
import { getTim } from '@/server/tim'
import styles from './page.module.css'
import { siteUrl } from './siteUrl'
import { situsTerkunci } from './situs'

// Penanda "Sekarang di sini" Bab 6 bergantung pada tanggal hari ini.
export const revalidate = 3600

export function generateMetadata(): Metadata {
  if (situsTerkunci()) {
    return {
      title: { absolute: 'Maratua | Manguyung Maratua 2027' },
      description:
        'Satu pulau atol, dua kampung, satu musim KKN bersama warga. Website lengkap hadir Februari 2027.',
    }
  }
  return {
    title: { absolute: 'Manguyung Maratua 2027' },
    description:
      'Satu pulau atol, dua kampung, satu musim KKN bersama warga. Tim KKN-PPM UGM 2027 di Teluk Harapan dan Payung-Payung, Pulau Maratua.',
    alternates: { canonical: '/' },
  }
}

export default async function Beranda() {
  if (situsTerkunci()) return <SegeraHadir />

  const [teks, { kampung }, program, tim, mitra, pengaturan] = await Promise.all([
    getTeksLanding(),
    getMaratua(),
    getProgramList(),
    getTim(),
    getMitra(),
    getPengaturan(),
  ])
  const sosial = [
    pengaturan.instagram,
    pengaturan.tiktok,
    pengaturan.email && { ...pengaturan.email, label: 'Email tim' },
    pengaturan.whatsapp,
  ].filter((t) => t !== null)
  const organisasi = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Manguyung Maratua 2027',
    url: siteUrl.href,
    logo: new URL('/logo.svg', siteUrl).href,
    sameAs: [pengaturan.instagram.href, pengaturan.tiktok.href],
  }

  return (
    <>
      <SkripTirai />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organisasi) }}
      />
      <a className="lewati" href="#isi">
        Lewati ke isi
      </a>
      {/* Tombol proposal navbar disembunyikan supaya hanya ada satu aksen oranye (DESIGN.md 7.2). */}
      <Navbar proposalUrl={null} />
      <main id="isi">
        <Landing
          mitra={mitra.tingkat.flatMap((t) => t.mitra)}
          teks={teks}
          kampung={kampung}
          program={program}
          tim={tim}
          pengaturan={pengaturan}
        />
      </main>
      <Footer menyatu labelStatus={pengaturan.labelStatus} sosial={sosial} />
    </>
  )
}

async function SegeraHadir() {
  const { instagram, tiktok, proposalUrl } = await getPengaturan()
  // Tombol oranye untuk aksi terpenting: proposal bila sudah diunggah, selain itu Instagram.
  const tautan = [
    ...(proposalUrl ? [{ label: 'Unduh proposal', href: proposalUrl, unduh: true }] : []),
    { label: instagram.label, href: instagram.href, unduh: false },
    { label: tiktok.label, href: tiktok.href, unduh: false },
  ]

  return (
    <div className={styles.layar}>
      <PosterBab bab={1} prioritas />

      <header className={styles.kepala}>
        <Image
          className={styles.logo}
          src="/logo.svg"
          width={40}
          height={40}
          alt=""
          unoptimized
          priority
        />
        <span className={styles.wordmark}>Manguyung Maratua</span>
      </header>

      <main className={styles.isi}>
        <h1 className={styles.judul}>Maratua</h1>
        <p className={styles.kalimat}>
          Satu pulau atol, dua kampung, satu musim KKN bersama warga.
        </p>
        <p className={styles.kabar}>
          Website lengkap hadir Februari 2027. Sementara itu, ikuti kami di Instagram dan TikTok
          @manguyungmaratua.
        </p>
      </main>

      <footer className={styles.kaki}>
        <ul className={styles.sosmed} aria-label="Proposal dan media sosial">
          {tautan.map((t, i) => (
            <li key={t.href}>
              <a
                className={i === 0 ? styles.tombolUtama : styles.tombolTerang}
                href={t.href}
                rel="noopener"
                download={t.unduh || undefined}
              >
                {t.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
