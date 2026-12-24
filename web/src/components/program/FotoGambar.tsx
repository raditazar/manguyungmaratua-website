import { preload } from 'react-dom'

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
  const { hp, desktop } = gambar.ukuran
  // Berkas asli (paling lebar 2400px) ikut ditawarkan supaya foto selebar layar tetap tajam di atas 1600px.
  const asli = gambar.width > (desktop?.width ?? 0) ? gambar : undefined
  const varian = [hp, desktop, asli].filter((u) => u !== undefined)
  const srcSet = varian.map((u) => `${u.url} ${u.width}w`).join(', ')
  const utama = gambar.ukuran.desktop ?? gambar
  // Foto utama ada di host Blob lain: preload di <head> membuka koneksinya sebelum <body> diurai.
  if (prioritas)
    preload(utama.url, {
      as: 'image',
      imageSrcSet: srcSet || undefined,
      imageSizes: sizes,
      fetchPriority: 'high',
    })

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
