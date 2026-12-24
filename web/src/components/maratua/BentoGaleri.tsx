'use client'

import { useRef, useState, type ReactNode } from 'react'

import { Tombol } from '@/components/dasar/Tombol'
import { FotoGambar } from '@/components/program/FotoGambar'
import type { FotoGaleri } from '@/types/contract'
import { BentoTerbuka } from './BentoTerbuka'
import styles from './BentoGaleri.module.css'

// Teks kedua di tile hanya bila CMS benar-benar mengisinya dan berbeda dari keterangan.
function rincian(f: FotoGaleri) {
  const teks = f.foto.keterangan?.trim()
  return teks && teks !== f.keterangan ? teks : null
}

export function BentoGaleri({
  foto,
  judul,
  isi,
}: {
  foto: FotoGaleri[]
  judul: ReactNode
  isi: ReactNode
}) {
  const [terbuka, setTerbuka] = useState<number | null>(null)
  const tile = useRef<(HTMLButtonElement | null)[]>([])
  // Elemen pembuka dicatat saat dibuka: fokus kembali ke tile yang diklik walau foto sudah dipindah,
  // atau ke tombol "Buka galeri" bila dibuka dari sana.
  const pembuka = useRef<HTMLElement | null>(null)

  const buka = (i: number, dariTombol: HTMLElement | null = null) => {
    pembuka.current = dariTombol ?? tile.current[i]
    setTerbuka(i)
  }

  const asal = (i: number) => {
    const el = tile.current[i]
    if (!el) return null
    return { rect: el.getBoundingClientRect(), src: el.querySelector('img')?.currentSrc ?? '' }
  }

  return (
    <>
      <div className={styles.pembuka}>
        {judul}
        <p className={styles.isi}>{isi}</p>
        <Tombol
          varian="sekunder"
          className={styles.tombol}
          onClick={(e) => buka(0, e.currentTarget)}
        >
          Buka galeri
        </Tombol>
      </div>

      <ul className={styles.bento}>
        {foto.map((f, i) => {
          const rinci = rincian(f)
          return (
            <li key={f.foto.url} className={styles.sel}>
              <button
                ref={(el) => {
                  tile.current[i] = el
                }}
                type="button"
                className={styles.tile}
                aria-label={`Buka foto: ${f.keterangan ?? f.foto.alt}`}
                data-rinci={rinci ? '' : undefined}
                data-terbuka={i === terbuka || undefined}
                onClick={() => buka(i)}
              >
                <FotoGambar
                  gambar={f.foto}
                  className={styles.foto}
                  sizes="(min-width: 48rem) 50vw, 100vw"
                />
                {f.keterangan && (
                  <span className={styles.teks} aria-hidden="true">
                    <span className={styles.keterangan}>{f.keterangan}</span>
                    {rinci && <span className={styles.rinci}>{rinci}</span>}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {terbuka !== null && (
        <BentoTerbuka
          foto={foto}
          indeks={terbuka}
          rinci={rincian(foto[terbuka])}
          asal={asal}
          onPindah={setTerbuka}
          onTutup={() => {
            const kembali = pembuka.current
            setTerbuka(null)
            kembali?.focus()
          }}
        />
      )}
    </>
  )
}
