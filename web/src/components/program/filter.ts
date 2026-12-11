import type { Kampung, Klaster, ProgramRingkas, StatusProgram } from '@/types/contract'
import { LABEL_KAMPUNG, URUTAN_KLASTER } from '@/types/contract'
import { LABEL_STATUS } from '@/components/dasar/label'

export type FilterProgram = {
  klaster: Klaster | null
  kampung: Kampung | null
  status: StatusProgram | null
}

export const TANPA_FILTER: FilterProgram = { klaster: null, kampung: null, status: null }

const pilih = <T extends string>(nilai: string | null, daftar: readonly T[]): T | null =>
  nilai && (daftar as readonly string[]).includes(nilai) ? (nilai as T) : null

// Nilai URL yang tidak dikenal diabaikan, bukan menghasilkan daftar kosong.
export function bacaFilter(params: { get(nama: string): string | null }): FilterProgram {
  return {
    klaster: pilih(params.get('klaster'), URUTAN_KLASTER),
    kampung: pilih(params.get('kampung'), Object.keys(LABEL_KAMPUNG) as Kampung[]),
    status: pilih(params.get('status'), Object.keys(LABEL_STATUS) as StatusProgram[]),
  }
}

export function keQuery(filter: FilterProgram) {
  const q = new URLSearchParams()
  if (filter.klaster) q.set('klaster', filter.klaster)
  if (filter.kampung) q.set('kampung', filter.kampung)
  if (filter.status) q.set('status', filter.status)
  return q.toString()
}

export function saring(program: ProgramRingkas[], filter: FilterProgram) {
  return program.filter(
    (p) =>
      (!filter.klaster || p.klaster === filter.klaster) &&
      (!filter.kampung || p.kampung.includes(filter.kampung)) &&
      (!filter.status || p.status === filter.status),
  )
}
