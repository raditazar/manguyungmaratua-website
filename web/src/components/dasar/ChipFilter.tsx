import Link from 'next/link'
import type { ReactNode } from 'react'

import styles from './ChipFilter.module.css'

type Dasar = { aktif: boolean; children: ReactNode }

// Chip sebagai tautan dipakai bila filter tersimpan di URL; sebagai tombol bila filter hanya di layar.
type ChipProps =
  | (Dasar & { href: string; onClick?: undefined })
  | (Dasar & { href?: undefined; onClick: () => void })

export function ChipFilter({ aktif, children, href, onClick }: ChipProps) {
  const kelas = `${styles.chip} ${aktif ? styles.aktif : ''}`

  if (href !== undefined) {
    return (
      <Link href={href} className={kelas} aria-current={aktif ? 'true' : undefined} scroll={false}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" className={kelas} aria-pressed={aktif} onClick={onClick}>
      {children}
    </button>
  )
}

export function BarisChip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.baris} role="group" aria-label={label}>
      {children}
    </div>
  )
}
