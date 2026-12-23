import { URUTAN_KLASTER, type KesiapanRilis, type StatusKkn } from '@/types/contract'
import { getTeksLanding } from './landing'
import { getMaratua } from './maratua'
import { getMitra } from './mitra'
import { getPengaturan } from './pengaturan'
import { getProgramBySlug, getProgramList } from './program'
import { getTim } from './tim'

export function statusDiharapkan(
  penerjunan: string | null,
  penarikan: string | null,
  kini: Date,
): StatusKkn {
  const hari = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Makassar' })
  const sekarang = hari.format(kini)
  if (!penerjunan || sekarang < hari.format(new Date(penerjunan))) return 'persiapan'
  if (penarikan && sekarang > hari.format(new Date(penarikan))) return 'selesai'
  return 'di-maratua'
}

export function cariTeksSementara(data: unknown): string[] {
  if (typeof data === 'string') return /\[[^\]\n]{2,}\]/.test(data) ? [''] : []
  if (!data || typeof data !== 'object' || 'url' in data) return []
  return Object.entries(data).flatMap(([kunci, nilai]) => {
    const awal = Array.isArray(data) ? `[${kunci}]` : kunci
    return cariTeksSementara(nilai).map(
      (path) => awal + (path && !path.startsWith('[') ? '.' : '') + path,
    )
  })
}

