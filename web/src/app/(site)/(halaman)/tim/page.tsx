import type { Metadata } from 'next'

import { ogCadangan } from '@/app/(site)/ogCadangan'
import { JudulSeksi } from '@/components/dasar/JudulSeksi'
import { LABEL_KLASTER } from '@/components/dasar/label'
import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { KartuAnggota } from '@/components/tim/KartuAnggota'
import { getPengaturan } from '@/server/pengaturan'
import { getTim } from '@/server/tim'
import { URUTAN_KLASTER } from '@/types/contract'
import { KeadaanKosong } from '../KeadaanKosong'
import { formatTanggal } from '../tanggal'
import styles from './tim.module.css'

const DESKRIPSI =
  'Manguyung Maratua adalah tim KKN-PPM Universitas Gadjah Mada periode 2027 yang tinggal di Teluk Harapan dan Payung-Payung untuk menjalankan program bersama warga.'

export const metadata: Metadata = {
  title: 'Tim',
  description: DESKRIPSI,
  alternates: { canonical: '/tim' },
  openGraph: { title: 'Tim Manguyung Maratua 2027', description: DESKRIPSI, images: [ogCadangan] },
}

export default async function TimPage() {
  const [{ dpl, klaster, divisi, contoh }, { tanggalPenerjunan, instagram }] = await Promise.all([
    getTim(),
    getPengaturan(),
  ])
  const penerjunan = formatTanggal(tanggalPenerjunan)
  const adaAnggota = dpl.length > 0 || URUTAN_KLASTER.some((k) => klaster[k].length > 0)

  return (
    <>
      <div className={`wadah ${styles.kepala}`}>
        <PageHeader
          penanda="Tim Manguyung 2027"
          judul="Siapa kami"
          pengantar={`Manguyung Maratua adalah tim KKN-PPM Universitas Gadjah Mada periode 2027. Sekitar 30 mahasiswa dari berbagai fakultas tinggal di Teluk Harapan dan Payung-Payung selama 50 hari${penerjunan ? `, mulai ${penerjunan}` : ''}, untuk menjalankan program bersama warga.`}
        />
      </div>

      {contoh && <p className={styles.contoh}>Contoh isi, bukan data asli</p>}

      {dpl.length > 0 && (
        <section className={`wadah ${styles.seksi}`} aria-labelledby="judul-dpl">
          <JudulSeksi id="judul-dpl" ukuran="sedang">
            Dosen Pembimbing <strong>Lapangan</strong>
          </JudulSeksi>
          <ul className={styles.daftarDpl}>
            {dpl.map((a) => (
              <KartuAnggota key={a.nama} anggota={a} />
            ))}
          </ul>
        </section>
      )}

      {URUTAN_KLASTER.filter((k) => klaster[k].length > 0).map((k) => (
        <section key={k} className={`wadah ${styles.seksi}`} aria-labelledby={`klaster-${k}`}>
          <div className={styles.kepalaKlaster}>
            <h2 id={`klaster-${k}`} className={styles.namaKlaster}>
              {LABEL_KLASTER[k]}
            </h2>
            <p>{klaster[k].length} anggota</p>
          </div>
          <ul className={styles.daftar}>
            {klaster[k].map((a) => (
              <KartuAnggota key={a.nama} anggota={a} klaster={k} />
            ))}
          </ul>
        </section>
      ))}

      {!adaAnggota && (
        <div className="wadah">
          <KeadaanKosong
            judul="Daftar anggota menyusul"
            aksi={
              <Tombol varian="sekunder" href={instagram.href} rel="noopener">
                Ikuti di Instagram
              </Tombol>
            }
          >
            Profil anggota dan dosen pembimbing sedang disiapkan.
          </KeadaanKosong>
        </div>
      )}

      <section className={`wadah ${styles.seksi} ${styles.akhir}`} aria-labelledby="judul-divisi">
        <JudulSeksi id="judul-divisi" ukuran="sedang">
          Struktur <strong>divisi</strong>
        </JudulSeksi>
        <ul className={styles.divisi}>
          {divisi.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>
    </>
  )
}
