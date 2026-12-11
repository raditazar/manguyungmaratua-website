import type { Gambar } from '@/types/contract'

// Foto dari Vercel Blob sudah dikecilkan ke ukuran hp dan desktop oleh Payload, jadi cukup <img> dengan srcset.
export function FotoGambar({
  gambar,
  sizes,
  className,
  prioritas = false,
}: {
  gambar: Gambar
  sizes: string
  className?: string
  prioritas?: boolean
}) {
  const varian = [gambar.ukuran.hp, gambar.ukuran.desktop].filter((u) => u !== undefined)
  const srcSet = varian.map((u) => `${u.url} ${u.width}w`).join(', ')
  const utama = gambar.ukuran.desktop ?? gambar

  return (
    // eslint-disable-next-line @next/next/no-img-element -- ukuran sudah dibuat di server CMS
    <img
      className={className}
      src={utama.url}
      srcSet={srcSet || undefined}
      sizes={sizes}
      width={utama.width}
      height={utama.height}
      alt={gambar.alt}
      loading={prioritas ? 'eager' : 'lazy'}
      fetchPriority={prioritas ? 'high' : undefined}
      decoding="async"
    />
  )
}
