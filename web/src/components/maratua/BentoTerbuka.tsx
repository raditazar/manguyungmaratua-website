'use client'

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'

import type { FotoGaleri } from '@/types/contract'
import styles from './BentoTerbuka.module.css'

// Tampilan foto besar untuk bento. Dipakai ulang oleh Galeri di V2.
export function BentoTerbuka({
  foto,
  indeks,
  onPindah,
  onTutup,
}: {
  foto: FotoGaleri[]
  indeks: number
  onPindah: (indeks: number) => void
  onTutup: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const awalGeser = useRef<number | null>(null)
  const total = foto.length
  const { foto: gambar, keterangan } = foto[indeks]
  const besar = gambar.ukuran.desktop ?? gambar

  const sebelumnya = () => onPindah((indeks - 1 + total) % total)
  const berikutnya = () => onPindah((indeks + 1) % total)

  useEffect(() => {
    const el = dialog.current
    if (el && !el.open) el.showModal()
  }, [])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') sebelumnya()
    if (e.key === 'ArrowRight') berikutnya()
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') awalGeser.current = e.clientX
  }
  const onPointerUp = (e: PointerEvent) => {
    if (awalGeser.current === null) return
    const jarak = e.clientX - awalGeser.current
    awalGeser.current = null
    if (Math.abs(jarak) < 50) return
    if (jarak > 0) sebelumnya()
    else berikutnya()
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label="Foto Maratua"
      onClose={onTutup}
      onKeyDown={onKeyDown}
    >
      <div className={styles.atas}>
        <p className={styles.hitung} aria-live="polite">
          {indeks + 1} / {total}
        </p>
        <button type="button" className={styles.tombol} onClick={() => dialog.current?.close()}>
          Tutup
        </button>
      </div>

      <figure className={styles.figure} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ukuran sudah dibuat di server CMS */}
        <img
          key={besar.url}
          className={styles.foto}
          src={besar.url}
          width={besar.width}
          height={besar.height}
          alt={gambar.alt}
          draggable={false}
        />
        {keterangan && <figcaption className={styles.keterangan}>{keterangan}</figcaption>}
      </figure>

      {total > 1 && (
        <div className={styles.navigasi}>
          <button type="button" className={styles.tombol} onClick={sebelumnya}>
            Sebelumnya
          </button>
          <button type="button" className={styles.tombol} onClick={berikutnya}>
            Berikutnya
          </button>
        </div>
      )}
    </dialog>
  )
}
