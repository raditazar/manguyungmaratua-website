import type { ReactNode } from 'react'

import styles from './PageHeader.module.css'

export function PageHeader({
  penanda,
  judul,
  pengantar,
}: {
  penanda?: string
  judul: string
  pengantar?: ReactNode
}) {
  return (
    <header className={styles.kepala}>
      {penanda ? <p className={styles.penanda}>{penanda}</p> : null}
      <h1 className={styles.judul}>{judul}</h1>
      {pengantar ? <p className={styles.pengantar}>{pengantar}</p> : null}
    </header>
  )
}
