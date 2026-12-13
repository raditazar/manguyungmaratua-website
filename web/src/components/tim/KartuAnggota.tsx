import { FotoGambar } from '@/components/program/FotoGambar'
import type { Anggota, Klaster } from '@/types/contract'
import styles from './KartuAnggota.module.css'

const inisial = (nama: string) =>
  (nama.match(/\p{L}+/gu) ?? [])
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()

// Tanpa klaster berarti kartu DPL: mendatar, avatar sand, peran ditulis di bawah nama.
export function KartuAnggota({ anggota, klaster }: { anggota: Anggota; klaster?: Klaster }) {
  const { nama, prodi, fakultas, foto } = anggota
  return (
    <li className={klaster ? styles.kartu : `${styles.kartu} ${styles.dpl}`} data-klaster={klaster}>
      {foto ? (
        <FotoGambar gambar={foto} className={styles.avatar} sizes="96px" />
      ) : (
        <span className={styles.avatar} aria-hidden="true">
          {inisial(nama)}
        </span>
      )}
      <div className={styles.teks}>
        <p className={styles.nama}>{nama}</p>
        <p className={styles.detail}>
          {klaster
            ? [prodi, fakultas].filter(Boolean).join(' · ')
            : `${fakultas} · Dosen Pembimbing Lapangan`}
        </p>
      </div>
    </li>
  )
}
