import { Link } from '@/components/kerangka/TransisiHalaman'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

import styles from './Tombol.module.css'

type Varian = 'utama' | 'sekunder' | 'teks'

type Dasar = {
  varian?: Varian
  lebar?: boolean
  className?: string
  children: ReactNode
}

type SebagaiTautan = Dasar &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string }

type SebagaiTombol = Dasar &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined }

export type TombolProps = SebagaiTautan | SebagaiTombol

export function Tombol(props: TombolProps) {
  const { varian = 'utama', lebar = false, className, children, ...sisa } = props
  const kelas = [styles.tombol, styles[varian], lebar && styles.lebar, className]
    .filter(Boolean)
    .join(' ')

  if (sisa.href !== undefined) {
    const { href, ...atribut } = sisa as SebagaiTautan
    // Tautan internal lewat next/link supaya prefetch jalan; berkas dan situs luar memakai <a> biasa.
    if (href.startsWith('/') && !('download' in atribut)) {
      return (
        <Link href={href} className={kelas} {...atribut}>
          {children}
        </Link>
      )
    }
    return (
      <a href={href} className={kelas} {...atribut}>
        {children}
      </a>
    )
  }

  const { type = 'button', ...atribut } = sisa as SebagaiTombol
  return (
    <button type={type} className={kelas} {...atribut}>
      {children}
    </button>
  )
}
