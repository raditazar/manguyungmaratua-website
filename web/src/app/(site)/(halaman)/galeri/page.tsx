import type { Metadata } from 'next'

import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { KeadaanKosong } from '../KeadaanKosong'
import styles from '../halaman.module.css'
import { pengaturanSementara } from '../pengaturanSementara'

export const metadata: Metadata = {
  title: 'Galeri',
  description: 'Foto kegiatan tim KKN Manguyung Maratua, dikelompokkan per minggu selama KKN.',
}

export default function GaleriPage() {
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
          <Tombol varian="sekunder" href={pengaturanSementara.instagram.href} rel="noopener">
            Buka Instagram @manguyungmaratua
          </Tombol>
        }
      >
        Album diunggah setiap minggu selama KKN, mulai 18 Juni 2027. Sementara itu, lihat foto
        harian di Instagram.
      </KeadaanKosong>
    </div>
  )
}
