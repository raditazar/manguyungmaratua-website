import type { ReactNode } from 'react'

import styles from './KeadaanKosong.module.css'

export function KeadaanKosong({
  judul,
  children,
  aksi,
}: {
  judul: string
  children: ReactNode
  aksi: ReactNode
}) {
  return (
    <section className={styles.kosong} aria-labelledby="judul-kosong">
      <h2 id="judul-kosong" className={styles.judul}>
        {judul}
      </h2>
      <p className={styles.isi}>{children}</p>
      <div className={styles.aksi}>{aksi}</div>
    </section>
  )
}
