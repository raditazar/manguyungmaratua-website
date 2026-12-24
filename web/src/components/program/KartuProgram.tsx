import { Link } from '@/components/kerangka/TransisiHalaman'

import { BadgeStatus } from '@/components/dasar/BadgeStatus'
import { TagKlaster } from '@/components/dasar/TagKlaster'
import type { ProgramRingkas } from '@/types/contract'
import { FotoGambar } from './FotoGambar'
import { labelLokasi } from './lokasi'
import styles from './KartuProgram.module.css'

export function KartuProgram({
  program,
  tingkatJudul = 'h3',
}: {
  program: ProgramRingkas
  tingkatJudul?: 'h2' | 'h3'
}) {
  const Judul = tingkatJudul

  return (
    <article className={styles.kartu} data-klaster={program.klaster}>
      <div className={styles.media}>
        {program.foto ? (
          <FotoGambar
            gambar={program.foto}
            className={styles.foto}
            sizes="(min-width: 64rem) 384px, (min-width: 40rem) 50vw, 100vw"
          />
        ) : (
          <div className={styles.tanpaFoto}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ilustrasi statis landing */}
            <img
              src="/landing/bab1/960/bab1-06-penyu.webp"
              width={960}
              height={540}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <span className={styles.status}>
          <BadgeStatus status={program.status} />
        </span>
        <span className={styles.takik} aria-hidden="true">
          <span className={styles.panah}>
            <svg viewBox="0 0 22 22" width="22" height="22" fill="none">
              <path
                d="M6 16 16 6M8 6h8v8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
      </div>

      <div className={styles.isi}>
        <Judul className={styles.judul}>
          <Link href={`/program/${program.slug}`} className={styles.tautan}>
            {program.nama}
          </Link>
        </Judul>
        <p className={styles.subjudul}>{program.subjudul}</p>
        <div className={styles.meta}>
          <TagKlaster klaster={program.klaster} />
          <span className={styles.lokasi}>{labelLokasi(program.kampung)}</span>
        </div>
      </div>
    </article>
  )
}
