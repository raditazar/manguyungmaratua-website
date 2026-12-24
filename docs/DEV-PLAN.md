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
| **6.6 QA dan rilis V1** (dipecah 6.6a, 6.6b, dan 6.6c, lihat bagian 6.6) | Perbaikan, panel Kesiapan rilis, panduan konten, checklist PRD 10, gate rilis | Playwright 375/1440, Lighthouse CI, sitemap dan robots, `pnpm export:content`, `getKesiapanRilis()` | 6.6a dan 6.6b Desember 2026; 6.6c 8–21 Feb 2027 |
| **6.7 V2** (page 04, 05) | Jurnal, Galeri, riwayat progress di Detail Program, jurnal terbaru di Bab 6 | Jurnal, Album, Catatan progress, jadwal terbit, Draft Mode, komponen admin yang menyembunyikan Publish untuk kontributor | Maret 2027 – 1 Juni 2027 |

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
- Pemuat Bab 0 adalah poster Bab 1 itu sendiri: poster tampil langsung, di bawahnya bilah tipis (logo, teks pemuat, batang tanpa persen). Bila 3D belum siap dalam 8 detik, halaman tetap poster. Direvisi 24 Desember 2026, lihat "Layar pemuat landing" di bawah.
- Mode 3D memakai DOM yang sama dengan poster. Bab 1 sampai 3 dibungkus panggung dengan kanvas yang menempel; gambar poster disembunyikan saat 3D aktif.
- 3D hanya diaktifkan bila pembaca masih di Bab 1 saat siap, supaya scroll tidak melompat. Bila FPS di bawah 30 selama 2 detik pertama, mesin dibuang dan halaman kembali ke poster di posisi baca yang sama.
- Kata Bab 3 digambar sebagai tekstur yang ikut beriak, dengan tautan HTML transparan di posisi yang sama untuk keyboard dan klik. Di layar potret kata tetap HTML karena berada di bawah gradasi judul.
- Ada tombol "Jeda gerak" di kiri bawah selama Bab 1 sampai 3 (WCAG 2.2.2).
- `three` di dependencies; `@theatre/core` dan `@theatre/studio` 0.7.2 di devDependencies.

**Keputusan 6.5c/d (14 Desember 2026, dibangun pemilik proyek di `c618e62` dan `e6b5281`, merge `ded1850`):**
- Ketujuh bab memakai satu panggung 3D. Tinggi panggung `(1 + ALUR.akhir) × 100svh` dan kanvasnya menempel. Kemajuan scroll dihitung dalam tinggi layar dari puncak panggung. Segmen tidak lagi diukur dari DOM (`data-segmen` dan `.sela` dari 6.5b diganti).
- Batas segmen ada di satu tabel `ALUR` di `scenes/config.ts`: terbang 0,8; atol 2,25; selam 3,15; laut 4,55; naik 5,7; terumbu 6,6; dangkal 7,5; program 8,2; muncul 9,5; pantai 10,6; pulang 11,4; lepas 12,1; dermaga 13,15; akhir 13,65.
- `components/landing/interaksi.ts` membaca kemajuan yang sama untuk:
  - memudarkan teks bab dan memberi `inert` pada bab yang tidak tampil;
  - menandai indikator bab 01–07 (`aria-current="step"`);
  - menggeser rak program Bab 5 di desktop;
  - memunculkan ajakan dan logo mitra Bab 7;
  - membuka kartu kampung, masalah, dan klaster di atas adegan, serta dialog pratinjau program.
- Satu penyu (`scenes/penyu.ts`) menemani pembaca dari Bab 1 sampai Bab 7. Efek baru: `selam` (pembiasan lensa saat menembus permukaan), `ikan`, `jejak` (bekas sirip di pasir), `pulang` (jalur penyu kembali ke laut), dan `airDermaga` (ombak di dermaga). `effects/kata.ts` dan `effects/penutup.ts` dihapus.
- Kata Bab 3, pin Bab 2, dan cahaya klaster Bab 4 tetap tautan HTML yang diletakkan mesin di titik adegannya.
- Tekstur dimuat bertahap: permukaan (Bab 1 dan 2) mengisi batang pemuat, lalu terumbu, lalu paket Bab 4–5, 6–7, dan dermaga, masing-masing saat scroll mencapai bab sebelumnya. Scroll yang melompat ditahan di batas paket yang sudah siap.
- "Lewati cerita" menuju `/program` (PRD B8) dan disembunyikan di Bab 7.
- Parameter uji: `?mode=poster` atau `?mode=3d` memaksa salah satu mode (`?mode=3d` juga mematikan uji FPS), `?diam` menjeda gerak, dan `?mode=3d&bab=N` melompat ke bab N.

