import type { Metadata } from 'next'

import { fontJudul } from '@/app/(site)/fonts'
import { ogCadangan } from '@/app/(site)/ogCadangan'
import { Tombol } from '@/components/dasar/Tombol'
import { PosterBab } from '@/components/landing/PosterBab'
import { BentoGaleri } from '@/components/maratua/BentoGaleri'
import { BentoJaga } from '@/components/maratua/BentoJaga'
import { CaraKeSana } from '@/components/maratua/CaraKeSana'
import { HeroEkspansi } from '@/components/maratua/HeroEkspansi'
import { PetaKampung } from '@/components/maratua/PetaKampung'
import { FotoGambar } from '@/components/program/FotoGambar'
import { getMaratua } from '@/server/maratua'
import { getPengaturan } from '@/server/pengaturan'
import { getProgramList } from '@/server/program'
import { KAMPUNG_DARI_KUNCI, KLASTER_INTI } from '@/types/contract'
import { KeadaanKosong } from '../KeadaanKosong'
import { formatTanggal } from '../tanggal'
import styles from './maratua.module.css'

const JUDUL = 'Maratua, pulau atol di ujung timur Berau'
const PENGANTAR =
  'Pulau berbentuk cincin di Laut Sulawesi, Kalimantan Timur. Di sini tim Manguyung tinggal dan bekerja bersama warga Teluk Harapan dan Payung-Payung selama KKN 2027.'

export async function generateMetadata(): Promise<Metadata> {
  const { fotoHero } = await getMaratua()
  const og = fotoHero?.ukuran.og
  return {
    title: 'Maratua',
    description: PENGANTAR,
    alternates: { canonical: '/maratua' },
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      siteName: 'Manguyung Maratua 2027',
      title: JUDUL,
      description: PENGANTAR,
      images: og
        ? [{ url: og.url, width: og.width, height: og.height, alt: fotoHero?.alt }]
        : [ogCadangan],
    },
  }
}

// Lama KKN dihitung dari tanggal di Pengaturan, termasuk hari penerjunan dan penarikan.
function hitungHari(mulai: string | null, selesai: string | null): number | null {
  if (!mulai || !selesai) return null
  const hari = Math.round((Date.parse(selesai) - Date.parse(mulai)) / 86_400_000) + 1
  return hari > 0 ? hari : null
}

