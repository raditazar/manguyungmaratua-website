import Link from 'next/link'

import { FotoGambar } from '@/components/program/FotoGambar'
import type { HalamanMitra } from '@/types/contract'
import { Merek } from './Merek'
import { NAVIGASI_FOOTER } from './navigasi'
import { PilStatus } from './PilStatus'
import styles from './Footer.module.css'

export type TautanFooter = { label: string; href: string }

type Mitra = HalamanMitra['tingkat'][number]['mitra'][number]

export function Footer({
  labelStatus,
  sosial,
  menyatu = false,
  mitra = [],
}: {
  labelStatus: string
  sosial: TautanFooter[]
  /** Landing: footer menjadi air gelap di bawah dermaga Bab 7, jadi nama tim tidak diulang. */
  menyatu?: boolean
  mitra?: Mitra[]
}) {
  return (
    <footer className={styles.footer} data-menyatu={menyatu || undefined}>
      {mitra.length > 0 ? (
        <section className={`wadah ${styles.mitra}`} aria-labelledby="footer-mitra">
          <h2 id="footer-mitra" className={styles.judulMitra}>
            Mitra dan sponsor
          </h2>
          <ul className={styles.logo}>
            {mitra.map((m) => {
              const logo = (
                <FotoGambar gambar={m.logo} className={styles.gambarLogo} sizes="200px" />
              )
              return (
                <li key={m.nama}>
                  {m.tautan ? (
                    <a href={m.tautan} rel="noopener">
                      {logo}
                    </a>
                  ) : (
                    logo
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}
      <div className={`wadah ${styles.atas}`}>
        <div className={styles.merek}>
          {menyatu ? <p className={styles.status}>{labelStatus}</p> : <Merek ukuran="footer" />}
          <p className={styles.tentang}>
            Tim KKN-PPM UGM 2027 di Teluk Harapan dan Payung-Payung, Pulau Maratua, Kalimantan
            Timur.
          </p>
          {menyatu ? null : <PilStatus label={labelStatus} />}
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
