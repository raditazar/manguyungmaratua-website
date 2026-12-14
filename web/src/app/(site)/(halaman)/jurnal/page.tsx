import type { Metadata } from 'next'

import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { KeadaanKosong } from '../KeadaanKosong'
import styles from '../halaman.module.css'
import { getPengaturan } from '@/server/pengaturan'
import { formatTanggal } from '../tanggal'

export const metadata: Metadata = {
  title: 'Jurnal',
  robots: { index: false, follow: true },
  description:
    'Catatan harian tim KKN Manguyung Maratua: kegiatan, warga yang kami temui, dan hal yang kami pelajari.',
}

export default async function JurnalPage() {
  const { instagram, tanggalPenerjunan } = await getPengaturan()
  const penerjunan = formatTanggal(tanggalPenerjunan)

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
          <Tombol varian="sekunder" href={instagram.href} rel="noopener">
            Ikuti di Instagram
          </Tombol>
        }
      >
        Cerita pertama terbit setelah penerjunan{penerjunan ? `, ${penerjunan}` : ''}. Sementara
        itu, ikuti {instagram.label.replace('Instagram ', '')}.
      </KeadaanKosong>
    </div>
  )
}
