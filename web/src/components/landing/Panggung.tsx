'use client'

import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { useModeLanding } from '@/hooks/useModeLanding'
import { BATAS_PEMUAT_MS } from '@/scenes/config'
import styles from './Panggung.module.css'

type Tahap = 'menunggu' | '3d' | 'poster'

/**
 * Panggung Bab 1 sampai 3: poster tampil lebih dulu (PRD B3), adegan 3D dimuat diam-diam di belakangnya,
 * lalu menggantikan poster dengan komposisi yang sama. Gagal, terlalu lambat, atau FPS rendah: tetap poster.
 */
export function Panggung({
  children,
  className,
  teksPemuat,
}: {
  children: ReactNode
  className?: string
  teksPemuat: string
}) {
  const mode = useModeLanding()
  const [tahap, setTahap] = useState<Tahap>('menunggu')
  const [kemajuan, setKemajuan] = useState(0)
  const panggung = useRef<HTMLDivElement>(null)
  const wadah = useRef<HTMLDivElement>(null)
  const kilat = useRef<HTMLDivElement>(null)
  const jangkar = useRef<{ el: HTMLElement; geser: number } | null>(null)
  const diam = useRef({ nilai: false })
  const [jeda, setJeda] = useState(false)

  useEffect(() => {
    if (mode !== '3d') return
    let status: 'memuat' | 'aktif' | 'mati' = 'memuat'
    let henti: (() => void) | null = null
    if (new URLSearchParams(location.search).has('diam')) diam.current.nilai = true

    const matikan = (alasan: unknown) => {
      if (status === 'mati') return
      if (process.env.NODE_ENV === 'development')
        console.info('[landing] kembali ke poster:', alasan)
      if (status === 'aktif') {
        // Simpan posisi baca supaya halaman tidak melompat saat jarak antarbab hilang.
        const bab = [
          ...(panggung.current?.querySelectorAll<HTMLElement>('[data-segmen^="diam"]') ?? []),
        ]
        const el = bab.find((b) => b.getBoundingClientRect().bottom > 0)
        if (el) jangkar.current = { el, geser: Math.max(0, -el.getBoundingClientRect().top) }
      }
      status = 'mati'
      clearTimeout(batas)
      henti?.()
      henti = null
      setTahap('poster')
    }
    const batas = setTimeout(() => {
      if (status === 'memuat') matikan('batas waktu')
    }, BATAS_PEMUAT_MS)

    const muat = () =>
      import('@/scenes/mesin').then(({ mulai }) => {
        const el = panggung.current
        if (status !== 'memuat' || !el || !wadah.current || !kilat.current) return
        henti = mulai({
          panggung: el,
          wadah: wadah.current,
          kilat: kilat.current,
          diam: diam.current,
          kemajuan: setKemajuan,
          siap() {
            if (status !== 'memuat') return
            const bab1 = el.querySelector<HTMLElement>('[data-segmen]')
            // Hanya beralih selama pembaca masih di Bab 1, supaya scroll tidak melompat.
            if (bab1 && scrollY > bab1.offsetHeight / 2) return matikan('pembaca sudah lewat Bab 1')
            status = 'aktif'
            clearTimeout(batas)
            setTahap('3d')
          },
          gagal: matikan,
        })
      }, matikan)

    // Dimuat saat peramban senggang, setelah poster dan teks tampil (PRD B3).
    const adaSenggang = 'requestIdleCallback' in window
    const tunggu = adaSenggang
      ? requestIdleCallback(muat, { timeout: 1500 })
      : window.setTimeout(muat, 300)
    return () => {
      if (adaSenggang) cancelIdleCallback(tunggu)
      else clearTimeout(tunggu)
      clearTimeout(batas)
      status = 'mati'
      henti?.()
    }
  }, [mode])

  useLayoutEffect(() => {
    const j = jangkar.current
    if (tahap !== 'poster' || !j) return
    jangkar.current = null
    scrollTo({ top: j.el.getBoundingClientRect().top + scrollY + j.geser, behavior: 'instant' })
  }, [tahap])

  const coba3d = mode === '3d' && tahap !== 'poster'

  return (
    <div
      ref={panggung}
      className={`${styles.panggung} ${className ?? ''}`}
      data-mode={tahap === '3d' ? '3d' : undefined}
    >
      {coba3d ? (
        <div ref={wadah} className={styles.wadah} aria-hidden="true">
          <div className={styles.redup} data-redup="2" />
          <div className={styles.redup} data-redup="3" />
          <div ref={kilat} className={styles.kilat} />
        </div>
      ) : null}
      {coba3d && tahap === 'menunggu' ? (
        <div
          className={styles.pemuat}
          role="progressbar"
          aria-label={teksPemuat}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(kemajuan * 100)}
        >
          <Image src="/logo.svg" width={24} height={24} alt="" unoptimized />
          <span className={styles.teksPemuat}>{teksPemuat}</span>
          <span className={styles.batang}>
            <span className={styles.isiBatang} style={{ transform: `scaleX(${kemajuan})` }} />
          </span>
        </div>
      ) : null}
      {tahap === '3d' ? (
        // Gerak idle berjalan terus, jadi pembaca perlu cara menghentikannya (WCAG 2.2.2).
        <div className={styles.kendali}>
          <button
            type="button"
            className={styles.tombolJeda}
            onClick={() => {
              diam.current.nilai = !jeda
              setJeda(!jeda)
            }}
          >
            {jeda ? 'Lanjutkan gerak' : 'Jeda gerak'}
          </button>
        </div>
      ) : null}
      {children}
    </div>
  )
}
