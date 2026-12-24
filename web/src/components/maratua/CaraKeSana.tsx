'use client'

import Image, { type StaticImageData } from 'next/image'
import type { ReactNode } from 'react'

import { useDaftarTab } from '@/hooks/useDaftarTab'
import type { LangkahPerjalanan } from '@/types/contract'
import bandara from './foto/bandara.jpg'
import dermaga from './foto/dermaga.jpg'
import kampung from './foto/kampung.jpg'
import laut from './foto/laut.jpg'
import styles from './CaraKeSana.module.css'

const LABEL = { dariBerau: 'Dari Berau', dariLuar: 'Dari luar Kalimantan' } as const
type Rute = keyof typeof LABEL

// Foto dipilih dari makna langkah, bukan urutannya, karena judul dan jumlah langkah diatur di CMS.
// Judul dicek lebih dulu; isi hanya bila judul tidak cukup, misalnya "Lanjut ke Berau".
const POLA: [RegExp, StaticImageData][] = [
  [/terbang|bandara|pesawat|penerbangan|kalimarau/i, bandara],
  [/dermaga|pelabuhan/i, dermaga],
  [/menyeberang|seberang|speedboat|kapal|perahu|laut/i, laut],
  [/kampung|desa|maratua/i, kampung],
]

function fotoLangkah({ judul, isi }: LangkahPerjalanan) {
  const cocok = (teks: string) => POLA.find(([pola]) => pola.test(teks))?.[1]
  return cocok(judul) ?? cocok(isi) ?? laut
}

function DaftarLangkah({ langkah }: { langkah: LangkahPerjalanan[] }) {
  return (
    <ol className={styles.langkah}>
      {langkah.map((l, i) => (
        <li key={i} className={styles.item}>
          <span className={styles.thumb} aria-hidden="true">
            <Image src={fotoLangkah(l)} alt="" fill sizes="240px" className={styles.gambar} />
          </span>
          <div className={styles.tengah}>
            <h3 className={styles.judul}>{l.judul}</h3>
            <p className={styles.isi}>{l.isi}</p>
          </div>
          <span className={styles.nomor} aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function CaraKeSana({
  rute,
  idJudul,
  peta,
}: {
  rute: Record<Rute, LangkahPerjalanan[]>
  idJudul: string
  peta: ReactNode
}) {
  const tersedia = (Object.keys(LABEL) as Rute[]).filter((r) => rute[r].length > 0)
  const { aktif, propsTab, propsPanel } = useDaftarTab(tersedia)
  const berTab = tersedia.length > 1
  const tampil = berTab ? aktif : (tersedia[0] ?? 'dariBerau')

  return (
    <div className={styles.panel}>
      {berTab && (
        <div className={styles.pilihan} role="tablist" aria-labelledby={idJudul}>
          {tersedia.map((r) => (
            <button key={r} {...propsTab(r)} className={styles.tab}>
              {LABEL[r]}
            </button>
          ))}
        </div>
      )}
      <div className={styles.isiPanel}>
        <div className={styles.kolomPeta}>{peta}</div>
        <div {...(berTab ? propsPanel : {})} className={styles.kolomLangkah}>
          <DaftarLangkah langkah={rute[tampil]} />
        </div>
      </div>
    </div>
  )
}
