import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { KerangkaHalaman } from '@/components/kerangka/KerangkaHalaman'
import { situsTerkunci } from '../situs'

export const metadata: Metadata = situsTerkunci() ? { robots: { index: false, follow: false } } : {}

export default function HalamanLayout({ children }: { children: ReactNode }) {
  if (situsTerkunci()) notFound()

  return <KerangkaHalaman>{children}</KerangkaHalaman>
}
