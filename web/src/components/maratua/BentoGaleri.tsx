'use client'

import { useRef, useState } from 'react'

import { FotoGambar } from '@/components/program/FotoGambar'
import type { FotoGaleri } from '@/types/contract'
import { BentoTerbuka } from './BentoTerbuka'
import styles from './BentoGaleri.module.css'

export function BentoGaleri({ foto }: { foto: FotoGaleri[] }) {
  const [terbuka, setTerbuka] = useState<number | null>(null)
  const tile = useRef<(HTMLButtonElement | null)[]>([])

  return (
    <>
      <ul className={styles.bento}>
        {foto.map((f, i) => (
          <li key={f.foto.url} className={styles.sel}>
            <button
              ref={(el) => {
                tile.current[i] = el
              }}
              type="button"
              className={styles.tile}
              aria-label={`Buka foto: ${f.keterangan ?? f.foto.alt}`}
              onClick={() => setTerbuka(i)}
            >
              <FotoGambar
                gambar={f.foto}
                className={styles.foto}
                sizes="(min-width: 64rem) 600px, (min-width: 48rem) 50vw, 100vw"
              />
              {f.keterangan && (
                <span className={styles.keterangan} aria-hidden="true">
                  {f.keterangan}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {terbuka !== null && (
        <BentoTerbuka
          foto={foto}
          indeks={terbuka}
          onPindah={setTerbuka}
          onTutup={() => {
            tile.current[terbuka]?.focus()
            setTerbuka(null)
          }}
        />
      )}
    </>
  )
}
