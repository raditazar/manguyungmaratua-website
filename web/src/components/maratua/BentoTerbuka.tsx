'use client'

import { useLenis } from 'lenis/react'
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react'

import type { FotoGaleri } from '@/types/contract'
import styles from './BentoTerbuka.module.css'

type Asal = { rect: DOMRect; src: string }

// Sedikit lewat lalu kembali, seperti pegas, tanpa memantul.
const MASUK: KeyframeAnimationOptions = {
  duration: 460,
  easing: 'cubic-bezier(0.25, 1.15, 0.35, 1)',
}
const KELUAR: KeyframeAnimationOptions = {
  duration: 380,
  easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  fill: 'forwards',
}
const RADIUS_TILE = 20
const RADIUS_FOTO = 16
const DI_TENGAH: Keyframe = {
  transform: 'none',
  clipPath: `inset(0px 0px round ${RADIUS_FOTO}px)`,
}

/**
 * Bingkai FLIP: foto besar diperkecil dan dipotong (seperti object-fit: cover) supaya tepat
 * menutupi tile asalnya. Potongan memakai koordinat foto sebelum diskalakan.
 */
function diTile(asal: DOMRect, akhir: DOMRect): Keyframe {
  const s = Math.max(asal.width / akhir.width, asal.height / akhir.height)
  const dx = asal.left + asal.width / 2 - (akhir.left + akhir.width / 2)
  const dy = asal.top + asal.height / 2 - (akhir.top + akhir.height / 2)
  const ix = (akhir.width - asal.width / s) / 2
  const iy = (akhir.height - asal.height / s) / 2
  return {
    transform: `translate(${dx}px, ${dy}px) scale(${s})`,
    clipPath: `inset(${iy}px ${ix}px round ${RADIUS_TILE / s}px)`,
  }
}

const tanpaGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Foto besar bento. Terbuka dari tile asalnya ke tengah layar di atas grid yang diredupkan.
export function BentoTerbuka({
  foto,
  indeks,
  rinci,
  asal,
  onPindah,
  onTutup,
}: {
  foto: FotoGaleri[]
  indeks: number
  rinci: string | null
  asal: (indeks: number) => Asal | null
  onPindah: (indeks: number) => void
  onTutup: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const gambar = useRef<HTMLImageElement>(null)
  const panggung = useRef<HTMLDivElement>(null)
  const awalGeser = useRef<number | null>(null)
  const baruDigeser = useRef(false)
  const menutup = useRef(false)
  const [diganti, setDiganti] = useState(false)
  const lenis = useLenis()
  const total = foto.length
  const { foto: utama, keterangan } = foto[indeks]
  const besar = utama.ukuran.desktop ?? utama
  const varian = [utama.ukuran.hp, utama.ukuran.desktop].filter((u) => u !== undefined)

  // Halaman di belakang tidak ikut tergulir oleh Lenis selama foto terbuka.
  useLayoutEffect(() => {
    lenis?.stop()
    return () => lenis?.start()
  }, [lenis])

  // Hanya saat pertama dibuka: dialog masuk top layer, lalu foto terbang dari tile ke tengah.
  useLayoutEffect(() => {
    const el = dialog.current
    const img = gambar.current
    if (!el || el.open) return
    el.showModal()
    const sumber = asal(indeks)
    if (!img || !sumber) return
    // Foto tile yang sudah dimuat jadi alas selama versi besarnya diunduh.
    if (sumber.src) img.style.backgroundImage = `url("${sumber.src}")`
    if (tanpaGerak()) return
    img.animate([diTile(sumber.rect, img.getBoundingClientRect()), DI_TENGAH], MASUK)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animasi buka hanya sekali
  }, [])

  const tutup = () => {
    const el = dialog.current
    if (!el || menutup.current) return
    menutup.current = true
    const img = gambar.current
    const sumber = asal(indeks)
    if (!img || !sumber || tanpaGerak()) return el.close()
    el.dataset.keluar = ''
    // Ukur posisi diam foto, bukan posisi di tengah animasi buka.
    img.getAnimations().forEach((a) => a.cancel())
    const kembali = img.animate(
      [DI_TENGAH, diTile(sumber.rect, img.getBoundingClientRect())],
      KELUAR,
    )
    kembali.onfinish = () => el.close()
    kembali.oncancel = () => el.close()
  }

  const pindah = (tujuan: number) => {
    setDiganti(true)
    onPindah((tujuan + total) % total)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') pindah(indeks - 1)
    if (e.key === 'ArrowRight') pindah(indeks + 1)
    if (e.key === 'Escape') {
      e.preventDefault()
      tutup()
    }
  }

  // Escape dari browser: tahan penutupan langsung supaya foto sempat kembali ke tile.
  const onCancel = (e: SyntheticEvent) => {
    e.preventDefault()
    tutup()
  }

  // Klik di area kosong (latar redup) menutup, tetapi tidak setelah menggeser foto.
  const onClick = (e: MouseEvent) => {
    if (baruDigeser.current) {
      baruDigeser.current = false
      return
    }
    if (e.target === dialog.current || e.target === panggung.current) tutup()
  }

  // Tiap sentuhan baru di mana pun di dialog (termasuk latar) menghapus tanda geser sebelumnya,
  // jadi hanya klik susulan dari gerakan geser itu sendiri yang diabaikan.
  const onPointerDownDialog = () => {
    baruDigeser.current = false
  }
  const onPointerDown = (e: PointerEvent) => {
    awalGeser.current = e.pointerType === 'mouse' ? null : e.clientX
  }
  const onPointerUp = (e: PointerEvent) => {
    if (awalGeser.current === null) return
    const jarak = e.clientX - awalGeser.current
    awalGeser.current = null
    if (Math.abs(jarak) < 50) return
    baruDigeser.current = true
    pindah(jarak > 0 ? indeks - 1 : indeks + 1)
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label="Foto Maratua"
      onClose={onTutup}
      onCancel={onCancel}
      onKeyDown={onKeyDown}
      onClick={onClick}
      onPointerDown={onPointerDownDialog}
      data-lenis-prevent
    >
      <div className={`${styles.atas} ${styles.teks}`}>
        <p className={styles.hitung} aria-live="polite">
          {indeks + 1} / {total}
        </p>
        <button type="button" className={styles.tombol} onClick={tutup}>
          Tutup
        </button>
      </div>

      <figure className={styles.figure}>
        <div
          ref={panggung}
          className={styles.panggung}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            awalGeser.current = null
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ukuran sudah dibuat di server CMS */}
          <img
            ref={gambar}
            key={besar.url}
            className={styles.foto}
            src={besar.url}
            srcSet={varian.map((u) => `${u.url} ${u.width}w`).join(', ') || undefined}
            sizes="(min-width: 48rem) 90vw, 100vw"
            width={besar.width}
            height={besar.height}
            alt={utama.alt}
            draggable={false}
            data-ganti={diganti || undefined}
            style={{ '--rasio': besar.width / besar.height } as CSSProperties}
          />
        </div>
        {(keterangan || rinci) && (
          <figcaption className={`${styles.keterangan} ${styles.teks}`}>
            {keterangan && <span className={styles.judul}>{keterangan}</span>}
            {rinci && <span className={styles.rinci}>{rinci}</span>}
          </figcaption>
        )}
      </figure>

      {total > 1 && (
        <div className={`${styles.navigasi} ${styles.teks}`}>
          <button type="button" className={styles.tombol} onClick={() => pindah(indeks - 1)}>
            Sebelumnya
          </button>
          <button type="button" className={styles.tombol} onClick={() => pindah(indeks + 1)}>
            Berikutnya
          </button>
        </div>
      )}
    </dialog>
  )
}
