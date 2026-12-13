import type { Metadata } from 'next'

import { JudulSeksi } from '@/components/dasar/JudulSeksi'
import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { FotoGambar } from '@/components/program/FotoGambar'
import { getMitra } from '@/server/mitra'
import { getPengaturan } from '@/server/pengaturan'
import { KeadaanKosong } from '../KeadaanKosong'
import styles from './mitra.module.css'

const PENGANTAR =
  'Program kami berjalan berkat dukungan mitra dan sponsor. Setiap dukungan dipakai untuk program yang dirancang bersama warga.'

export const metadata: Metadata = {
  title: 'Mitra & Sponsor',
  description: PENGANTAR,
  openGraph: { title: 'Mitra & Sponsor Manguyung Maratua 2027', description: PENGANTAR },
}

export default async function MitraPage() {
  const [{ alasan, fotoAlasan, tingkat, kontak, contoh }, { proposalUrl, instagram }] =
    await Promise.all([getMitra(), getPengaturan()])
  const terisi = tingkat.filter((t) => t.mitra.length > 0)
  const unduh = proposalUrl ? (
    <Tombol varian="utama" href={proposalUrl} download>
      Unduh proposal
    </Tombol>
  ) : null

  return (
    <>
      <div className={`wadah ${styles.kepala}`}>
        <PageHeader
          penanda="Mitra & Sponsor"
          judul="Bersama membangun Maratua"
          pengantar={PENGANTAR}
        />
      </div>

      {contoh && <p className={styles.contoh}>Contoh isi, bukan data asli</p>}

      <section className={`wadah ${styles.seksi}`} aria-labelledby="judul-alasan">
        <JudulSeksi id="judul-alasan" ukuran="sedang">
          Kenapa <strong>mendukung</strong>
        </JudulSeksi>
        <div className={fotoAlasan ? styles.alasanFoto : undefined}>
          <ol className={styles.alasan}>
            {alasan.map((a, i) => (
              <li key={a.judul}>
                <span className={styles.nomor} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{a.judul}</h3>
                  <p>{a.isi}</p>
                </div>
              </li>
            ))}
          </ol>
          {fotoAlasan && (
            <FotoGambar
              gambar={fotoAlasan}
              className={styles.foto}
              sizes="(min-width: 64rem) 480px, 100vw"
            />
          )}
        </div>
      </section>

      {terisi.map((t) => (
        <section
          key={t.kunci}
          className={`wadah ${styles.seksi}`}
          aria-labelledby={`tingkat-${t.kunci}`}
        >
          <h2 id={`tingkat-${t.kunci}`} className={styles.labelTingkat}>
            {t.label}
          </h2>
          <ul className={styles.logo} data-tingkat={t.kunci}>
            {t.mitra.map((m) => (
              <li key={m.nama}>
                {m.tautan ? (
                  <a href={m.tautan} rel="noopener" className={styles.slot}>
                    <FotoGambar gambar={m.logo} className={styles.gambarLogo} sizes="240px" />
                  </a>
                ) : (
                  <div className={styles.slot}>
                    <FotoGambar gambar={m.logo} className={styles.gambarLogo} sizes="240px" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {terisi.length === 0 && (
        <div className={`wadah ${styles.seksi}`}>
          <div className={styles.kosong}>
            <KeadaanKosong
              judul="Jadilah mitra pertama kami"
              aksi={
                unduh ?? (
                  <Tombol varian="sekunder" href={instagram.href} rel="noopener">
                    Hubungi lewat Instagram
                  </Tombol>
                )
              }
            >
              Kami sedang membuka kerja sama untuk KKN 2027.
              {proposalUrl ? ' Unduh proposal untuk melihat program dan bentuk dukungan.' : ''}
            </KeadaanKosong>
          </div>
        </div>
      )}

      <section className={`wadah ${styles.seksi} ${styles.akhir}`} aria-labelledby="judul-kontak">
        <div className={styles.kontak}>
          <div>
            <JudulSeksi id="judul-kontak" ukuran="sedang">
              Hubungi Divisi <strong>Sponsorship</strong>
            </JudulSeksi>
            <ul className={styles.saluran}>
              <li>
                <a href={instagram.href} rel="noopener">
                  {instagram.label}
                </a>
              </li>
              {kontak.email && (
                <li>
                  <a href={`mailto:${kontak.email}`}>{kontak.email}</a>
                </li>
              )}
              {kontak.wa && (
                <li>
                  <a href={`https://wa.me/${kontak.wa}`} rel="noopener">
                    WhatsApp +{kontak.wa}
                  </a>
                </li>
              )}
            </ul>
          </div>
          {unduh}
        </div>
      </section>
    </>
  )
}
