import { PageHeader } from '@/components/dasar/PageHeader'
import styles from './status.module.css'

export default function MemuatProgram() {
  return (
    <div className={`wadah ${styles.layar}`} aria-busy="true">
      <PageHeader penanda="Program kerja 2027" judul="Yang kami kerjakan di Maratua" />
      <p className={styles.teks} role="status">
        Memuat program…
      </p>
      <div className={styles.kerangka} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}
