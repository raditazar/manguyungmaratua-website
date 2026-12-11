import Link from 'next/link'

import { Merek } from './Merek'
import { NAVIGASI_FOOTER } from './navigasi'
import { PilStatus } from './PilStatus'
import styles from './Footer.module.css'

export type TautanFooter = { label: string; href: string }

export function Footer({ labelStatus, sosial }: { labelStatus: string; sosial: TautanFooter[] }) {
  return (
    <footer className={styles.footer}>
      <div className={`wadah ${styles.atas}`}>
        <div className={styles.merek}>
          <Merek ukuran="footer" />
          <p className={styles.tentang}>
            Tim KKN-PPM UGM 2027 di Teluk Harapan dan Payung-Payung, Pulau Maratua, Kalimantan
            Timur.
          </p>
          <PilStatus label={labelStatus} />
        </div>

        <div className={styles.kolom}>
          <nav aria-labelledby="footer-jelajahi">
            <h2 id="footer-jelajahi" className={styles.judulKolom}>
              Jelajahi
            </h2>
            <ul className={styles.daftar}>
              {NAVIGASI_FOOTER.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className={styles.tautan}>
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 id="footer-ikuti" className={styles.judulKolom}>
              Ikuti kami
            </h2>
            <ul className={styles.daftar} aria-labelledby="footer-ikuti">
              {sosial.map((t) => (
                <li key={t.href}>
                  <a href={t.href} className={styles.tautan} rel="noopener">
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className={`wadah ${styles.bawah}`}>
        <p>© 2027 KKN-PPM UGM Manguyung Maratua</p>
        <p>Universitas Gadjah Mada</p>
      </div>
    </footer>
  )
}
