'use client'

import { Tombol } from '@/components/dasar/Tombol'
import styles from '../program/(daftar)/status.module.css'

export default function GalatMitra({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className={`wadah ${styles.galat}`} aria-labelledby="judul-galat">
      <h1 id="judul-galat" className={styles.judulGalat}>
        Halaman Mitra &amp; Sponsor belum bisa dimuat
      </h1>
      <p>Sinyal mungkin sedang lemah. Periksa koneksi internet, lalu coba lagi.</p>
      <Tombol varian="sekunder" onClick={() => reset()}>
        Coba lagi
      </Tombol>
    </section>
  )
}
