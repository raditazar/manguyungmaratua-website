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
export const KLASTER_INTI: readonly Klaster[] = URUTAN_KLASTER.filter(
  (k) => k !== 'multidisipliner',
)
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

export type TabJaga = 'alam' | 'masyarakat' | 'ekonomi'
export type KunciKampung = 'telukHarapan' | 'payungPayung'

export interface FotoGaleri {
  foto: Gambar
  keterangan: string | null
}

export interface PoinProfil {
  judul: string
  isi: string
}

export interface KartuJaga {
  tab: TabJaga
  judul: string
  isi: string
  foto: Gambar | null
  program: { slug: string; nama: string } | null
}

export interface BlokKampung {
  ringkasan: string | null
  foto: Gambar | null
  kalimatWarga: string | null
  pin: { x: number; y: number }
}

export interface LangkahPerjalanan {
  judul: string
  isi: string
}

export interface HalamanMaratua {
  fotoHero: Gambar | null
  kartuHero: { judul: string; isi: string; foto: Gambar | null }
  galeri: FotoGaleri[]
  profil: PoinProfil[]
  fotoProfil: Gambar | null
  jaga: KartuJaga[]
  kampung: Record<KunciKampung, BlokKampung>
  caraKeSana: { dariBerau: LangkahPerjalanan[]; dariLuar: LangkahPerjalanan[] }
  contoh: boolean
}

export const URUTAN_TAB_JAGA: readonly TabJaga[] = ['alam', 'masyarakat', 'ekonomi']
export const LABEL_TAB_JAGA: Record<TabJaga, string> = {
  alam: 'Alam',
  masyarakat: 'Masyarakat',
  ekonomi: 'Ekonomi',
}
export const KAMPUNG_DARI_KUNCI: Record<KunciKampung, Kampung> = {
  telukHarapan: 'teluk-harapan',
  payungPayung: 'payung-payung',
}

export type TingkatMitra = 'utama' | 'pendukung' | 'media'

export interface Anggota {
  nama: string
  prodi: string | null
  fakultas: string
  foto: Gambar | null
}

export interface HalamanTim {
  dpl: Anggota[]
  klaster: Record<Klaster, Anggota[]>
  divisi: string[]
  contoh: boolean
}

export interface Mitra {
  nama: string
  logo: Gambar
  tautan: string | null
}

export interface HalamanMitra {
  alasan: PoinProfil[]
  fotoAlasan: Gambar | null
  tingkat: { kunci: TingkatMitra; label: string; mitra: Mitra[] }[]
  kontak: { email: string | null; wa: string | null }
  contoh: boolean
}

export type KunciMasalah = 'air' | 'sampah' | 'pesisir' | 'sehat' | 'usaha'

export const URUTAN_MASALAH: readonly KunciMasalah[] = [
  'air',
  'sampah',
  'pesisir',
  'sehat',
  'usaha',
]

export interface MasalahLanding {
  kata: string
  kalimat: string
  isi: string
  program: { slug: string; nama: string } | null
}

export interface TeksLanding {
  pemuat: string
  bab1: { judul: string; kalimat: string; ajakan: string }
  bab2: { judul: string; isi: string }
  bab3: { masalah: Record<KunciMasalah, MasalahLanding>; penutup: string }
  bab4: { judul: string; isi: string; klaster: Record<Klaster, { bidang: string; fokus: string }> }
  bab5: { judul: string; isi: string; programUnggulan: string[] }
  bab6: { judul: string; persiapan: string }
  bab7: { kalimat: string }
}

export type TingkatButir = 'wajib' | 'saran'

export interface ButirKesiapan {
  kunci: string
  label: string
  tingkat: TingkatButir
  siap: boolean
  catatan: string | null
  tautan: string
}

export interface KesiapanRilis {
  siap: boolean
  butir: ButirKesiapan[]
}
