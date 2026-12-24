'use client'

import Image from 'next/image'
import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { Link, MenujuBeranda } from '@/components/kerangka/TransisiHalaman'
import { useModeLanding } from '@/hooks/useModeLanding'
import { ALUR, BATAS_PEMUAT_MS, JUDUL_BAB, TUJUAN_BAB } from '@/scenes/config'
import styles from './Panggung.module.css'
import { Tirai } from './Tirai'

type Tahap = 'menunggu' | '3d' | 'poster'

/**
 * Panggung tujuh bab: poster tampil lebih dulu (PRD B3), adegan 3D dimuat di belakangnya,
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
  const menujuBeranda = useContext(MenujuBeranda)
  const [tahap, setTahap] = useState<Tahap>('menunggu')
  const [kemajuan, setKemajuan] = useState(0)
  const panggung = useRef<HTMLDivElement>(null)
  const wadah = useRef<HTMLDivElement>(null)
  const jangkar = useRef<{ el: HTMLElement; geser: number } | null>(null)
  const diam = useRef({ nilai: false })
  const [jeda, setJeda] = useState(false)

  useEffect(() => {
    // Poster sudah siap. Render WebGL pertama bisa menahan animasi penutup MinMar.
    if (mode !== '3d' || menujuBeranda) return
    let status: 'memuat' | 'aktif' | 'mati' = 'memuat'
    let henti: (() => void) | null = null
    const opsi = new URLSearchParams(location.search)
    if (opsi.has('diam')) diam.current.nilai = true

    const matikan = (alasan: unknown) => {
      if (status === 'mati') return
      if (process.env.NODE_ENV === 'development')
        console.info('[landing] kembali ke poster:', alasan)
      if (status === 'aktif') {
        // Simpan posisi baca supaya halaman tidak melompat saat jarak antarbab hilang.
        const el = panggung.current?.querySelector<HTMLElement>('[data-segmen][data-aktif]')
        if (el) jangkar.current = { el, geser: 0 }
      }
      status = 'mati'
      clearTimeout(batas)
      henti?.()
      henti = null
      setTahap('poster')
    }
    const batas = setTimeout(
      () => {
        if (status === 'memuat') matikan('batas waktu')
      },
      opsi.get('mode') === '3d' ? 45000 : BATAS_PEMUAT_MS,
    )

    const muat = () =>
      import('@/scenes/mesin').then(({ mulai }) => {
        const el = panggung.current
        if (status !== 'memuat' || !el || !wadah.current) return
        henti = mulai({
          panggung: el,
          wadah: wadah.current,
          diam: diam.current,
          kemajuan: setKemajuan,
          siap() {
            if (status !== 'memuat') return
            const bab1 = el.querySelector<HTMLElement>('[data-segmen]')
            // Di luar pratinjau paksa, pertahankan posisi baca bila sudah melewati Bab 1.
            if (opsi.get('mode') !== '3d' && bab1 && scrollY > bab1.offsetHeight / 2)
              return matikan('pembaca sudah lewat Bab 1')
            status = 'aktif'
            clearTimeout(batas)
            setJeda(diam.current.nilai)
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
  }, [mode, menujuBeranda])

  useLayoutEffect(() => {
    if (tahap === '3d' && wadah.current) {
      // Tautan uji mulai sedikit sebelum transisi yang ingin ditinjau.
      const opsi = new URLSearchParams(location.search)
      const bab = Number(opsi.get('bab'))
      const tujuan = TUJUAN_BAB[bab - 1]
      if (opsi.get('mode') === '3d' && tujuan !== undefined) {
        scrollTo({ top: tujuan * wadah.current.clientHeight, behavior: 'instant' })
      }
      return
    }
    const j = jangkar.current
    if (tahap !== 'poster' || !j) return
    jangkar.current = null
    scrollTo({ top: j.el.getBoundingClientRect().top + scrollY + j.geser, behavior: 'instant' })
  }, [tahap])

  const coba3d = mode === '3d' && tahap !== 'poster'

  return (
    <>
      {/* Di luar panggung: isolation-nya membuat navbar menutupi layar pemuat. */}
      <Tirai
        kemajuan={kemajuan}
        selesai={mode === 'poster' || tahap !== 'menunggu'}
        teks={teksPemuat}
      />
      <div
        ref={panggung}
        className={`${styles.panggung} ${className ?? ''}`}
        data-mode={coba3d && tahap === '3d' ? '3d' : undefined}
        style={coba3d && tahap === '3d' ? { height: (1 + ALUR.akhir) * 100 + 'lvh' } : undefined}
      >
        {coba3d ? (
          <div ref={wadah} className={styles.wadah} aria-hidden="true">
            <div className={styles.redup} data-redup="2" />
            <div className={styles.redup} data-redup="3" />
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
        {coba3d ? (
          // Gerak idle berjalan terus, jadi pembaca perlu cara menghentikannya (WCAG 2.2.2).
          <div className={styles.kendali}>
            <div className={styles.pengukur}>
              <ol aria-label="Posisi cerita">
                {JUDUL_BAB.map((judul, i) => (
                  <li key={judul}>
                    <button
                      type="button"
                      data-indeks
                      onClick={() => {
                        const el = panggung.current
                        if (!el || !wadah.current) return
                        const awal = el.getBoundingClientRect().top + scrollY
                        scrollTo({
                          top: awal + TUJUAN_BAB[i] * wadah.current.clientHeight,
                          behavior: 'instant',
                        })
                      }}
                    >
                      <span className={styles.namaBab}>{judul}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <Image
                className={styles.penunjuk}
                src="/landing/bab2/960/bab2-06-penyu-atas.webp"
                width={32}
                height={29}
                unoptimized
                alt=""
              />
            </div>
            <button
              type="button"
              className={styles.tombolJeda}
              aria-label={jeda ? 'Lanjutkan gerak' : 'Jeda gerak'}
              title={jeda ? 'Lanjutkan gerak' : 'Jeda gerak'}
              onClick={() => {
                diam.current.nilai = !jeda
                setJeda(!jeda)
              }}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path d={jeda ? 'M4 2 14 8 4 14Z' : 'M3 2H6V14H3Z M10 2H13V14H10Z'} />
              </svg>
            </button>
            <Link href="/program" className={styles.lewati}>
              Lewati cerita <span aria-hidden="true">↗</span>
            </Link>
          </div>
        ) : null}
        {children}
      </div>
    </>
  )
}
