# DEV-PLAN: Rencana Fase 6 (Development)

Status: disetujui (susunan subfase), 11 Desember 2026
Rujukan: [PRD.md](PRD.md), [TECH-SPEC.md](TECH-SPEC.md), [DESIGN.md](DESIGN.md), [catatan-landing.md](catatan-landing.md), [CONTRIBUTING.md](CONTRIBUTING.md), `design/manguyung.pen`

Fase 6 dibagi mengikuti page di `design/manguyung.pen`. Setiap subfase memuat pekerjaan antarmuka (Lead) dan backend (Worker) untuk page yang sama. Diskusi dilakukan satu subfase per sesi, menjelang subfase itu dikerjakan.

## 1. Ritme setiap subfase

1. **Plan singkat.** Lead menulis tujuan, frame pen.dev yang dirujuk, dan daftar keputusan yang perlu diambil.
2. **Diskusi.** Pemilik proyek dan Lead membuka frame pen.dev yang sama dan memutuskan detail serta preferensi UI/UX. Hasilnya ditulis sebagai **Keputusan** di bagian subfase.
3. **Kontrak.** Lead menulis bagian fitur di `docs/CONTRACT.md`: fungsi server, tipe, aturan validasi, dan uji wajib.
4. **Kerja paralel.** Backend dan uji di worktree `api-worker` (branch `feat/api-worker`), antarmuka di worktree `ui-lead` (branch `feat/ui-lead`). Backend subfase berikutnya boleh dimulai saat antarmuka subfase sebelumnya masih berjalan.
5. **Gate kualitas.** Gate antislop baru di `anti-slop/gate-00N-*.md`, ditambah `pnpm lint`, `pnpm typecheck`, `pnpm test`, dan `pnpm build`.
6. **Demo dan persetujuan.** Dicek di lebar 375 dan 1440, dengan keyboard dan reduced motion. Merge ke `main` hanya atas keputusan pemilik proyek.

## 2. Peta page pen.dev ke subfase

| Page pen.dev | Frame utama | Subfase |
|---|---|---|
| 00 Style Guide | Komponen Dasar (tombol, tag klaster, badge status, chip filter); Komponen Halaman (navbar, footer, kartu program, progress item, page header, kartu jurnal, kartu anggota, slot logo, kartu album); Komponen Revisi Hari 4 (bento, kartu jurnal morph, judul seksi) | 6.1 |
| 01 Program | Desktop, Mobile, state Kosong, Memuat, Galat | 6.2 |
| 02 Detail Program | Desktop, Mobile, Mobile V1 (sebelum KKN), Tidak Ditemukan desktop dan HP | 6.2 |
| 03 Maratua | Hero, bento cerita, profil kampung, kartu jaga, angka, peta, jurnal terbaru | 6.3 |
| 06 Tim | DPL, anggota per klaster, struktur divisi | 6.4 |
| 07 Mitra & Sponsor | Alasan mendukung, logo per tingkat, ajakan kontak, state kosong | 6.4 |
| 08 Landing Storyboard | Komponen Landing, Bab 0–7 desktop dan HP, Fallback HP, Baris Transisi, kartu terbuka | 6.5 |
| 04 Jurnal, 05 Galeri | Daftar dan detail jurnal, galeri, Bento Terbuka, state kosong V1 | 6.7 (V2) |

## 3. Subfase

| Subfase | Antarmuka (Lead) | Backend (Worker) | Target |
|---|---|---|---|
| **6.0 Fondasi** | Scaffold `web/`, token, font, CI, halaman "Segera hadir" | Belum ada, sinkron branch saja | 14–20 Des 2026 |
| **6.1 Komponen dan kerangka** (page 00) | Semua komponen page 00 (React + CSS Modules), navbar dan footer di layout, katalog `/dev/komponen` | Users dan peran, alur review (tahap review, catatan revisi, hook server), Media (alt wajib, izin foto, ukuran hp/desktop/og), global Pengaturan, `getPengaturan()`, uji akses, admin berbahasa Indonesia | 21 Des 2026 – 3 Jan 2027 |
| **6.2 Program** (page 01, 02) | Daftar Program dengan filter klaster dan kampung, state kosong/memuat/galat, Detail Program (hero, varian tanpa foto, varian V1), program lainnya, 404, metadata dan OG | Koleksi Program, `getProgramList`, `getProgramBySlug`, `getProgramLain`, revalidasi, seed contoh, uji | 4–12 Jan 2027 |
| **6.3 Maratua** (page 03) | Hero dengan kartu dua kampung, bento dan Bento Terbuka, profil, kartu jaga bertab, angka, peta lukisan atol dengan dua pin setara yang bisa diketuk dan atribusi OSM, Cara ke Maratua, keadaan kosong jurnal | Global Halaman Maratua (dua blok kampung identik), `getMaratua()`, jumlah program per kampung | 11–19 Jan 2027 |
| **6.4 Tim dan Mitra** (page 06, 07) | DPL, anggota per klaster dengan avatar inisial, struktur divisi; logo per tingkat, ajakan kontak, state kosong | Koleksi Anggota/DPL dan Mitra, `getTim()`, `getMitra()`, uji | 18–26 Jan 2027 |
| **6.5 Landing** (page 08) | 6.5a poster dan HTML semua bab; 6.5b mesin Three.js dan Bab 0–3, termasuk gerak idle (DESIGN.md 7.3); 6.5c Bab 4–7, transisi, dan gerak idle bab itu; 6.5d kartu kampung/masalah/klaster, indikator bab, Lewati cerita, uji HP | Global Teks Landing, `getTeksLanding()` | 11 Jan – 7 Feb 2027 |
| **6.6 QA dan rilis V1** | Perbaikan, checklist PRD 10, gate rilis, komponen admin yang menyembunyikan Publish untuk kontributor | Playwright 375/1440, Lighthouse CI, sitemap dan robots, `pnpm export:content` | 8–21 Feb 2027 |
| **6.7 V2** (page 04, 05) | Jurnal, Galeri, riwayat progress di Detail Program, jurnal terbaru di Bab 6 | Jurnal, Album, Catatan progress, jadwal terbit, Draft Mode | Maret 2027 – 1 Juni 2027 |

