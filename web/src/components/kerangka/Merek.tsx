import Image from 'next/image'
import { Link } from '@/components/kerangka/TransisiHalaman'

import styles from './Merek.module.css'

export function Merek() {
  return (
    <Link href="/" className={styles.merek}>
      <Image className={styles.logo} src="/logo.svg" width={36} height={36} alt="" unoptimized />
      <span className={styles.wordmark}>Manguyung Maratua</span>
    </Link>
  )
}
