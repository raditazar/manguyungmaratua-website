import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BadgeStatus } from '@/components/dasar/BadgeStatus'
import { JudulSeksi } from '@/components/dasar/JudulSeksi'
import {
  LABEL_KLASTER,
  LABEL_STATUS,
  type KunciKlaster,
  type KunciStatus,
} from '@/components/dasar/label'
import { PageHeader } from '@/components/dasar/PageHeader'
import { TagKlaster } from '@/components/dasar/TagKlaster'
import { Tombol } from '@/components/dasar/Tombol'
import { PilStatus } from '@/components/kerangka/PilStatus'
import { AnimasiMinMar } from '@/components/kerangka/TransisiHalaman'
import { produksi } from '../../../situs'
import { DemoChip } from './DemoChip'
import styles from './komponen.module.css'

export const metadata: Metadata = {
  title: 'Katalog komponen',
  robots: { index: false, follow: false },
}

const KLASTER = Object.keys(LABEL_KLASTER) as KunciKlaster[]
const STATUS = Object.keys(LABEL_STATUS) as KunciStatus[]

export default function KatalogKomponen() {
  // Katalog hanya untuk review tim di pratinjau dan lokal.
  if (produksi()) notFound()

  return (
    <div className={`wadah ${styles.katalog}`}>
      <PageHeader
        penanda="Page 00"
        judul="Katalog komponen"
        pengantar="Komponen dasar dari Style Guide pen.dev, dipakai ulang di semua halaman."
      />

      <section className={styles.blok} aria-labelledby="k-tombol">
        <h2 id="k-tombol" className={styles.label}>
          Tombol
        </h2>
        <div className={styles.baris}>
          <Tombol varian="utama" href="#k-tombol">
            Unduh proposal
          </Tombol>
          <Tombol varian="sekunder" href="/jurnal">
            Lihat jurnal
          </Tombol>
          <Tombol varian="teks" href="/galeri">
            Buka galeri
          </Tombol>
          <Tombol varian="utama" disabled>
            Tidak aktif
          </Tombol>
        </div>
      </section>

      <section className={styles.blok} aria-labelledby="k-minmar">
        <h2 id="k-minmar" className={styles.label}>
          Transisi halaman · MinMar
        </h2>
        <AnimasiMinMar tujuan="/galeri" />
      </section>

      <section className={styles.blok} aria-labelledby="k-klaster">
        <h2 id="k-klaster" className={styles.label}>
          Tag klaster
        </h2>
        <div className={styles.baris}>
          {KLASTER.map((k) => (
            <TagKlaster key={k} klaster={k} />
          ))}
        </div>
      </section>

      <section className={styles.blok} aria-labelledby="k-status">
        <h2 id="k-status" className={styles.label}>
          Badge status
        </h2>
        <div className={styles.baris}>
          {STATUS.map((s) => (
            <BadgeStatus key={s} status={s} />
          ))}
        </div>
      </section>

      <section className={styles.blok} aria-labelledby="k-chip">
        <h2 id="k-chip" className={styles.label}>
          Chip filter
        </h2>
        <DemoChip />
      </section>

      <section className={styles.blok} aria-labelledby="k-judul">
        <h2 id="k-judul" className={styles.label}>
          Judul seksi
        </h2>
        <JudulSeksi as="h3">
          Setiap sudut punya <strong>cerita</strong>
        </JudulSeksi>
      </section>

      <section className={`${styles.blok} ${styles.gelap}`} aria-labelledby="k-pil">
        <h2 id="k-pil" className={styles.label}>
          Pil status KKN
        </h2>
        <PilStatus label="Persiapan KKN · Penerjunan 18 Juni 2027" />
      </section>
    </div>
  )
}
