'use client'

import { Link } from '@/components/kerangka/TransisiHalaman'
import type { ReactNode } from 'react'

import chip from '@/components/dasar/ChipFilter.module.css'
import { FotoGambar } from '@/components/program/FotoGambar'
import { useDaftarTab } from '@/hooks/useDaftarTab'
import { LABEL_TAB_JAGA, URUTAN_TAB_JAGA, type KartuJaga } from '@/types/contract'
import styles from './TabJaga.module.css'

function TautanProgram({ program }: { program: KartuJaga['program'] }) {
  if (!program) return null
  return (
    <Link href={`/program/${program.slug}`} className={styles.program}>
      Program: {program.nama}
    </Link>
  )
}

export function TabJaga({
  kartu,
  judul,
  idJudul,
}: {
  kartu: KartuJaga[]
  judul: ReactNode
  idJudul: string
}) {
  const tab = URUTAN_TAB_JAGA.filter((t) => kartu.some((k) => k.tab === t))
  const { aktif, propsTab, propsPanel } = useDaftarTab(tab)
  const [utama, ...samping] = kartu.filter((k) => k.tab === aktif)

  return (
    <>
      <div className={styles.kepala}>
        {judul}
        {tab.length > 1 && (
          <div className={styles.daftarTab} role="tablist" aria-labelledby={idJudul}>
            {tab.map((t) => (
              <button
                key={t}
                {...propsTab(t)}
                className={`${chip.chip} ${t === aktif ? chip.aktif : ''}`}
              >
                {LABEL_TAB_JAGA[t]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div {...(tab.length > 1 ? propsPanel : {})} className={styles.grid}>
        {utama && (
          <article className={`${styles.utama} ${utama.foto ? styles.berfoto : ''}`}>
            {utama.foto && (
              <FotoGambar
                gambar={utama.foto}
                className={styles.foto}
                sizes="(min-width: 64rem) 740px, 100vw"
              />
            )}
            <div className={styles.isiUtama}>
              <h3 className={styles.judulUtama}>{utama.judul}</h3>
              <p>{utama.isi}</p>
              <TautanProgram program={utama.program} />
            </div>
          </article>
        )}
        {samping.length > 0 && (
          <div className={styles.samping}>
            {samping.map((k) => (
              <article key={k.judul} className={styles.kecil}>
                <h3 className={styles.judulKecil}>{k.judul}</h3>
                <p>{k.isi}</p>
                <TautanProgram program={k.program} />
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
