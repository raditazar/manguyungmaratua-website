import type { CSSProperties, ReactNode } from 'react'

import { ADEGAN, type Kotak, type Lapisan } from '@/scenes/config'
import styles from './PosterBab.module.css'

const HP = '(max-aspect-ratio: 3/4)'

const src = (bab: string, lebar: 960 | 1920, nama: string) =>
  `/landing/${bab}/${lebar}/${nama}.webp`

// Lebar tampil gambar: menutup kotak (max) atau utuh di dalam kotak (min).
function lebarTampil([, , w, h]: Kotak, l: Lapisan) {
  const vh = Math.round((h * l.ukuran[0]) / l.ukuran[1])
  return `${l.tutup ? 'max' : 'min'}(${w}vw, ${vh}vh)`
}

function gaya(l: Lapisan) {
  const [x, y, w, h] = l.d
  const [mx, my, mw, mh] = l.m ?? l.d
  return {
    '--x': `${x}%`,
    '--y': `${y}%`,
    '--w': `${w}%`,
    '--h': `${h}%`,
    '--mx': `${mx}%`,
    '--my': `${my}%`,
    '--mw': `${mw}%`,
    '--mh': `${mh}%`,
    '--putar': `${l.putar ?? 0}deg`,
  } as CSSProperties
}

/** Poster statis satu bab: lapisan lukisan yang sama dengan adegan 3D, ditumpuk lewat CSS. */
export function PosterBab({
  bab,
  prioritas = false,
  peta,
  tanpa = [],
}: {
  bab: keyof typeof ADEGAN
  prioritas?: boolean
  /** Isi yang menempel pada gambar peta (pin kampung Bab 2). */
  peta?: ReactNode
  /** Nama lapisan yang tidak ditampilkan, misalnya penyu di latar hero /maratua. */
  tanpa?: readonly string[]
}) {
  const { warna, lapisan } = ADEGAN[bab]

  return (
    <div className={styles.adegan} style={{ '--warna': warna } as CSSProperties} data-poster>
      {lapisan
        .filter((l) => !tanpa.includes(l.nama))
        .map((l) => {
          const folder = l.nama.slice(0, 4)
          const gambar = (
            // Lapisan statis dari public/ dengan srcset buatan sendiri, jadi next/image tidak diperlukan.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={l.nama}
              className={l.peta ? styles.gambarPeta : styles.lapisan}
              style={l.peta ? undefined : gaya(l)}
              data-tutup={l.tutup || undefined}
              data-tanpa-hp={l.m === null || undefined}
              src={src(folder, 960, l.nama)}
              srcSet={`${src(folder, 960, l.nama)} ${l.ukuran[0]}w, ${src(folder, 1920, l.nama)} ${l.ukuran[2]}w`}
              sizes={`${l.m ? `${HP} ${lebarTampil(l.m, l)}, ` : ''}${lebarTampil(l.d, l)}`}
              width={l.ukuran[0]}
              height={l.ukuran[1]}
              alt=""
              decoding="async"
              loading={prioritas ? 'eager' : 'lazy'}
              fetchPriority={prioritas && l.tutup ? 'high' : undefined}
            />
          )
          if (!l.peta) return gambar
          return (
            <div key={l.nama} className={styles.peta} style={gaya(l)}>
              <div className={styles.bingkaiPeta}>
                {gambar}
                {peta}
              </div>
            </div>
          )
        })}
    </div>
  )
}
