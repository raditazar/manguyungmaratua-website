import type { Metadata } from 'next'
import Image from 'next/image'

import { Bab1Poster } from '@/components/landing/Bab1Poster'
import { getPengaturan } from '@/server/pengaturan'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: { absolute: 'Maratua | Manguyung Maratua 2027' },
  description:
    'Satu pulau atol, dua kampung, satu musim KKN bersama warga. Website lengkap hadir Februari 2027.',
}

export default async function SegeraHadir() {
  const { instagram, tiktok, proposalUrl } = await getPengaturan()
  // Tombol oranye untuk aksi terpenting: proposal bila sudah diunggah, selain itu Instagram.
  const tautan = [
    ...(proposalUrl ? [{ label: 'Unduh proposal', href: proposalUrl, unduh: true }] : []),
    { label: instagram.label, href: instagram.href, unduh: false },
    { label: tiktok.label, href: tiktok.href, unduh: false },
  ]

  return (
    <div className={styles.layar}>
      <Bab1Poster />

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
