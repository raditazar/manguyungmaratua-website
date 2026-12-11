'use client'

import { useState } from 'react'

import { BarisChip, ChipFilter } from '@/components/dasar/ChipFilter'
import { LABEL_KLASTER, type KunciKlaster } from '@/components/dasar/label'

const PILIHAN = ['semua', ...Object.keys(LABEL_KLASTER)] as const

export function DemoChip() {
  const [aktif, setAktif] = useState<string>('semua')

  return (
    <BarisChip label="Saring menurut klaster">
      {PILIHAN.map((p) => (
        <ChipFilter key={p} aktif={aktif === p} onClick={() => setAktif(p)}>
          {p === 'semua' ? 'Semua' : LABEL_KLASTER[p as KunciKlaster]}
        </ChipFilter>
      ))}
    </BarisChip>
  )
}
