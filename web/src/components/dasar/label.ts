import type { Klaster } from '@/types/contract'

export const LABEL_KLASTER: Record<Klaster, string> = {
  saintek: 'Saintek',
  soshum: 'Soshum',
  agro: 'Agro',
  medika: 'Medika',
  multidisipliner: 'Multidisipliner',
}

export const LABEL_STATUS = {
  rencana: 'Rencana',
  persiapan: 'Persiapan',
  berjalan: 'Berjalan',
  selesai: 'Selesai',
} as const

export type KunciKlaster = Klaster
// Status program menyusul di kontrak 6.2.
export type KunciStatus = keyof typeof LABEL_STATUS
