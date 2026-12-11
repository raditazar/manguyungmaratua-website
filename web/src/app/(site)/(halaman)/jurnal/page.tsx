import type { Metadata } from 'next'

import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { KeadaanKosong } from '../KeadaanKosong'
import styles from '../halaman.module.css'
import { pengaturanSementara } from '../pengaturanSementara'

export const metadata: Metadata = {
  title: 'Jurnal',
  description:
    'Catatan harian tim KKN Manguyung Maratua: kegiatan, warga yang kami temui, dan hal yang kami pelajari.',
}

export default function JurnalPage() {
  return (
    <div className="wadah">
      <div className={styles.kepala}>
        <PageHeader
          penanda="Jurnal"
          judul="Cerita dari Maratua"
          pengantar="Catatan harian tim selama KKN: kegiatan, warga yang kami temui, dan hal yang kami pelajari."
        />
      </div>
      <KeadaanKosong
        judul="Jurnal dimulai saat KKN"
        aksi={
          <Tombol varian="sekunder" href={pengaturanSementara.instagram.href} rel="noopener">
            Ikuti di Instagram
          </Tombol>
        }
      >
        Cerita pertama terbit setelah penerjunan, 18 Juni 2027. Sementara itu, ikuti
        @manguyungmaratua.
      </KeadaanKosong>
    </div>
  )
}
