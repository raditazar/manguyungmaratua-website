import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { bawaanPengaturan } from '@/lib/cms/globals/Pengaturan'
import type { Pengaturan } from '@/types/contract'
import { kunciCache } from './cache'

const formatTanggal = (tanggal: string): string =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Makassar',
  }).format(new Date(tanggal))

export const getPengaturan = unstable_cache(
  async (): Promise<Pengaturan> => {
    const payload = await getPayload({ config })
    const data = await payload.findGlobal({ slug: 'pengaturan', depth: 1, overrideAccess: false })
    const statusKkn = data.statusKkn ?? bawaanPengaturan.statusKkn
    const tanggalPenerjunan =
      data.tanggalPenerjunan === undefined
        ? bawaanPengaturan.tanggalPenerjunan
        : data.tanggalPenerjunan
    const tanggalPenarikan = data.tanggalPenarikan ?? null
    const instagram = data.instagram ?? bawaanPengaturan.instagram
    const tiktok = data.tiktok ?? bawaanPengaturan.tiktok
    let labelStatus: string
    if (statusKkn === 'persiapan') {
      labelStatus = `Persiapan KKN${tanggalPenerjunan ? ` · Penerjunan ${formatTanggal(tanggalPenerjunan)}` : ''}`
    } else if (statusKkn === 'di-maratua') {
      labelStatus = `Sedang di Maratua${tanggalPenarikan ? ` · sampai ${formatTanggal(tanggalPenarikan)}` : ''}`
    } else {
      labelStatus = 'KKN selesai'
    }

    return {
      statusKkn,
      labelStatus,
      tanggalPenerjunan,
      tanggalPenarikan,
      instagram: {
        label: `Instagram @${instagram}`,
        href: `https://www.instagram.com/${instagram}/`,
      },
      tiktok: { label: `TikTok @${tiktok}`, href: `https://www.tiktok.com/@${tiktok}` },
      whatsapp: data.whatsapp
        ? { label: 'WhatsApp', href: `https://wa.me/${data.whatsapp}` }
        : null,
      email: data.email ? { label: 'Email', href: `mailto:${data.email}` } : null,
      proposalUrl:
        typeof data.proposal === 'object' && data.proposal ? (data.proposal.url ?? null) : null,
    }
  },
  kunciCache('pengaturan'),
  { tags: ['pengaturan'] },
)
