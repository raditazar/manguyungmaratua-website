import type { Metadata } from 'next'

import { ogCadangan } from '@/app/(site)/ogCadangan'
import { JudulSeksi } from '@/components/dasar/JudulSeksi'
import { Tombol } from '@/components/dasar/Tombol'
import { BentoGaleri } from '@/components/maratua/BentoGaleri'
import { CaraKeSana } from '@/components/maratua/CaraKeSana'
import { PetaKampung } from '@/components/maratua/PetaKampung'
import { TabJaga } from '@/components/maratua/TabJaga'
import { FotoGambar } from '@/components/program/FotoGambar'
import { getMaratua } from '@/server/maratua'
import { getPengaturan } from '@/server/pengaturan'
import { getProgramList } from '@/server/program'
import { KAMPUNG_DARI_KUNCI } from '@/types/contract'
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
    { nilai: new Set(program.map((p) => p.klaster)).size, label: 'klaster' },
    { nilai: new Set(program.flatMap((p) => p.kampung)).size, label: 'kampung' },
    ...(hari ? [{ nilai: hari, label: 'hari di Maratua' }] : []),
  ]
  const penerjunan = formatTanggal(pengaturan.tanggalPenerjunan)

  return (
    <>
      <div className={styles.alasHero}>
        <header className={styles.hero}>
          {fotoHero ? (
            <FotoGambar
              gambar={fotoHero}
              className={styles.latarHero}
              sizes="(min-width: 90rem) 1392px, 100vw"
              prioritas
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- ilustrasi statis landing
            <img
              className={styles.latarHero}
              src="/landing/bab1/1920/bab1-04-laut.webp"
              width={1920}
              height={1080}
              alt=""
              fetchPriority="high"
            />
          )}
          <div className={styles.isiHero}>
            <div className={styles.teksHero}>
              <h1 className={styles.judulHero}>{JUDUL}</h1>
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
        </header>
      </div>

      {maratua.contoh && <p className={styles.contoh}>Contoh isi, bukan data asli</p>}

      {galeri.length > 0 && (
        <section className={`wadah ${styles.seksi}`} aria-labelledby="judul-cerita">
          <div className={styles.pembuka}>
            <JudulSeksi id="judul-cerita">
              Setiap sudut punya <strong>cerita</strong>
            </JudulSeksi>
            <p>
              Laguna, gua, dermaga, dan pantai tempat penyu bertelur. Foto diambil tim saat survei
              pra-KKN.
            </p>
          </div>
          <BentoGaleri foto={galeri} />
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
          <JudulSeksi id="judul-profil">
            Mengenal <strong>Maratua</strong>
          </JudulSeksi>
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
        <section className={`wadah ${styles.seksi}`} aria-labelledby="judul-jaga">
          <TabJaga
            kartu={jaga}
            idJudul="judul-jaga"
            judul={
              <JudulSeksi id="judul-jaga">
                Yang kami <strong>jaga</strong> bersama warga
              </JudulSeksi>
            }
          />
        </section>
      )}

      {program.length > 0 && (
        <section className={`wadah ${styles.seksi}`} aria-labelledby="judul-angka">
          <div className={styles.kepalaAngka}>
            <JudulSeksi id="judul-angka">
              KKN 2027 dalam <strong>angka</strong>
            </JudulSeksi>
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

      <section
        id="cara-ke-maratua"
        className={`wadah ${styles.seksi} ${styles.kunjungan}`}
        aria-labelledby="judul-cara"
      >
        <PetaKampung kampung={kampung} jumlahProgram={jumlahProgram} />
        <div className={styles.teksKunjungan}>
          <JudulSeksi id="judul-cara">
            Cara ke <strong>Maratua</strong>
          </JudulSeksi>
          <CaraKeSana rute={caraKeSana} idJudul="judul-cara" />
        </div>
      </section>

      <section className={`wadah ${styles.seksi} ${styles.akhir}`} aria-labelledby="judul-jurnal">
        <JudulSeksi id="judul-jurnal">
          Cerita <strong>terbaru</strong> dari Maratua
        </JudulSeksi>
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
    </>
  )
}
