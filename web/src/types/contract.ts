export type Klaster = 'saintek' | 'soshum' | 'agro' | 'medika' | 'multidisipliner'
export type StatusKkn = 'persiapan' | 'di-maratua' | 'selesai'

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
