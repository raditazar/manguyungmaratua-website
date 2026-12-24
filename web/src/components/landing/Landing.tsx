import { Link } from '@/components/kerangka/TransisiHalaman'
import type { CSSProperties } from 'react'

import { formatTanggal } from '@/app/(site)/(halaman)/tanggal'
import { LABEL_KLASTER } from '@/components/dasar/label'
import { BadgeStatus } from '@/components/dasar/BadgeStatus'
import { TagKlaster } from '@/components/dasar/TagKlaster'
import { Tombol } from '@/components/dasar/Tombol'
import { FotoGambar } from '@/components/program/FotoGambar'
import { KartuProgram } from '@/components/program/KartuProgram'
import { labelLokasi } from '@/components/program/lokasi'
import { CAHAYA_KLASTER, KATA_MASALAH, PIN_KAMPUNG } from '@/scenes/config'
import { getProgramBySlug } from '@/server/program'
import {
  KAMPUNG_DARI_KUNCI,
  LABEL_KAMPUNG,
  URUTAN_KLASTER,
  URUTAN_MASALAH,
  type HalamanMaratua,
  type HalamanTim,
  type Mitra,
  type KunciKampung,
  type Pengaturan,
  type ProgramRingkas,
  type TeksLanding,
} from '@/types/contract'
import { Panggung } from './Panggung'
import { PosterBab } from './PosterBab'
import styles from './Landing.module.css'

export interface DataLanding {
  teks: TeksLanding
  kampung: HalamanMaratua['kampung']
  program: ProgramRingkas[]
  mitra: Mitra[]
  tim: HalamanTim
  pengaturan: Pengaturan
}

const KUNCI_KAMPUNG: KunciKampung[] = ['telukHarapan', 'payungPayung']

// Angka hanya dari data nyata: bila belum ada, angka dan token {jumlah} dihapus.
function isiJumlah(teks: string, jumlah: number) {
  if (jumlah > 0) return teks.replace('{jumlah}', String(jumlah))
  const tanpa = teks.replace(/\{jumlah\}\s*/, '')
  return tanpa.charAt(0).toUpperCase() + tanpa.slice(1)
}

function posisi(d: number[], m: number[]) {
  return {
    '--x': `${d[0]}%`,
    '--y': `${d[1]}%`,
    '--mx': `${m[0]}%`,
    '--my': `${m[1]}%`,
    ...(d[2] === undefined ? {} : { '--d': `${d[2]}vw`, '--md': `${m[2]}vw` }),
  } as CSSProperties
}

type Tahap = 'persiapan' | 'penerjunan' | 'pelaksanaan'

// Penanda "Sekarang di sini" dihitung dari tanggal di Pengaturan, jadi tidak perlu diisi admin.
function tahapSekarang(penerjunan: string | null, penarikan: string | null) {
  const hari = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Makassar' })
  const kini = hari.format(new Date())
  if (!penerjunan || kini < hari.format(new Date(penerjunan))) return 'persiapan'
  if (kini === hari.format(new Date(penerjunan))) return 'penerjunan'
  if (!penarikan || kini <= hari.format(new Date(penarikan))) return 'pelaksanaan'
  return 'selesai'
}

async function AlasanProgram({ slug }: { slug: string }) {
  const alasan = (await getProgramBySlug(slug))?.kenapa?.trim().split(/\n\s*\n/)[0]
  if (!alasan || alasan.startsWith('[')) return null
  return <p>{alasan}</p>
}

