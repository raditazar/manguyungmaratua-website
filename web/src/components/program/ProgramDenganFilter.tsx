'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import type { ProgramRingkas } from '@/types/contract'
import { bacaFilter, keQuery, type FilterProgram } from './filter'
import { TampilanProgram } from './TampilanProgram'

// Filter tersimpan di URL supaya bisa dibagikan dan bertahan saat halaman dimuat ulang.
export function ProgramDenganFilter({ program }: { program: ProgramRingkas[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const ubah = (filter: FilterProgram) => {
    const query = keQuery(filter)
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return <TampilanProgram program={program} filter={bacaFilter(params)} onUbah={ubah} />
}
