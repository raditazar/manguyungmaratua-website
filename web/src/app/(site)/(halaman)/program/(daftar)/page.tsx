import type { Metadata } from 'next'
import { Suspense } from 'react'

import { JudulSeksi } from '@/components/dasar/JudulSeksi'
import { PageHeader } from '@/components/dasar/PageHeader'
import { Tombol } from '@/components/dasar/Tombol'
import { TANPA_FILTER } from '@/components/program/filter'
import { ProgramDenganFilter } from '@/components/program/ProgramDenganFilter'
import { TampilanProgram } from '@/components/program/TampilanProgram'
import { getPengaturan } from '@/server/pengaturan'
import { getProgramList } from '@/server/program'
import styles from './program.module.css'

export const metadata: Metadata = {
  title: 'Program',
  description:
    'Program kerja tim KKN Manguyung Maratua 2027 di Teluk Harapan dan Payung-Payung, dikelompokkan per klaster.',
  alternates: { canonical: '/program' },
}

export default async function ProgramPage() {
  const [program, { proposalUrl }] = await Promise.all([getProgramList(), getPengaturan()])
  const jumlahKlaster = new Set(program.map((p) => p.klaster)).size
  const jumlahKampung = new Set(program.flatMap((p) => p.kampung)).size
  const adaContoh = program.some((p) => p.contoh)

  return (
    <>
      <div className={`wadah ${styles.kepala}`}>
        <PageHeader
          penanda="Program kerja 2027"
          judul="Yang kami kerjakan di Maratua"
          pengantar={
            program.length > 0
              ? `${program.length} program, dirancang bersama warga Teluk Harapan dan Payung-Payung. Pilih klaster atau kampung untuk melihat apa yang sedang kami kerjakan.`
              : 'Program kerja tim sedang disiapkan bersama warga Teluk Harapan dan Payung-Payung.'
          }
        />
        {program.length > 0 ? (
          <dl className={styles.angka}>
            <div>
              <dt>program</dt>
              <dd>{program.length}</dd>
            </div>
            <div>
              <dt>klaster</dt>
              <dd>{jumlahKlaster}</dd>
            </div>
            <div>
              <dt>kampung</dt>
              <dd>{jumlahKampung}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      {adaContoh ? <p className={styles.contoh}>Contoh isi, bukan data asli</p> : null}

      {program.length > 0 ? (
        <Suspense fallback={<TampilanProgram program={program} filter={TANPA_FILTER} />}>
          <ProgramDenganFilter program={program} />
        </Suspense>
      ) : (
        <section className={`wadah ${styles.belumAda}`} aria-labelledby="judul-belum-ada">
          <h2 id="judul-belum-ada">Daftar program belum terbit</h2>
          <p>Ikuti @manguyungmaratua untuk kabar terbaru.</p>
        </section>
      )}

      {proposalUrl ? (
        <section className={styles.ajakan} aria-labelledby="judul-ajakan">
          <div className={`wadah ${styles.ajakanIsi}`}>
            <div>
              <JudulSeksi id="judul-ajakan">
                Ingin ikut <strong>mendukung</strong> program di Maratua?
              </JudulSeksi>
              <p>Proposal berisi rincian program, kebutuhan, dan bentuk kerja sama.</p>
            </div>
            <Tombol varian="utama" href={proposalUrl} download>
              Unduh proposal
            </Tombol>
          </div>
        </section>
      ) : null}
    </>
  )
}
