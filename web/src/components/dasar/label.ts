// Nilai mengikuti docs/CONTRACT.md. Setelah tipe kontrak tersedia, gunakan tipe dari sana.
export const LABEL_KLASTER = {
  saintek: 'Saintek',
  soshum: 'Soshum',
  agro: 'Agro',
  medika: 'Medika',
  multidisipliner: 'Multidisipliner',
} as const

export const LABEL_STATUS = {
  rencana: 'Rencana',
  persiapan: 'Persiapan',
  berjalan: 'Berjalan',
  selesai: 'Selesai',
} as const

export type KunciKlaster = keyof typeof LABEL_KLASTER
export type KunciStatus = keyof typeof LABEL_STATUS