export function Landing({ teks, kampung, program, tim, mitra, pengaturan }: DataLanding) {
  const { tanggalPenerjunan, tanggalPenarikan, proposalUrl } = pengaturan
  const tanggalTerjun = formatTanggal(tanggalPenerjunan)
  const tanggalTarik = formatTanggal(tanggalPenarikan)
  const jumlahAnggota = URUTAN_KLASTER.reduce((n, k) => n + tim.klaster[k].length, 0)
  const unggulan = teks.bab5.programUnggulan
    .map((slug) => program.find((p) => p.slug === slug))
    .filter((p) => p !== undefined)
  const kartuProgram = (unggulan.length > 0 ? unggulan : program).slice(0, 5)
  const tahap = tahapSekarang(tanggalPenerjunan, tanggalPenarikan)

  const jejak: { kunci: Tahap; judul: string; waktu: string | null }[] = [
    { kunci: 'persiapan', judul: 'Persiapan', waktu: teks.bab6.persiapan },
    { kunci: 'penerjunan', judul: 'Penerjunan', waktu: tanggalTerjun },
    {
      kunci: 'pelaksanaan',
      judul: 'Pelaksanaan',
      waktu:
        tanggalTerjun && tanggalTarik
          ? `${tanggalTerjun} sampai ${tanggalTarik}`
          : tanggalTerjun && `Mulai ${tanggalTerjun}`,
    },
  ]

  // Dipakai dua kali: kartu poster dan panel 3D. Formatnya sama untuk kedua kampung.
  function isiKampung(k: KunciKampung) {
    const blok = kampung[k]
    const ringkasan = blok.ringkasan?.trim()
    const slug = KAMPUNG_DARI_KUNCI[k]
    const jumlah = program.filter((p) => p.kampung.includes(slug)).length
    return (
      <>
        {blok.foto ? (
          <FotoGambar
            gambar={blok.foto}
            className={styles.fotoKartu}
            sizes="(min-width: 48rem) 560px, 100vw"
          />
        ) : null}
        <h3 className={styles.judulKartu}>{LABEL_KAMPUNG[slug]}</h3>
        <p>
          {ringkasan && !ringkasan.startsWith('[Deskripsi 2 kalimat:')
            ? ringkasan
            : 'Kampung pesisir di sisi laguna.'}
        </p>
        {blok.kalimatWarga ? (
          <blockquote className={styles.kutipan}>{blok.kalimatWarga}</blockquote>
        ) : null}
        {jumlah > 0 ? <p className={styles.keterangan}>{jumlah} program di kampung ini</p> : null}
      </>
    )
  }

  return (
    <>
      <div className={styles.cerita}>
        <Panggung className={styles.panggung} teksPemuat={teks.pemuat}>
          <section
            className={`${styles.layar} ${styles.bab1}`}
            aria-labelledby="bab-1"
            data-segmen="diam-1"
            data-layar
          >
            <PosterBab bab={1} prioritas />
            <div className={styles.pembuka}>
              <h1 id="bab-1" className={styles.hero}>
                {teks.bab1.judul}
              </h1>
              <p className={styles.kalimatHero}>{teks.bab1.kalimat}</p>
              <p className={styles.ajakan}>{teks.bab1.ajakan}</p>
            </div>
          </section>

          <section className={styles.bab2} aria-labelledby="bab-2" data-segmen="diam-2">
            <div className={styles.layar} data-layar>
              <PosterBab
                bab={2}
                peta={KUNCI_KAMPUNG.map((k) => (
                  <a
                    key={k}
                    href={`#kampung-${KAMPUNG_DARI_KUNCI[k]}`}
                    className={styles.pin}
                    data-pin={k}
                    style={{ left: `${PIN_KAMPUNG[k][0]}%`, top: `${PIN_KAMPUNG[k][1]}%` }}
                  >
                    <span className={styles.titikPin} aria-hidden="true" />
                    <span className={styles.labelPin}>{LABEL_KAMPUNG[KAMPUNG_DARI_KUNCI[k]]}</span>
                  </a>
                ))}
              />
              <div className={`wadah ${styles.rakPanel}`}>
                <div className={styles.pengantarAtol}>
                  <h2 id="bab-2" className={styles.judulPanel}>
                    {teks.bab2.judul}
                  </h2>
                  <p>{teks.bab2.isi}</p>
                  <Link href="/maratua" className={styles.tautanPanel}>
                    Kenali Maratua lebih jauh
                  </Link>
                </div>
                <div className={styles.panel} id="panel-maratua" data-panel data-lenis-prevent>
                  <div aria-live="polite">
                    {KUNCI_KAMPUNG.map((k) => (
                      <div key={k} className={styles.isiPanel} data-isi={k} hidden>
                        {isiKampung(k)}
                      </div>
                    ))}
                  </div>
                  {/* Hanya tampil di mode 3D; di poster kedua kampung sudah terurai di bawah peta. */}
                  <ul className={styles.pilihan} aria-label="Pilih kampung">
                    {KUNCI_KAMPUNG.map((k) => (
                      <li key={k}>
                        <button type="button" data-pilih={k} aria-pressed="false">
                          {LABEL_KAMPUNG[KAMPUNG_DARI_KUNCI[k]]}
                          <span className={styles.aksiPilih} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className={styles.pita}>
              <ul className={`wadah ${styles.daftarKartu}`}>
                {KUNCI_KAMPUNG.map((k) => (
                  <li
                    key={k}
                    id={`kampung-${KAMPUNG_DARI_KUNCI[k]}`}
                    className={styles.kartu}
                    data-detail
                  >
                    {isiKampung(k)}
                    <Link href="/maratua" className={styles.tautanKartu}>
                      Lihat di halaman Maratua
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={styles.bab3} aria-labelledby="bab-3" data-segmen="diam-3">
            <div className={styles.layar} data-layar>
              <PosterBab bab={3} />
              {URUTAN_MASALAH.map((k) => (
                <a
                  key={k}
                  href={`#masalah-${k}`}
                  className={styles.kata}
                  data-kata={k}
                  style={posisi(KATA_MASALAH[k].d, KATA_MASALAH[k].m)}
                >
                  {teks.bab3.masalah[k].kata}
                </a>
              ))}
              <div className={`wadah ${styles.fokus}`}>
                <h2 id="bab-3" className={styles.judulLaut}>
                  Laut kami
                </h2>
                <p className={styles.kalimatLaut}>{teks.bab3.penutup}</p>
              </div>
            </div>
            <div className={styles.pita}>
              <ol className={`wadah ${styles.daftarKartu}`}>
                {URUTAN_MASALAH.map((k) => {
                  const m = teks.bab3.masalah[k]
                  return (
                    <li
                      key={k}
                      id={`masalah-${k}`}
                      className={styles.kartu}
                      data-masalah={k}
                      data-detail
                      data-lenis-prevent
                    >
                      <button
                        className={styles.tutup}
                        type="button"
                        data-tutup
                        aria-label="Tutup kartu"
                      >
                        ×
                      </button>
                      <h3 className={styles.judulKartu}>{m.kata}</h3>
                      <p className={styles.kalimatKartu}>{m.kalimat}</p>
                      <p>{m.isi}</p>
                      {m.program ? (
                        <>
                          <p className={styles.keterangan}>Program terkait: {m.program.nama}</p>
                          <Link href={`/program/${m.program.slug}`} className={styles.tautanKartu}>
                            Lihat program {m.program.nama}
                          </Link>
                        </>
                      ) : null}
                    </li>
                  )
                })}
              </ol>
            </div>
          </section>
          <section className={styles.bab4} aria-labelledby="bab-4" data-segmen="diam-4">
            <div className={styles.layar} data-layar>
              <PosterBab bab={4} />
              {URUTAN_KLASTER.map((k) => (
                <a
                  key={k}
                  href={`#klaster-${k}`}
                  className={styles.cahaya}
                  data-klaster={k}
                  data-cahaya={k}
                  style={posisi(CAHAYA_KLASTER[k].d, CAHAYA_KLASTER[k].m)}
                >
                  <span className={styles.labelCahaya}>{LABEL_KLASTER[k]}</span>
                  <span className={styles.bidang}>{teks.bab4.klaster[k].bidang}</span>
                  {tim.klaster[k].length > 0 && (
                    <span className={styles.bidang}>{tim.klaster[k].length} anggota</span>
                  )}
                </a>
              ))}
              <div className={`wadah ${styles.teksTim}`}>
                <h2 id="bab-4" className={styles.judulGelap}>
                  {isiJumlah(teks.bab4.judul, jumlahAnggota)}
                </h2>
                <p>{teks.bab4.isi}</p>
                <Link href="/tim" className={styles.tautanGelap}>
                  Kenalan dengan tim
                </Link>
              </div>
            </div>
            <div className={styles.pita}>
              <ul className={`wadah ${styles.daftarKartu}`}>
                {URUTAN_KLASTER.map((k) => {
                  const n = tim.klaster[k].length
                  return (
                    <li
                      key={k}
                      id={`klaster-${k}`}
                      className={styles.kartu}
                      data-detail
                      data-lenis-prevent
                    >
                      <button
                        className={styles.tutup}
                        type="button"
                        data-tutup
                        aria-label="Tutup profil"
                      >
                        ×
                      </button>
                      <TagKlaster klaster={k} />
                      <h3 className={styles.judulKartu}>{teks.bab4.klaster[k].bidang}</h3>
                      {n > 0 ? <p className={styles.keterangan}>{n} anggota</p> : null}
                      <p>{teks.bab4.klaster[k].fokus}</p>
                      <Link
                        href={n > 0 ? `/tim#klaster-${k}` : '/tim'}
                        className={styles.tautanKartu}
                      >
                        Lihat anggota {LABEL_KLASTER[k]}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          <section
            className={`${styles.layar} ${styles.bab5}`}
            aria-labelledby="bab-5"
            data-segmen="diam-5"
            data-layar
          >
            <PosterBab bab={5} />
            <div className={`wadah ${styles.teksProgram}`}>
              <h2 id="bab-5" className={styles.judulTerang}>
                {teks.bab5.judul}
              </h2>
              <p>{isiJumlah(teks.bab5.isi, program.length)}</p>
              <Link href="/program" className={styles.tautanTerang}>
                Lihat semua program
              </Link>
            </div>
            {kartuProgram.length > 0 ? (
              <ul className={styles.rakProgram} data-rak>
                {kartuProgram.map((p) => (
                  <li key={p.slug} data-program={p.slug}>
                    <KartuProgram program={p} />
                  </li>
                ))}
              </ul>
            ) : null}
            {kartuProgram.map((p) => (
              <dialog
                key={p.slug}
                id={`pratinjau-${p.slug}`}
                data-lenis-prevent
                className={styles.pratinjau}
                aria-labelledby={`judul-${p.slug}`}
              >
                <form method="dialog">
                  <button className={styles.tutup} aria-label="Tutup pratinjau" type="submit">
                    ×
                  </button>
                </form>
                <div className={styles.infoProgram}>
                  <TagKlaster klaster={p.klaster} />
                  <BadgeStatus status={p.status} />
                </div>
                <h3 id={`judul-${p.slug}`} className={styles.judulKartu}>
                  {p.nama}
                </h3>
                <p>{p.subjudul}</p>
                <p className={styles.keterangan}>{labelLokasi(p.kampung)}</p>
                <AlasanProgram slug={p.slug} />
                <Link href={`/program/${p.slug}`} className={styles.tautanKartu}>
                  Lihat detail program
                </Link>
              </dialog>
            ))}
          </section>

          <section
            className={`${styles.layar} ${styles.bab6}`}
            aria-labelledby="bab-6"
            data-segmen="diam-6"
            data-layar
            data-tahap={tahap === 'persiapan' ? 0 : tahap === 'penerjunan' ? 1 : 2}
          >
            <PosterBab bab={6} />
            <div className={`wadah ${styles.perjalanan}`}>
              <h2 id="bab-6" className={styles.judulTerang}>
                {teks.bab6.judul}
              </h2>
              <ol className={styles.jejak}>
                {jejak.map((j) => (
                  <li key={j.kunci} aria-current={j.kunci === tahap ? 'step' : undefined}>
                    <span className={styles.titikJejak} aria-hidden="true" />
                    <strong>{j.judul}</strong>
                    {j.waktu ? <span className={styles.waktu}>{j.waktu}</span> : null}
                    {j.kunci === tahap ? (
                      <span className={styles.sekarang}>Sekarang di sini</span>
                    ) : null}
                  </li>
                ))}
              </ol>
              {tahap === 'selesai' ? <p className={styles.sekarang}>KKN selesai</p> : null}
              <p className={styles.catatanJurnal}>
                {tanggalTerjun
                  ? `Jurnal dimulai saat KKN, ${tanggalTerjun}.`
                  : 'Jurnal dimulai saat KKN.'}
              </p>
            </div>
          </section>

          {proposalUrl ? (
            <div className={styles.rakCta}>
              <Tombol href={proposalUrl} download className={styles.cta}>
                Unduh proposal
              </Tombol>
            </div>
          ) : null}
          <section
            className={`${styles.layar} ${styles.bab7}`}
            aria-labelledby="bab-7"
            data-segmen="diam-7"
            data-layar
          >
            <PosterBab bab={7} />
            <div className={`wadah ${styles.penutup}`}>
              <h2 id="bab-7" className={styles.wordmark}>
                Manguyung Maratua
              </h2>
              <p className={styles.kalimatPenutup}>{teks.bab7.kalimat}</p>
              <div className={styles.aksi} data-aksi>
                {proposalUrl ? (
                  <>
                    <Tombol href={proposalUrl} download>
                      Unduh proposal
                    </Tombol>
                    <Link href="/mitra" className={styles.tautanTerangPutih}>
                      Jadi mitra
                    </Link>
                  </>
                ) : (
                  <Tombol href="/mitra">Jadi mitra</Tombol>
                )}
              </div>
              <LogoMitra mitra={mitra} />
            </div>
          </section>
        </Panggung>
      </div>
    </>
  )
}

export function LogoMitra({ mitra }: { mitra: Mitra[] }) {
  return (
    mitra.length > 0 && (
      <div className={styles.mitra} data-mitra>
        <div className={styles.logoMitra}>
          {mitra.slice(0, 6).map((m) => (
            <Link key={m.nama} href={m.tautan || '/mitra'} aria-label={m.nama}>
              <FotoGambar gambar={m.logo} sizes="110px" />
            </Link>
          ))}
        </div>
        <Link href="/mitra">Semua mitra dan sponsor</Link>
      </div>
    )
  )
}
