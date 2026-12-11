import type { Metadata } from 'next'
import Image from 'next/image'

import { Bab1Poster } from '@/components/landing/Bab1Poster'
import styles from './page.module.css'

const SOSMED = [
  {
    label: 'Instagram @manguyungmaratua',
    href: 'https://www.instagram.com/manguyungmaratua/',
    utama: true,
  },
  {
    label: 'TikTok @manguyungmaratua',
    href: 'https://www.tiktok.com/@manguyungmaratua',
    utama: false,
  },
]

export const metadata: Metadata = {
  title: { absolute: 'Maratua | Manguyung Maratua 2027' },
  description:
    'Satu pulau atol, dua kampung, satu musim KKN bersama warga. Website lengkap hadir Februari 2027.',
}

export default function SegeraHadir() {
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
        <ul className={styles.sosmed} aria-label="Media sosial">
          {SOSMED.map((s) => (
            <li key={s.href}>
              <a
                className={s.utama ? styles.tombolUtama : styles.tombolTerang}
                href={s.href}
                rel="noopener"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