Jalur kritis: 6.5 Landing. Bila sampai 31 Januari 2027 Bab 4–7 belum stabil di HP kelas menengah, V1 dirilis dengan versi poster untuk bab itu (PRD B4 tetap terpenuhi), dan 3D-nya menyusul.

Topik diskusi yang sudah terlihat dari pen.dev:
- **6.1:** chip filter dan tag klaster di HP; perilaku navbar saat scroll; isi menu HP; warna Multidisipliner.
- **6.2:** filter tersimpan di URL; urutan lima kelompok klaster; kapan state "Memuat" dipakai pada halaman statis.
- **6.3:** bagian jurnal di V1 (diputuskan: keadaan kosong sampai 6.7); gambar peta (diputuskan: lukisan atol Bab 2 untuk V1, peta nyata menyusul); isi kartu jaga (diputuskan: diatur admin di global Maratua).
- **6.4:** struktur divisi masuk V1 atau tidak (diputuskan: masuk, daftar diatur admin di global Halaman Tim); anggota yang tidak mau difoto (diputuskan: foto opsional dan hanya tampil dengan izin, tanpa foto memakai avatar inisial); urutan tingkat mitra (diputuskan: Sponsor utama, Pendukung, Media partner, label diatur admin).
- **6.5:** rasa scroll, batas waktu pemuat, ambang fallback, perahu Bab 7, besar dan kecepatan gerak idle, riak kursor (catatan-landing bagian 9 dan Pertanyaan terbuka).

---

## 6.0 Fondasi

**Keputusan (11 Desember 2026):**
- Font judul sementara **Fraunces** (OFL) lewat token `--font-display`. Font final menyusul dan cukup diganti di satu tempat.
- Database pengembangan: branch Neon `dev` lewat integrasi Vercel.
- Sebelum V1, URL publik menampilkan halaman "Segera hadir" dengan latar lukisan Bab 1 dan teks putih di atas gradasi tipis.
- Copy: "Maratua" / "Satu pulau atol, dua kampung, satu musim KKN bersama warga." / "Website lengkap hadir Februari 2027. Sementara itu, ikuti kami di Instagram dan TikTok @manguyungmaratua."
- Proposal belum final. Tombol unduh belum tampil; mulai 6.1 tombol muncul otomatis begitu PDF diunggah di Pengaturan.
- Deploy: `main` ke produksi, setiap PR mendapat URL pratinjau. Root Directory Vercel `web`.
- Teks Bab 1 dan halaman "Segera hadir" berwarna navy di atas langit, mengikuti frame pen.dev "Landing 1" (bukan putih). Kontras terukur minimal 4,5:1.
- Scroll halus memakai Lenis di semua halaman situs, mati saat `prefers-reduced-motion`.
- Build belum butuh database. Secret `DATABASE_URL_CI` baru diperlukan saat halaman mulai membaca data (6.1 dan seterusnya).

**Yang disiapkan pemilik proyek:**
1. Proyek Vercel dari repo dengan Root Directory `web`, integrasi Neon dan Vercel Blob.
2. Branch Neon `dev` (lokal) dan `ci` (build CI).
3. `web/.env` diisi sendiri (`DATABASE_URL`, `PAYLOAD_SECRET`, `BLOB_READ_WRITE_TOKEN`). Secret GitHub `DATABASE_URL_CI` menyusul di 6.1.

