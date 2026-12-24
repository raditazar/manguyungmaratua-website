'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { layak3d } from '@/hooks/useModeLanding'
import { GARIS, GRADIEN } from './logoGaris'
import styles from './Tirai.module.css'

/**
 * Waktu sejak navigasi. Garis dituntaskan paling cepat di MINIMAL_MS supaya animasinya sempat terlihat, dan paling
 * lambat di BATAS_MS: poster dibuka, 3D menyusul di belakangnya.
 */
const MINIMAL_MS = 1200
const BATAS_MS = 4000

// Dijalankan saat HTML diurai, sebelum poster sempat tergambar. Pengaman 8 detik ada di sini, bukan di efek React,
// supaya halaman tidak terkunci bila bundel gagal dimuat.
const SKRIP = `try{if((${layak3d})()&&!location.hash&&!sessionStorage.getItem('tirai')){
sessionStorage.setItem('tirai','1');
const t=document.currentScript;
t.dataset.tampil='';
setTimeout(()=>delete t.dataset.tampil,8000)}}catch{}`

/** Dipasang di awal halaman, sebelum navbar, supaya navbar tidak sempat tergambar lebih dulu. */
export function SkripTirai() {
  return (
    <script
      // Di klien skrip tidak pernah jalan; tipe lain mencegah peringatan React.
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SKRIP }}
    />
  )
}

/**
 * Layar pemuat landing 3D: garis logo tergambar mengikuti kemajuan muat, warnanya terisi, lalu layar memudar.
 * Tampil sekali per sesi tab. Selama `data-tampil` terpasang di SkripTirai, scroll terkunci (globals.css).
 */
export function Tirai({
  kemajuan,
  selesai,
  teks,
}: {
  kemajuan: number
  selesai: boolean
  teks: string
}) {
  const logo = useRef<SVGSVGElement>(null)
  const [habis, setHabis] = useState(false)
  const [buka, setBuka] = useState(false)

  useEffect(() => {
    // Lewat timer walau sudah selesai: saat hidrasi `selesai` sempat benar karena mode awal selalu poster.
    const batas = setTimeout(
      () => setHabis(true),
      (selesai ? MINIMAL_MS : BATAS_MS) - performance.now(),
    )
    return () => clearTimeout(batas)
  }, [selesai])

  useEffect(() => {
    // Tab ikut membuka supaya fokus tidak berpindah di balik layar.
    const tombol = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') setBuka(true)
    }
    addEventListener('keydown', tombol)
    return () => removeEventListener('keydown', tombol)
  }, [])

  useEffect(() => {
    if (!habis || !logo.current) return
    let batal = false
    // Hanya transisi --asli; animasi --awal boleh belum selesai.
    const gerak = logo.current.getAnimations().filter((a) => a instanceof CSSTransition)
    Promise.allSettled(gerak.map((a) => a.finished)).then(() => {
      if (!batal) setBuka(true)
    })
    return () => {
      batal = true
    }
  }, [habis])

  // Pembaca layar memakai progressbar di Panggung. data-lenis-prevent: Lenis mengabaikan overflow: hidden.
  return (
    <div
      className={styles.tirai}
      data-tirai
      data-buka={buka || undefined}
      data-lenis-prevent
      aria-hidden="true"
      onClick={() => setBuka(true)}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget)
          document.querySelector('[data-tampil]')?.removeAttribute('data-tampil')
      }}
    >
      <div className={styles.logo}>
        <svg
          ref={logo}
          viewBox="0 0 1401 1400"
          style={{ '--asli': habis ? 1 : kemajuan } as CSSProperties}
        >
          <defs>
            {GRADIEN.map(({ id, garis: [x1, y1, x2, y2], henti }) => (
              <linearGradient
                key={id}
                id={id}
                gradientUnits="userSpaceOnUse"
                {...{ x1, y1, x2, y2 }}
              >
                {henti.map(([letak, warna]) => (
                  <stop key={letak} offset={letak} stopColor={warna} />
                ))}
              </linearGradient>
            ))}
          </defs>
          {GARIS.map(({ d, warna, mulai }) => (
            <path
              key={d}
              d={d}
              stroke={warna}
              pathLength={1}
              style={{ '--mulai': mulai } as CSSProperties}
            />
          ))}
        </svg>
        <Image src="/logo.svg" width={240} height={240} alt="" unoptimized loading="eager" />
      </div>
      <p>{teks}</p>
    </div>
  )
}
