'use client'

import { BarisChip, ChipFilter } from '@/components/dasar/ChipFilter'
import { LABEL_KLASTER, LABEL_STATUS } from '@/components/dasar/label'
import { Tombol } from '@/components/dasar/Tombol'
import {
  LABEL_KAMPUNG,
  URUTAN_KLASTER,
  type Kampung,
  type ProgramRingkas,
  type StatusProgram,
} from '@/types/contract'
import { saring, TANPA_FILTER, type FilterProgram } from './filter'
import { KartuProgram } from './KartuProgram'
import styles from './TampilanProgram.module.css'

export function TampilanProgram({
  program,
  filter,
  onUbah,
}: {
  program: ProgramRingkas[]
  filter: FilterProgram
  onUbah?: (filter: FilterProgram) => void
}) {
  const ubah = (sebagian: Partial<FilterProgram>) => onUbah?.({ ...filter, ...sebagian })
  const hasil = saring(program, filter)
  const kelompok = URUTAN_KLASTER.map((k) => ({
    klaster: k,
    isi: hasil.filter((p) => p.klaster === k),
  })).filter((g) => g.isi.length > 0)

  return (
    <>
      <div className={`wadah ${styles.saringan}`}>
        <BarisChip label="Saring menurut klaster">
          <ChipFilter aktif={!filter.klaster} onClick={() => ubah({ klaster: null })}>
            Semua
          </ChipFilter>
          {URUTAN_KLASTER.map((k) => (
            <ChipFilter key={k} aktif={filter.klaster === k} onClick={() => ubah({ klaster: k })}>
              {LABEL_KLASTER[k]}
            </ChipFilter>
          ))}
        </BarisChip>

        <div className={styles.pilihan}>
          <label className={styles.pilih}>
            <span>Kampung</span>
            <select
              value={filter.kampung ?? ''}
              onChange={(e) => ubah({ kampung: (e.target.value || null) as Kampung | null })}
            >
              <option value="">Semua kampung</option>
              {(Object.keys(LABEL_KAMPUNG) as Kampung[]).map((k) => (
                <option key={k} value={k}>
                  {LABEL_KAMPUNG[k]}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.pilih}>
            <span>Status</span>
            <select
              value={filter.status ?? ''}
              onChange={(e) => ubah({ status: (e.target.value || null) as StatusProgram | null })}
            >
              <option value="">Semua status</option>
              {(Object.keys(LABEL_STATUS) as StatusProgram[]).map((s) => (
                <option key={s} value={s}>
                  {LABEL_STATUS[s]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="sr-only" aria-live="polite">
          {hasil.length} program ditampilkan
        </p>
      </div>

      <div className={`wadah ${styles.daftar}`}>
        {kelompok.length === 0 ? (
          <section className={styles.kosong} aria-labelledby="judul-tanpa-hasil">
            <h2 id="judul-tanpa-hasil" className={styles.judulKosong}>
              Belum ada program yang cocok
            </h2>
            <p>Belum ada program untuk pilihan ini. Coba klaster atau kampung lain.</p>
            <Tombol varian="sekunder" onClick={() => onUbah?.(TANPA_FILTER)}>
              Hapus filter
            </Tombol>
          </section>
        ) : (
          kelompok.map((g) => (
            <section
              key={g.klaster}
              className={styles.kelompok}
              aria-labelledby={`klaster-${g.klaster}`}
            >
              <div className={styles.kepalaKelompok}>
                <h2 id={`klaster-${g.klaster}`} className={styles.namaKlaster}>
                  {LABEL_KLASTER[g.klaster]}
                </h2>
                <span className={styles.jumlah}>{g.isi.length} program</span>
              </div>
              <div className={styles.kisi}>
                {g.isi.map((p) => (
                  <KartuProgram key={p.slug} program={p} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </>
  )
}
