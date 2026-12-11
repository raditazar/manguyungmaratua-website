export type Klaster = 'saintek' | 'soshum' | 'agro' | 'medika' | 'multidisipliner'
export type StatusKkn = 'persiapan' | 'di-maratua' | 'selesai'

export type Kampung = 'teluk-harapan' | 'payung-payung'
export type StatusProgram = 'rencana' | 'persiapan' | 'berjalan' | 'selesai'

export const URUTAN_KLASTER: readonly Klaster[] = [
  'saintek',
  'soshum',
  'agro',
  'medika',
  'multidisipliner',
]
export const LABEL_KAMPUNG: Record<Kampung, string> = {
  'teluk-harapan': 'Teluk Harapan',
  'payung-payung': 'Payung-Payung',
}

export interface ProgramRingkas {
  slug: string
  nama: string
  subjudul: string
  klaster: Klaster
  kampung: Kampung[]
  status: StatusProgram
  foto: Gambar | null
  contoh: boolean
}

export interface ProgramDetail extends ProgramRingkas {
  kenapa: string | null
  tujuan: string[]
  kegiatan: string[]
  bersamaSiapa: string | null
  waktu: string | null
}

export interface TautanSosial {
  label: string
  href: string
}

export interface Pengaturan {
  statusKkn: StatusKkn
  labelStatus: string
  tanggalPenerjunan: string | null
  tanggalPenarikan: string | null
  instagram: TautanSosial
  tiktok: TautanSosial
  whatsapp: TautanSosial | null
  email: TautanSosial | null
  proposalUrl: string | null
}

export interface UkuranGambar {
  url: string
  width: number
  height: number
}

export interface Gambar {
  url: string
  alt: string
  width: number
  height: number
  keterangan: string | null
  ukuran: Partial<Record<'hp' | 'desktop' | 'og', UkuranGambar>>
}
