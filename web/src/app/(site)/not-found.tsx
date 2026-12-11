import type { Metadata } from 'next'

import { Tombol } from '@/components/dasar/Tombol'
import { KerangkaHalaman } from '@/components/kerangka/KerangkaHalaman'
import { situsTerkunci } from './situs'
import styles from './not-found.module.css'

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan',
  robots: { index: false, follow: false },
}

function Isi({ terkunci }: { terkunci: boolean }) {
  return (
    <section className={`wadah ${styles.isi}`} aria-labelledby="judul-404">
      <p className={styles.penanda}>Halaman tidak ditemukan</p>
      <h1 id="judul-404" className={styles.judul}>
        Program atau cerita ini mungkin sudah dipindah
      </h1>
      <p className={styles.teks}>
        Tautannya bisa jadi salah ketik, atau isinya sudah diganti oleh tim.
      </p>
      <div className={styles.aksi}>
        {terkunci ? null : (
          <Tombol varian="utama" href="/program">
            Lihat semua program
          </Tombol>
        )}
        <Tombol varian="teks" href="/">
          Kembali ke beranda
        </Tombol>
      </div>
    </section>
  )
}

export default function TidakDitemukan() {
  // Sebelum V1 rilis, 404 tidak menautkan ke halaman yang masih dikunci.
  if (situsTerkunci()) {
    return (
      <main className={styles.polos}>
        <Isi terkunci />
      </main>
    )
  }

  return (
    <KerangkaHalaman>
      <Isi terkunci={false} />
    </KerangkaHalaman>
  )
}