export async function getKesiapanRilis(kini: Date = new Date()): Promise<KesiapanRilis> {
  const [pengaturan, maratua, tim, mitra, landing, program] = await Promise.all([
    getPengaturan(),
    getMaratua(),
    getTim(),
    getMitra(),
    getTeksLanding(),
    getProgramList(),
  ])
  const detail = await Promise.all(program.map(({ slug }) => getProgramBySlug(slug)))
  const contoh = []
  if (program.some((p) => p.contoh)) contoh.push('Program')
  if (tim.contoh) contoh.push('Tim')
  if (mitra.contoh) contoh.push('Mitra')
  if (maratua.contoh) contoh.push('Maratua')

  const adminPengaturan = '/admin/globals/pengaturan'
  const adminMaratua = '/admin/globals/maratua'
  const adminTim = '/admin/collections/anggota'
  const adminMitra = '/admin/collections/mitra'
  const adminProgram = '/admin/collections/programs'
  const sumber = [
    ['Pengaturan', pengaturan, adminPengaturan],
    ['Maratua', maratua, adminMaratua],
    ['Tim', tim, adminTim],
    ['Mitra', mitra, adminMitra],
    ['Teks landing', landing, '/admin/globals/teksLanding'],
    ...program.map((p, i) => [`Program ${p.nama}`, detail[i] ?? p, adminProgram] as const),
  ] as const
  const lokasi = sumber.flatMap(([nama, data, tautan]) =>
    cariTeksSementara(data).map((path) => ({ teks: `${nama}: ${path}`, tautan })),
  )
  const ringkasan = lokasi.slice(0, 3).map((l) => l.teks)
  if (lokasi.length > 3) ringkasan.push(`+${lokasi.length - 3} lainnya`)

  const klaster = URUTAN_KLASTER.filter((k) => k !== 'multidisipliner' && !tim.klaster[k].length)
  const kampung = []
  if (!maratua.kampung.telukHarapan.ringkasan?.trim()) kampung.push('Teluk Harapan')
  if (!maratua.kampung.payungPayung.ringkasan?.trim()) kampung.push('Payung-Payung')
  const { tanggalPenerjunan, tanggalPenarikan, statusKkn } = pengaturan
  const harapan = statusDiharapkan(tanggalPenerjunan, tanggalPenarikan, kini)
  const label = { persiapan: 'Persiapan', 'di-maratua': 'Di Maratua', selesai: 'Selesai' }
  const sponsorship = Boolean(mitra.kontak.email || mitra.kontak.wa)
  const adaMitra = mitra.tingkat.some((t) => t.mitra.length > 0)
  const kontak = []
  if (!pengaturan.email) kontak.push('Email')
  if (!pengaturan.whatsapp) kontak.push('WhatsApp (menunggu izin Humas)')

  const butir: KesiapanRilis['butir'] = [
    {
      kunci: 'dataContoh',
      label: 'Data contoh sudah dihapus',
      tingkat: 'wajib',
      siap: !contoh.length,
      catatan: !contoh.length ? null : `Masih ada data contoh di ${contoh.join(', ')}.`,
      tautan: adminProgram,
    },
    {
      kunci: 'teksSementara',
      label: 'Tidak ada teks sementara',
      tingkat: 'wajib',
      siap: !lokasi.length,
      catatan: !lokasi.length ? null : ringkasan.join(', '),
      tautan: lokasi[0]?.tautan ?? adminPengaturan,
    },
    {
      kunci: 'program',
      label: 'Minimal satu program terbit',
      tingkat: 'wajib',
      siap: program.length > 0,
      catatan: program.length ? null : 'Belum ada program terbit.',
      tautan: adminProgram,
    },
    {
      kunci: 'dpl',
      label: 'DPL terisi',
      tingkat: 'wajib',
      siap: tim.dpl.length > 0,
      catatan: tim.dpl.length ? null : 'DPL belum diisi.',
      tautan: adminTim,
    },
    {
      kunci: 'anggotaKlaster',
      label: 'Anggota di setiap klaster',
      tingkat: 'wajib',
      siap: !klaster.length,
      catatan: !klaster.length ? null : `Belum ada anggota di klaster ${klaster.join(', ')}.`,
      tautan: adminTim,
    },
    {
      kunci: 'kampung',
      label: 'Profil dua kampung terisi',
      tingkat: 'wajib',
      siap: !kampung.length,
      catatan: !kampung.length ? null : `Ringkasan ${kampung.join(' dan ')} belum diisi.`,
      tautan: adminMaratua,
    },
    {
      kunci: 'proposal',
      label: 'PDF proposal terunggah',
      tingkat: 'wajib',
      siap: Boolean(pengaturan.proposalUrl),
      catatan: pengaturan.proposalUrl ? null : 'PDF proposal belum diunggah.',
      tautan: adminPengaturan,
    },
    {
      kunci: 'kontakSponsorship',
      label: 'Kontak sponsorship terisi',
      tingkat: 'wajib',
      siap: sponsorship,
      catatan: sponsorship ? null : 'Email atau WhatsApp sponsorship belum diisi.',
      tautan: '/admin/globals/halamanMitra',
    },
    {
      kunci: 'tanggalKkn',
      label: 'Tanggal KKN terisi',
      tingkat: 'wajib',
      siap: Boolean(tanggalPenerjunan),
      catatan: !tanggalPenerjunan
        ? 'Tanggal penerjunan belum diisi.'
        : tanggalPenarikan
          ? null
          : 'Tanggal penarikan belum diisi.',
      tautan: adminPengaturan,
    },
    {
      kunci: 'statusKkn',
      label: 'Status KKN sesuai tanggal',
      tingkat: 'wajib',
      siap: statusKkn === harapan,
      catatan:
        statusKkn === harapan
          ? null
          : `Status saat ini ${label[statusKkn]}, seharusnya ${label[harapan]}.`,
      tautan: adminPengaturan,
    },
    {
      kunci: 'divisi',
      label: 'Daftar divisi terisi',
      tingkat: 'saran',
      siap: tim.divisi.length > 0,
      catatan: tim.divisi.length ? null : 'Daftar divisi belum diisi.',
      tautan: '/admin/globals/halamanTim',
    },
    {
      kunci: 'mitra',
      label: 'Minimal satu mitra',
      tingkat: 'saran',
      siap: adaMitra,
      catatan: adaMitra ? null : 'Belum ada mitra.',
      tautan: adminMitra,
    },
    {
      kunci: 'kontakPublik',
      label: 'Email dan WhatsApp publik',
      tingkat: 'saran',
      siap: !kontak.length,
      catatan: !kontak.length ? null : `${kontak.join(' dan ')} belum diisi.`,
      tautan: adminPengaturan,
    },
  ]
  return { siap: butir.every((b) => b.tingkat === 'saran' || b.siap), butir }
}