export default async function MaratuaPage() {
  const [maratua, program, pengaturan] = await Promise.all([
    getMaratua(),
    getProgramList(),
    getPengaturan(),
  ])
  const { fotoHero, kartuHero, galeri, profil, fotoProfil, jaga, kampung, caraKeSana } = maratua

  const jumlahProgram = {
    telukHarapan: program.filter((p) => p.kampung.includes(KAMPUNG_DARI_KUNCI.telukHarapan)).length,
    payungPayung: program.filter((p) => p.kampung.includes(KAMPUNG_DARI_KUNCI.payungPayung)).length,
  }
  const hari = hitungHari(pengaturan.tanggalPenerjunan, pengaturan.tanggalPenarikan)
  const angka = [
    { nilai: program.length, label: 'program kerja' },
    { nilai: KLASTER_INTI.length, label: 'klaster' },
    { nilai: new Set(program.flatMap((p) => p.kampung)).size, label: 'kampung' },
    ...(hari ? [{ nilai: hari, label: 'hari di Maratua' }] : []),
  ]
  const penerjunan = formatTanggal(pengaturan.tanggalPenerjunan)

  return (
    <div className={`${fontJudul.variable} ${styles.halaman}`}>
      <HeroEkspansi className={styles.hero} bisaGerak={!!fotoHero}>
        <div className={styles.panggung}>
          <div className={styles.latar} aria-hidden="true">
            <PosterBab bab={1} prioritas tanpa={['bab1-06-penyu']} />
          </div>
          {fotoHero && (
            <div className={styles.bingkai}>
              <FotoGambar gambar={fotoHero} className={styles.fotoHero} sizes="100vw" prioritas />
            </div>
          )}
          <div className={styles.redup} aria-hidden="true" />
          <h1 id="judul-hero" className={styles.judulHero}>
            <span className={styles.barisUtama}>Maratua</span>
            <span className="sr-only">, </span>
            <span className={styles.barisKedua}>
              <span className={styles.frasa}>Pulau atol</span>{' '}
              <span className={styles.frasa}>di ujung timur Berau</span>
            </span>
          </h1>
          {fotoHero && (
            <p className={styles.petunjuk} aria-hidden="true">
              Gulir untuk membuka
            </p>
          )}
          <div className={styles.isiHero} data-teks-akhir>
            <div className={styles.barisHero}>
              <div className={styles.teksHero}>
                <p className={styles.judulAkhir} aria-hidden="true">
                  {JUDUL}
                </p>
                <p>{PENGANTAR}</p>
              </div>
              <div className={styles.kartuHero}>
                {kartuHero.foto && (
                  <FotoGambar gambar={kartuHero.foto} className={styles.fotoKartu} sizes="88px" />
                )}
                <div>
                  <p className={styles.judulKartu}>{kartuHero.judul}</p>
                  <p>{kartuHero.isi}</p>
                  <a href="#cara-ke-maratua" className={styles.tautanKartu}>
                    Lihat cara ke sana
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </HeroEkspansi>

      {galeri.length > 0 && (
        <section className={styles.seksi} aria-labelledby="judul-cerita">
          <BentoGaleri
            foto={galeri}
            judul={
              <h2 id="judul-cerita" className={styles.judul}>
                Setiap sudut punya <strong>cerita</strong>
              </h2>
            }
            isi="Laguna, gua, dermaga, dan pantai tempat penyu bertelur. Foto diambil tim saat survei pra-KKN."
          />
        </section>
      )}

      <section
        className={`${styles.profil} ${fotoProfil ? '' : styles.tanpaFoto}`}
        aria-labelledby="judul-profil"
      >
        {fotoProfil && (
          <FotoGambar
            gambar={fotoProfil}
            className={styles.fotoProfil}
            sizes="(min-width: 64rem) 50vw, 100vw"
          />
        )}
        <div className={styles.panelProfil}>
          <h2 id="judul-profil" className={styles.judul}>
            Mengenal <strong>Maratua</strong>
          </h2>
          <dl className={styles.daftarProfil}>
            {profil.map((p) => (
              <div key={p.judul}>
                <dt>{p.judul}</dt>
                <dd>{p.isi}</dd>
              </div>
            ))}
          </dl>
          <Tombol varian="utama" href="/program">
            Lihat program di Maratua
          </Tombol>
        </div>
      </section>

      {jaga.length > 0 && (
        <section className={styles.seksi} aria-labelledby="judul-jaga">
          <h2 id="judul-jaga" className={styles.judul}>
            Yang kami <strong>jaga</strong> bersama warga
          </h2>
          <BentoJaga kartu={jaga} />
        </section>
      )}

      {program.length > 0 && (
        <section className={styles.seksi} aria-labelledby="judul-angka">
          <div className={styles.kepalaAngka}>
            <h2 id="judul-angka" className={styles.judul}>
              KKN 2027 dalam <strong>angka</strong>
            </h2>
            <p>
              Angka dari rencana program dan jadwal KKN. Data dampak menyusul setelah program
              berjalan.
            </p>
          </div>
          <dl className={styles.angka}>
            {angka.map((a) => (
              <div key={a.label}>
                <dt>{a.label}</dt>
                <dd>{a.nilai}</dd>
              </div>
            ))}
          </dl>
          {pengaturan.proposalUrl && (
            <Tombol varian="utama" href={pengaturan.proposalUrl} download>
              Unduh proposal
            </Tombol>
          )}
        </section>
      )}

      <section id="cara-ke-maratua" className={styles.seksi} aria-labelledby="judul-cara">
        <h2 id="judul-cara" className={`${styles.judul} ${styles.judulTengah}`}>
          Cara ke <strong>Maratua</strong>
        </h2>
        <CaraKeSana
          rute={caraKeSana}
          idJudul="judul-cara"
          peta={<PetaKampung kampung={kampung} jumlahProgram={jumlahProgram} />}
        />
      </section>

      <section className={`${styles.seksi} ${styles.jurnal}`} aria-labelledby="judul-jurnal">
        <h2 id="judul-jurnal" className={styles.judul}>
          Cerita <strong>terbaru</strong> dari Maratua
        </h2>
        <KeadaanKosong
          tingkat="h3"
          judul="Cerita pertama menyusul"
          aksi={
            <Tombol varian="sekunder" href={pengaturan.instagram.href} rel="noopener">
              Ikuti di Instagram
            </Tombol>
          }
        >
          Jurnal tim terbit setelah penerjunan{penerjunan ? `, ${penerjunan}` : ''}. Sementara itu,
          kabar dari Maratua ada di {pengaturan.instagram.label.replace('Instagram ', '')}.
        </KeadaanKosong>
      </section>
    </div>
  )
}