**Layar pemuat landing (24 Desember 2026):**
- Muat pertama versi 3D menampilkan layar krem penuh. Garis logo tim tergambar sampai utuh, lalu layar memudar ke Bab 1. Logo tidak diisi warna (revisi 24 Desember 2026). Bilah tipis 6.5b tetap dipakai saat layar ini tidak tampil.
- Tampil sekali per sesi tab dan hanya di `/`. Tidak tampil pada versi poster, URL dengan `#`, dan perpindahan dari halaman lain.
- Scroll terkunci (roda mouse, sentuh, keyboard) sampai layar hilang sepenuhnya, supaya cerita selalu mulai dari Bab 1 dan tampilan tidak berubah di baliknya.
- Garis mengikuti tekstur yang terunduh. Paling cepat dibuka sekitar 1,8 detik sejak navigasi, paling lambat 4 detik sejak layar tampil, lalu memudar sekitar 0,9 detik setelah garis utuh. Ketukan, Esc, dan Tab membukanya lebih cepat.

**Pola transisi antarbab** (keadaan setelah 6.5c/d; menggantikan tabel "tutup layar" 6.5b):

| Perpindahan | Pola |
|---|---|
| 1 ke 2 | Kamera terbang dari permukaan laut ke atas atol. Awan dekat (`bab2-05-awan-dekat`, `transisi-awan-tembus`) melintas miring di depan kamera, dan tengah pandangan tetap terbuka. Laut dekat, laut lepas (`transisi-laut-atas`), dan atol adalah satu permukaan |
| 2 ke 3 | Menyelam menembus permukaan lewat jalur kamera, dengan pembiasan lensa (`effects/selam.ts`) |
| 3 ke 4 | Kamera naik di kolom air, karang dekat (`transisi-karang-dekat`) lewat |
| 4 ke 5 | Kamera terus naik (`transisi-kolom-air`) ke dasar pasir dan berkas cahaya air dangkal |
| 5 ke 6 | Kamera muncul di garis pantai dengan pembiasan lensa yang lebih lemah, garis air dan buih dekat (`transisi-garis-air`, `transisi-buih-dekat`) |
| 6 ke 7 | Penyu berjalan di pasir meninggalkan bekas sirip, lalu kembali ke laut. Kamera menyusuri pantai (`transisi-pasir-strip`, `transisi-laut-strip`), dan langit berubah dari pagi ke senja sampai dermaga dan perahu |

## 6.6 QA dan rilis V1

**Keputusan (14 Desember 2026):**
- Penutup 6.5 (gate-011, dokumen 6.5c/d) dikerjakan sebagai langkah pertama 6.6 dan di-merge bersama 6.6a.
- 6.6 dipecah tiga:
  - **6.6a QA teknis** (Desember 2026): sitemap dan robots, Playwright, Lighthouse CI, `pnpm export:content`, Vercel Web Analytics, dan perbaikan.
  - **6.6b Persiapan rilis** (Desember 2026, tanpa konten asli): panel Kesiapan rilis di dasbor admin dan `docs/PANDUAN-KONTEN.md`.
  - **6.6c Rilis** (saat konten asli siap, target Februari 2027): checklist PRD 10, backup `pg_dump`, runbook rilis dan cek OG, performa ≥ 90, gate rilis, lalu `SITE_LIVE=true`.
