import Link from 'next/link'
import type { ServerProps } from 'payload'

import { produksi, situsTerkunci } from '@/app/(site)/situs'
import type { User } from '@/lib/cms/payload-types'
import { getKesiapanRilis } from '@/server/kesiapan'
import type { KesiapanRilis as DataKesiapan } from '@/types/contract'

import css from './KesiapanRilis.module.css'

// Panel dasbor untuk admin dan editor: apa yang belum siap sebelum situs dibuka untuk publik.
export async function KesiapanRilis({ user }: ServerProps) {
  const peran = (user as User | undefined)?.peran
  if (!peran || peran === 'kontributor') return null

  let data: DataKesiapan | null = null
  try {
    data = await getKesiapanRilis()
  } catch {
    data = null
  }

  const wajib = data?.butir.filter((b) => b.tingkat === 'wajib') ?? []
  const siapWajib = wajib.filter((b) => b.siap).length

  return (
    <section className={css.panel} aria-labelledby="kesiapan-judul">
      <div className={css.kepala}>
        <h2 id="kesiapan-judul" className={css.judul}>
          Kesiapan rilis
        </h2>
        <p className={css.ringkas}>
          {data
            ? `${siapWajib} dari ${wajib.length} butir wajib siap. `
            : 'Kesiapan belum bisa dihitung. Muat ulang halaman ini. '}
          {produksi()
            ? `Situs publik ${situsTerkunci() ? 'masih terkunci' : 'sudah terbuka'}.`
            : 'Ini bukan situs produksi, jadi isinya bisa berbeda dengan situs publik.'}
        </p>
      </div>
      {data ? (
        <ul className={css.daftar}>
          {data.butir.map((b) => (
            <li key={b.kunci} className={css.butir}>
              <span className={css.tanda} data-siap={b.siap}>
                {b.siap ? 'Siap' : 'Belum'}
              </span>
              <div className={css.isi}>
                <p className={css.label}>
                  {b.label}
                  {b.tingkat === 'saran' ? <span className={css.saran}>Saran</span> : null}
                </p>
                {b.catatan ? <p className={css.catatan}>{b.catatan}</p> : null}
              </div>
              {b.siap ? null : (
                <Link href={b.tautan} className={css.perbaiki}>
                  Perbaiki<span className={css.tersembunyi}> {b.label}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
