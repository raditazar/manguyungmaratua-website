import Image from 'next/image'
import { Link } from '@/components/kerangka/TransisiHalaman'

import styles from './Merek.module.css'

export function Merek({ ukuran = 'navbar' }: { ukuran?: 'navbar' | 'footer' }) {
  const sisi = ukuran === 'footer' ? 48 : 36
  return (
    <Link href="/" className={`${styles.merek} ${styles[ukuran]}`}>
      <Image
        className={styles.logo}
        src="/logo.svg"
        width={sisi}
        height={sisi}
        alt=""
        unoptimized
      />
      <span className={styles.wordmark}>Manguyung Maratua</span>
    </Link>
  )
}