- `/jurnal` dan `/galeri` tetap di navbar seperti pen.dev, tetapi diberi `noindex` dan tidak masuk sitemap sampai V2.
- Vercel Web Analytics hanya mencatat page view, karena paket Hobby tidak menerima custom event. Analytics hanya dipasang di Vercel (`process.env.VERCEL`), supaya build lokal dan CI tidak meminta skrip yang tidak ada.
- Lighthouse CI mengukur Beranda versi poster (`/?mode=poster`), `/program`, dan `/program/airlindung-maratua` (pengganti detail jurnal yang baru ada di V2). Mode 3D tidak diukur Lighthouse, karena peramban lab tanpa GPU dan biaya muat 3D (TBT 1,6–2,8 detik) bukan ukuran versi yang dipakai HP lemah. Mode 3D dinilai lewat FPS dan uji HP asli di 6.6c.
- Di CI, accessibility, SEO, dan best practices di bawah 0,9 menggagalkan build. Performa hanya peringatan sampai 6.6c: skor lokal terbaik poster 0,77–0,85, `/program` 0,75–0,91, detail 0,79–0,85, dan angka lokal tidak stabil. Target performa ≥ 90 (PRD 10) diukur dengan PageSpeed Insights di produksi berkonten asli pada 6.6c.
- Perbaikan performa tidak boleh mengubah tampilan. Setiap perbaikan dibandingkan dengan tangkapan layar sebelumnya.
- Uji e2e 3D (`@3d`) hanya dijalankan di lokal dengan `pnpm test:e2e --grep @3d --headed`, karena WebGL perangkat lunak di headless dan CI terlalu lambat.
- Keputusan 6.6b:
  - **Panel Kesiapan rilis** tampil di dasbor admin untuk admin dan editor, tidak untuk kontributor. Panel menilai data yang dilihat pengunjung, termasuk nilai bawaan yang diisi getter: data contoh, teks berkurung siku (penanda sementara), program terbit, DPL, anggota setiap klaster, ringkasan dua kampung, PDF proposal, kontak sponsorship, tanggal KKN, dan status KKN yang sesuai tanggal (per hari WITA). Divisi, mitra, serta email dan WhatsApp publik hanya saran dan tidak menahan rilis.
  - Penanda sementara di konten tidak boleh memakai kurung siku, supaya panel bisa menangkapnya. Aturan ini tertulis di panduan konten.
  - **Koreksi 6.6a:** kontributor boleh menerbitkan perubahan status program klasternya (keputusan 6.2). Tombol Publish yang disembunyikan di 6.6a dilepas dari Program. Komponen penggantinya dibuat lagi bersama Jurnal di V2, satu-satunya tempat aturan "kontributor tidak bisa publish" berlaku.
  - Ditunda ke 6.6c karena menunggu konten atau keputusan pemilik proyek: backup `pg_dump` (kunci `age` belum ada pemegangnya), runbook rilis dan cek OG, checklist PRD 10, dan perbaikan performa.
- Keputusan 6.6c:
  - **Soft launch.** Situs dibuka (`SITE_LIVE=true`) tanpa diumumkan. PageSpeed Insights mobile diukur di produksi berkonten asli, perbaikan dilakukan tanpa mengubah tampilan, lalu situs diumumkan dan tautan dikirim ke sponsor. Situs bisa ditutup lagi dengan satu redeploy. Langkahnya ada di `docs/RILIS.md`.
  - Kunci `age` untuk backup dipegang pemilik proyek. Backup bulanan dan cara memulihkannya ada di `docs/RILIS.md`.
  - Domain V1 tetap `manguyungmaratua-website.vercel.app`.
  - Pekerjaan pemilik proyek sebelum rilis:
    - membuat ulang branch Neon `ci` tanpa kedaluwarsa (konsol Neon bawaannya menghapus branch baru setelah 1 hari, yang juga mematikan `dev` dan `test` pada 13 Desember);
    - menyalakan Web Analytics;
    - uji di HP asli lewat tautan share pratinjau;
    - membuat kunci `age`;
    - mengisi konten asli sampai panel Kesiapan rilis hijau.
  - Assertion performa Lighthouse CI tetap peringatan setelah rilis, karena angka lab CI tidak stabil. Ukuran resmi memakai PageSpeed Insights produksi.

## Keputusan

- Fase 6 dibagi mengikuti page pen.dev, setiap subfase memuat antarmuka dan backend (11 Desember 2026).
- Diskusi satu subfase per sesi.

## Pertanyaan terbuka

1. Font judul final (pengganti Reikna).
2. Nomor WA publik (dari PRD).
3. Domain (dari PRD).
