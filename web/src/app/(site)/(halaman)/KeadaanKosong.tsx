import type { ReactNode } from 'react'

import styles from './KeadaanKosong.module.css'

export function KeadaanKosong({
  judul,
  children,
  aksi,
  tingkat: Judul = 'h2',
}: {
  judul: string
  children: ReactNode
  aksi: ReactNode
  tingkat?: 'h2' | 'h3'
}) {
  return (
    <section className={styles.kosong} aria-labelledby="judul-kosong">
      <Judul id="judul-kosong" className={styles.judul}>
        {judul}
      </Judul>
      <p className={styles.isi}>{children}</p>
      <div className={styles.aksi}>{aksi}</div>
    </section>
  )
}
