import type { Klaster, StatusProgram } from '@/types/contract'

export const LABEL_KLASTER: Record<Klaster, string> = {
  saintek: 'Saintek',
  soshum: 'Soshum',
  agro: 'Agro',
  medika: 'Medika',
  multidisipliner: 'Multidisipliner',
}

export const LABEL_STATUS: Record<StatusProgram, string> = {
  rencana: 'Rencana',
  persiapan: 'Persiapan',
  berjalan: 'Berjalan',
  selesai: 'Selesai',
}

export type KunciKlaster = Klaster
export type KunciStatus = StatusProgram
