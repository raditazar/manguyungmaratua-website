import type { Metadata } from 'next'

import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { KeadaanKosong } from '../KeadaanKosong'
import styles from '../halaman.module.css'
import { getPengaturan } from '@/server/pengaturan'
import { formatTanggal } from '../tanggal'

export const metadata: Metadata = {
  title: 'Galeri',
  robots: { index: false, follow: true },
  description: 'Foto kegiatan tim KKN Manguyung Maratua, dikelompokkan per minggu selama KKN.',
}

export default async function GaleriPage() {
  const { instagram, tanggalPenerjunan } = await getPengaturan()
  const penerjunan = formatTanggal(tanggalPenerjunan)

  return (
    <div className="wadah">
      <div className={styles.kepala}>
        <PageHeader
          penanda="Galeri"
          judul="Maratua dalam foto"
          pengantar="Foto kegiatan tim, dikelompokkan per minggu selama KKN."
        />
      </div>
      <KeadaanKosong
        judul="Foto pertama menyusul"
        aksi={
          <Tombol varian="sekunder" href={instagram.href} rel="noopener">
            Buka {instagram.label}
          </Tombol>
        }
      >
        Album diunggah setiap minggu selama KKN{penerjunan ? `, mulai ${penerjunan}` : ''}.
        Sementara itu, lihat foto harian di Instagram.
      </KeadaanKosong>
    </div>
  )
}
