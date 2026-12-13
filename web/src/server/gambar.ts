import type { Media } from '@/lib/cms/payload-types'
import type { Gambar } from '@/types/contract'

export function toGambar(media: Media): Gambar {
  if (!media.url || !media.width || !media.height) {
    throw new Error('Media tidak memiliki URL atau dimensi gambar.')
  }
  const ukuran: Gambar['ukuran'] = {}
  for (const nama of ['hp', 'desktop', 'og'] as const) {
    const size = media.sizes?.[nama]
    if (size?.url && size.width && size.height) {
      ukuran[nama] = { url: size.url, width: size.width, height: size.height }
    }
  }
  return {
    url: media.url,
    alt: media.alt,
    width: media.width,
    height: media.height,
    keterangan: media.keterangan ?? null,
    ukuran,
  }
}

export function gambar(media?: Media | number | null) {
  if (!media || typeof media !== 'object' || !media.url || !media.width || !media.height)
    return null
  return toGambar(media)
}
