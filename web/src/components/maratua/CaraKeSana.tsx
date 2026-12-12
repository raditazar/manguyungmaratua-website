'use client'

import { useDaftarTab } from '@/hooks/useDaftarTab'
import type { LangkahPerjalanan } from '@/types/contract'
import styles from './CaraKeSana.module.css'

const LABEL = { dariBerau: 'Dari Berau', dariLuar: 'Dari luar Kalimantan' } as const
type Rute = keyof typeof LABEL

function DaftarLangkah({ langkah }: { langkah: LangkahPerjalanan[] }) {
  return (
    <ol className={styles.langkah}>
      {langkah.map((l, i) => (
        <li key={l.judul}>
          <span className={styles.nomor} aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div>
            <h3 className={styles.judul}>{l.judul}</h3>
            <p>{l.isi}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function CaraKeSana({
  rute,
  idJudul,
}: {
  rute: Record<Rute, LangkahPerjalanan[]>
  idJudul: string
}) {
  const tersedia = (Object.keys(LABEL) as Rute[]).filter((r) => rute[r].length > 0)
  const { aktif, propsTab, propsPanel } = useDaftarTab(tersedia)

  if (tersedia.length < 2) return <DaftarLangkah langkah={rute[tersedia[0] ?? 'dariBerau']} />

  return (
    <>
      <div className={styles.pilihan} role="tablist" aria-labelledby={idJudul}>
        {tersedia.map((r) => (
          <button key={r} {...propsTab(r)} className={styles.tab}>
            {LABEL[r]}
          </button>
        ))}
      </div>
      <div {...propsPanel} className={styles.panel}>
        <DaftarLangkah langkah={rute[aktif]} />
      </div>
    </>
  )
}
