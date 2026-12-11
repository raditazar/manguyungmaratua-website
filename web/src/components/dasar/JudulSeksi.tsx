import type { ReactNode } from 'react'

import styles from './JudulSeksi.module.css'

// Kata kunci ditandai <strong> oleh pemanggil, contoh: Setiap sudut punya <strong>cerita</strong>.
export function JudulSeksi({
  as: Tag = 'h2',
  id,
  children,
}: {
  as?: 'h2' | 'h3'
  id?: string
  children: ReactNode
}) {
  return (
    <Tag id={id} className={styles.judul}>
      {children}
    </Tag>
  )
}
