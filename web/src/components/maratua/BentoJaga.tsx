import { Link } from '@/components/kerangka/TransisiHalaman'

import { FotoGambar } from '@/components/program/FotoGambar'
import type { KartuJaga } from '@/types/contract'
import styles from './BentoJaga.module.css'

function Isi({ kartu: k }: { kartu: KartuJaga }) {
  return (
    <>
      <h3>{k.judul}</h3>
      <div>
        <p>{k.isi}</p>
        {k.program && (
          <Link href={`/program/${k.program.slug}`} className={styles.program}>
            Program: {k.program.nama}
          </Link>
        )}
      </div>
    </>
  )
}

/** Kartu pertama yang berfoto tampil besar di kiri, sisanya menjadi kotak teks. */
export function BentoJaga({ kartu }: { kartu: KartuJaga[] }) {
  const utama = kartu.find((k) => k.foto)
  const kotak = kartu.filter((k) => k !== utama)

  return (
    <div className={styles.grid} data-jaga>
      {utama?.foto && (
        <article className={styles.utama}>
          <FotoGambar
            gambar={utama.foto}
            className={styles.foto}
            sizes="(min-width: 64rem) 40vw, 100vw"
          />
          <Isi kartu={utama} />
        </article>
      )}
      {kotak.length > 0 && (
        <div className={styles.kotak}>
          {kotak.map((k) => (
            <article key={k.judul}>
              <Isi kartu={k} />
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
