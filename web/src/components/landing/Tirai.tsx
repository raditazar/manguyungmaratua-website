'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { layak3d } from '@/hooks/useModeLanding'
import { BENTUK, GRADIEN } from './logoGaris'
import styles from './Tirai.module.css'

/** Batas tunggu sejak navigasi. Setelah itu garis dituntaskan dan poster dibuka; 3D menyusul di belakangnya. */
const BATAS_MS = 4000

// Dijalankan saat HTML diurai, sebelum poster sempat tergambar. Pengaman 8 detik ada di sini, bukan di efek React,
// supaya halaman tidak terkunci bila bundel gagal dimuat.
const SKRIP = `try{if((${layak3d})()&&!location.hash&&!sessionStorage.getItem('tirai')){
sessionStorage.setItem('tirai','1');
const t=document.currentScript.parentElement;
t.dataset.tampil='';
setTimeout(()=>delete t.dataset.tampil,8000)}}catch{}`

/**
 * Layar pemuat landing 3D: garis logo tergambar mengikuti kemajuan muat, warnanya terisi, lalu layar memudar.
 * Tampil sekali per sesi tab. Selama `data-tampil` terpasang, scroll terkunci (globals.css).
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
    const batas = setTimeout(() => setHabis(true), selesai ? 0 : BATAS_MS - performance.now())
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
    const gerak = logo.current.getAnimations().map((a) => a.finished)
    Promise.allSettled(gerak).then(() => {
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
      suppressHydrationWarning
      onClick={() => setBuka(true)}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget) delete e.currentTarget.dataset.tampil
      }}
    >
      <script
        // Di klien skrip tidak pernah jalan; tipe lain mencegah peringatan React.
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: SKRIP }}
      />
      <svg
        ref={logo}
        className={styles.logo}
        viewBox="0 0 1401 1400"
        style={{ '--asli': habis ? 1 : kemajuan } as CSSProperties}
      >
        <defs>
          {GRADIEN.map(({ id, garis: [x1, y1, x2, y2], henti }) => (
            <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" {...{ x1, y1, x2, y2 }}>
              {henti.map(([letak, warna]) => (
                <stop key={letak} offset={letak} stopColor={warna} />
              ))}
            </linearGradient>
          ))}
        </defs>
        <circle cx="700" cy="700" r="700" fill="white" />
        {BENTUK.map(({ d, warna, mulai }) => (
          <path
            key={d}
            d={d}
            fill={warna}
            stroke={mulai === undefined ? undefined : warna}
            pathLength={1}
            style={{ '--mulai': mulai } as CSSProperties}
          />
        ))}
      </svg>
      <p>{teks}</p>
    </div>
  )
}
