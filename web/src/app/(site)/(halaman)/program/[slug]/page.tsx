import type { Metadata } from 'next'
import { Link } from '@/components/kerangka/TransisiHalaman'
import { notFound } from 'next/navigation'

import { ogCadangan } from '@/app/(site)/ogCadangan'
import { BadgeStatus } from '@/components/dasar/BadgeStatus'
import { JudulSeksi } from '@/components/dasar/JudulSeksi'
import { LABEL_KLASTER, LABEL_STATUS } from '@/components/dasar/label'
import { TagKlaster } from '@/components/dasar/TagKlaster'
import { Tombol } from '@/components/dasar/Tombol'
import { FotoGambar } from '@/components/program/FotoGambar'
import { KartuProgram } from '@/components/program/KartuProgram'
import { labelLokasi } from '@/components/program/lokasi'
import { getPengaturan } from '@/server/pengaturan'
import { getProgramBySlug, getProgramLain, getSlugProgram } from '@/server/program'
import { formatTanggal } from '../../tanggal'
import styles from './detail.module.css'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const slug = await getSlugProgram()
  return slug.map((s) => ({ slug: s }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const program = await getProgramBySlug((await params).slug)
  if (!program) return { title: 'Program tidak ditemukan' }
  const og = program.foto?.ukuran.og
  return {
    title: program.nama,
    description: program.subjudul,
    alternates: { canonical: `/program/${program.slug}` },
    openGraph: {
      type: 'article',
      locale: 'id_ID',
      siteName: 'Manguyung Maratua 2027',
      title: program.nama,
      description: program.subjudul,
      images: og
        ? [{ url: og.url, width: og.width, height: og.height, alt: program.foto?.alt }]
        : [ogCadangan],
    },
  }
}

export default async function DetailProgram({ params }: Props) {
  const { slug } = await params
  const program = await getProgramBySlug(slug)
  if (!program) notFound()

  const [lain, pengaturan] = await Promise.all([
    getProgramLain(slug, program.klaster),
    getPengaturan(),
  ])
  const lokasi = labelLokasi(program.kampung)
  const klaster = LABEL_KLASTER[program.klaster]
  const paragrafKenapa = program.kenapa?.split(/\n\s*\n/).filter(Boolean) ?? []
  const penerjunan = formatTanggal(pengaturan.tanggalPenerjunan)
  const penarikan = formatTanggal(pengaturan.tanggalPenarikan)

  return (
    <>
      <header id="hero" className={styles.hero} data-klaster={program.klaster}>
        {program.foto ? (
          <FotoGambar gambar={program.foto} className={styles.latar} sizes="100vw" prioritas />
        ) : (
          <div className={styles.latarIlustrasi} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- ilustrasi statis landing */}
            <img src="/landing/bab1/1920/bab1-04-laut.webp" width={1920} height={1080} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element -- ilustrasi statis landing */}
            <img
              className={styles.penyu}
              src="/landing/bab1/960/bab1-06-penyu.webp"
              width={960}
              height={540}
              alt=""
            />
          </div>
        )}

        <div className={styles.alasHero}>
          <div className={`wadah ${styles.isiHero}`}>
            <nav aria-label="Breadcrumb">
              <ol className={styles.remah}>
                <li>
                  <Link href="/program">Program</Link>
                </li>
                <li>
                  <Link href={`/program?klaster=${program.klaster}`}>{klaster}</Link>
                </li>
                <li aria-current="page">{program.nama}</li>
              </ol>
            </nav>
            <div className={styles.meta}>
              <TagKlaster klaster={program.klaster} />
              <BadgeStatus status={program.status} />
            </div>
            <h1 className={styles.judul}>{program.nama}</h1>
            <p className={styles.subjudul}>{program.subjudul}</p>
            <p className={styles.lokasi}>{lokasi}</p>
          </div>
        </div>
      </header>

      <div className={`wadah ${styles.badan}`}>
        <div className={styles.utama}>
          {paragrafKenapa.length > 0 ? (
            <section className={styles.bagian} aria-labelledby="kenapa">
              <JudulSeksi id="kenapa" ukuran="sedang">
                <strong>Kenapa</strong> program ini?
              </JudulSeksi>
              {paragrafKenapa.map((p, i) => (
                <p key={i} className={styles.paragraf}>
                  {p}
                </p>
              ))}
            </section>
          ) : null}

          {program.tujuan.length > 0 ? (
            <section className={styles.bagian} aria-labelledby="tujuan">
              <JudulSeksi id="tujuan" ukuran="sedang">
                <strong>Tujuan</strong>
              </JudulSeksi>
              <ul className={styles.butir}>
                {program.tujuan.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {program.kegiatan.length > 0 ? (
            <section className={styles.bagian} aria-labelledby="kegiatan">
              <JudulSeksi id="kegiatan" ukuran="sedang">
                <strong>Kegiatan</strong>
              </JudulSeksi>
              <ol className={styles.nomor} data-klaster={program.klaster}>
                {program.kegiatan.map((k, i) => (
                  <li key={i}>{k}</li>
                ))}
              </ol>
            </section>
          ) : null}

          {program.bersamaSiapa ? (
            <section className={styles.bagian} aria-labelledby="bersama">
              <JudulSeksi id="bersama" ukuran="sedang">
                Bersama <strong>siapa</strong>
              </JudulSeksi>
              <p className={`${styles.paragraf} ${styles.redup}`}>{program.bersamaSiapa}</p>
            </section>
          ) : null}

          <section className={styles.bagian} aria-labelledby="progress">
            <JudulSeksi id="progress" ukuran="sedang">
              Riwayat <strong>progress</strong>
            </JudulSeksi>
            {penerjunan ? (
              <p className={styles.petunjuk}>
                Diperbarui oleh klaster selama KKN,{' '}
                {penarikan ? `${penerjunan} sampai ${penarikan}` : `mulai ${penerjunan}`}.
              </p>
            ) : null}
            <div className={styles.progressKosong}>
              <p className={styles.progressJudul}>Belum ada catatan progress</p>
              <p>Progress akan diperbarui selama KKN{penerjunan ? `, mulai ${penerjunan}` : ''}.</p>
            </div>
          </section>
        </div>

        <aside className={styles.samping} aria-label="Ringkasan program">
          <dl className={styles.info}>
            <div>
              <dt>Klaster</dt>
              <dd>{klaster}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{LABEL_STATUS[program.status]}</dd>
            </div>
            <div>
              <dt>Lokasi</dt>
              <dd>{lokasi}</dd>
            </div>
            {program.waktu ? (
              <div>
                <dt>Waktu</dt>
                <dd>{program.waktu}</dd>
              </div>
            ) : null}
          </dl>
          {pengaturan.proposalUrl ? (
            <Tombol varian="utama" href={pengaturan.proposalUrl} download lebar>
              Unduh proposal
            </Tombol>
          ) : null}
        </aside>
      </div>

      {program.contoh ? <p className={styles.contoh}>Contoh isi, bukan data asli</p> : null}

      {lain.length > 0 ? (
        <section className={`wadah ${styles.lain}`} aria-labelledby="program-lain">
          <JudulSeksi id="program-lain" ukuran="sedang">
            Program lain di klaster <strong>{klaster}</strong>
          </JudulSeksi>
          <div className={styles.kisiLain}>
            {lain.map((p) => (
              <KartuProgram key={p.slug} program={p} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