**Selesai bila:** `pnpm dev` membuka "Segera hadir" dan `/admin` di lokal, CI hijau, dan URL pratinjau Vercel bisa dibuka.

## 6.5 Landing

**Keputusan (13 Desember 2026):**
- 6.5 dikerjakan per bagian, setiap bagian satu siklus dengan diskusi dan merge sendiri. 6.5a: global Teks Landing dan semua bab sebagai HTML di atas poster. 6.5b: mesin Three.js dan Bab 0–3. 6.5c: Bab 4–7 dan transisi. 6.5d: kartu interaktif, indikator bab, Lewati cerita, uji HP.
- Poster memakai lapisan WebP yang sama dengan adegan 3D, ditumpuk lewat CSS. Posisi lapisan per bab (desktop dan HP) diukur dari frame page 08 dan disimpan di `web/src/scenes/config.ts`, supaya mesin 3D memakai data yang sama.
- Versi poster adalah versi tanpa 3D (PRD B4): tanpa indikator bab dan tanpa Lewati cerita, tombol Unduh proposal menempel di bawah sampai Bab 7. Isi kartu Bab 2 (kampung), Bab 3 (masalah), dan Bab 4 (klaster) tampil sebagai daftar statis di bawah poster.
- Kartu kampung Bab 2 memakai blok `kampung` dari global Halaman Maratua, jadi isinya cukup diisi di satu tempat.
- Angka di teks landing dihitung dari data: jumlah program per kampung, jumlah anggota, dan jumlah program. Teks admin memakai token `{jumlah}`; bila datanya belum ada, angkanya tidak ditampilkan.
- Penanda "Sekarang di sini" Bab 6 dihitung dari tanggal penerjunan dan penarikan di Pengaturan, tanpa field admin.
- `/` menampilkan landing di lokal dan pratinjau. Di produksi selama `SITE_LIVE` belum `true`, `/` tetap "Segera hadir".
- Theatre.js hanya alat penyetel di `next dev` (`?studio`). Angka hasil setelan disalin ke `scenes/config.ts`; Theatre tidak ikut ke bundle produksi.

**Keputusan 6.5b (13 Desember 2026):**
- Pemuat Bab 0 adalah poster Bab 1 itu sendiri: poster tampil langsung, di bawahnya bilah tipis (logo, teks pemuat, batang tanpa persen). Bila 3D belum siap dalam 8 detik, halaman tetap poster.
- Mode 3D memakai DOM yang sama dengan poster. Bab 1 sampai 3 dibungkus panggung dengan kanvas yang menempel; gambar poster disembunyikan saat 3D aktif.
- 3D hanya diaktifkan bila pembaca masih di Bab 1 saat siap, supaya scroll tidak melompat. Bila FPS di bawah 30 selama 2 detik pertama, mesin dibuang dan halaman kembali ke poster di posisi baca yang sama.
- Kata Bab 3 digambar sebagai tekstur yang ikut beriak, dengan tautan HTML transparan di posisi yang sama untuk keyboard dan klik. Di layar potret kata tetap HTML karena berada di bawah gradasi judul.
- Ada tombol "Jeda gerak" di kiri bawah selama Bab 1 sampai 3 (WCAG 2.2.2).
- `three` di dependencies; `@theatre/core` dan `@theatre/studio` 0.7.2 di devDependencies.

**Pola transisi antarbab** (dikerjakan di 6.5b–c; pola "tutup layar, ganti adegan, buka" dari `prototype/landing/kamera.html`):

| Perpindahan | Pola |
|---|---|
| 1 ke 2 | Awan penutup (shader fbm): tutup, ganti adegan, buka sambil kamera Bab 2 turun dan berputar pelan |
| 2 ke 3 | Menyelam menembus permukaan lewat jalur kamera, dengan kilat permukaan dan gelembung |
| 3 ke 4 | Menerus: kamera naik di kolom air (`transisi-kolom-air`), karang dekat lewat di kiri dan kanan (`transisi-karang-dekat`) |
| 4 ke 5 | Menerus: kamera terus naik di kolom yang sama, warna latar dari biru dalam ke toska terang |
| 5 ke 6 | Buih penutup: shader yang sama dengan awan 1 ke 2, warna dan uniform buih, tanpa gambar baru |
| 6 ke 7 | Menerus: kamera bergeser ke kanan menyusuri pantai, strip laut dan pasir berulang, langit pagi berubah ke senja dari kode, butir pasir melayang |

## Keputusan

- Fase 6 dibagi mengikuti page pen.dev, setiap subfase memuat antarmuka dan backend (11 Desember 2026).
- Diskusi satu subfase per sesi.

## Pertanyaan terbuka

1. Font judul final (pengganti Reikna).
2. Nomor WA publik (dari PRD).
3. Domain (dari PRD).
