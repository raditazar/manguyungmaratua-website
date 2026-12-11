# DEV-PLAN: Rencana Fase 6 (Development)

Status: draf untuk diskusi, 11 Desember 2026
Rujukan: [PRD.md](PRD.md), [TECH-SPEC.md](TECH-SPEC.md), [DESIGN.md](DESIGN.md), [catatan-landing.md](catatan-landing.md), [CONTRIBUTING.md](CONTRIBUTING.md), `design/manguyung.pen`

Fase 6 dipecah menjadi tujuh subfase. Setiap subfase berjalan dengan ritme yang sama, dan tidak ada kode yang ditulis sebelum langkah 2 selesai.

## 1. Ritme setiap subfase

1. **Plan singkat.** Lead menulis bagian subfase di dokumen ini: tujuan, lingkup, frame pen.dev yang dirujuk, dan daftar keputusan yang perlu diambil.
2. **Diskusi.** Pemilik proyek dan Lead membahas detail dan preferensi UI/UX dengan membuka frame pen.dev yang sama. Hasilnya ditulis sebagai **Keputusan** di bagian subfase.
3. **Kontrak.** Bila subfase menyentuh data, Lead menulis bagian fitur di `docs/CONTRACT.md` (fungsi server, tipe, aturan validasi, uji wajib).
4. **Kerja paralel.** Backend dan uji dikerjakan di worktree `api-worker` (branch `feat/api-worker`). UI dikerjakan di worktree `ui-lead` (branch `feat/ui-lead`).
5. **Gate kualitas.** Setiap subfase UI ditutup dengan gate antislop baru di `anti-slop/gate-00N-*.md`, ditambah `pnpm lint`, `pnpm typecheck`, `pnpm test`, dan `pnpm build`.
6. **Demo dan persetujuan.** Lead menunjukkan hasil di lebar 375 dan 1440, dengan keyboard dan reduced motion. Setelah disetujui, branch digabung. Hanya pemilik proyek yang memutuskan merge ke `main`.

## 2. Ringkasan subfase

| Subfase | Isi | Rilis | Perkiraan waktu |
|---|---|---|---|
| 6.0 Fondasi | Scaffold Next.js + Payload, token, font, CI, deploy pratinjau pertama | – | 14–20 Des 2026 |
| 6.1 Model konten dan admin | Koleksi, peran, alur review, migrasi, uji akses, admin berbahasa Indonesia | V1 | 21 Des 2026 – 3 Jan 2027 |
| 6.2 Kerangka situs | Navbar, footer, 404, komponen dasar dari page 00 pen.dev | V1 | 21 Des 2026 – 3 Jan 2027 (paralel 6.1) |
| 6.3 Halaman V1 | Maratua, Program (daftar dan detail), Tim, Mitra & Sponsor, SEO | V1 | 4–24 Jan 2027 |
| 6.4 Landing 3D | Versi poster, mesin Three.js, Bab 1–7, transisi, kartu interaktif | V1 | 11 Jan – 7 Feb 2027 |
| 6.5 QA dan rilis V1 | Playwright, Lighthouse CI, checklist PRD 10, isi konten awal, produksi | V1 | 8–21 Feb 2027 |
| 6.6 V2 | Jurnal, Galeri, riwayat progress, Bab 6 jurnal terbaru, jadwal terbit | V2 | Maret – Mei 2027, siap 1 Juni 2027 |

Fase 7 (CONTENT-GUIDE, HANDOVER, pasca-KKN) direncanakan terpisah setelah V2.

Jalur kritis: 6.4 Landing 3D. Bila sampai 31 Januari 2027 Bab 4–7 belum stabil di HP kelas menengah, V1 dirilis dengan versi poster untuk bab yang belum siap (PRD B4 tetap terpenuhi), dan 3D bab itu menyusul.

---

## 6.0 Fondasi

**Tujuan:** aplikasi kosong yang bisa dijalankan lokal, di-deploy ke Vercel, dan lulus CI.

**Lingkup (Lead, file milik bersama):**
- `web/` dengan Next.js 16 (App Router, TypeScript strict) dan Payload 3 dalam satu aplikasi, route group `(site)` dan `(payload)`.
- pnpm 10, Node 24 LTS, `web/pnpm-lock.yaml`.
- ESLint, Prettier, `lint-staged`, Vitest untuk uji unit, Playwright untuk e2e.
- `web/src/styles/tokens.css` disalin dari `design/tokens.css`; gaya global dan reset.
- Font: Reikna dan Poppins lewat `next/font/local` (atau pengganti bila lisensi Reikna tidak jelas).
- `.env.example` berisi nama variabel saja.
- GitHub Actions: lint, typecheck, uji, build.
- Deploy pratinjau pertama di Vercel dengan halaman "Segera hadir".

**Worker:** belum ada tugas. Setelah scaffold di-commit, `feat/api-worker` disinkronkan dengan `feat/ui-lead`.

**Yang perlu disiapkan pemilik proyek:**
1. Pastikan Node 24 LTS dan pnpm 10 terpasang (`node -v`, `pnpm -v`).
2. Konfirmasi repo GitHub tujuan dan apakah `web/` dibuat di repo ini.
3. Buat proyek Vercel (login GitHub), pasang integrasi Neon dan Vercel Blob. Buat branch database Neon khusus `dev`.
4. Isi `web/.env` sendiri di komputer (jangan dikirim lewat chat): `DATABASE_URI` (branch `dev`), `PAYLOAD_SECRET` (string acak 32+ karakter), `BLOB_READ_WRITE_TOKEN`.
5. File font Reikna beserta bukti lisensi web, atau keputusan memakai pengganti (DESIGN.md pertanyaan 1).

**Untuk didiskusikan:**
- Pengganti Reikna bila lisensinya tidak ada. Lead akan menyiapkan 2–3 kandidat font serif bebas lisensi untuk dibandingkan.
- Isi halaman "Segera hadir" selama V1 belum rilis: cukup logo dan tautan Instagram, atau juga tombol unduh proposal.

**Selesai bila:** `pnpm dev` membuka situs dan `/admin` di lokal, CI hijau, URL pratinjau Vercel bisa dibuka.

---

## 6.1 Model konten dan admin

**Tujuan:** tim bisa login dan mengisi konten V1 sesuai peran.

**Lingkup Worker (lewat kontrak):**
- Koleksi V1: Program, Media, Anggota dan DPL, Mitra. Global: Halaman Maratua, Pengaturan, Teks Landing (TECH-SPEC 4).
- Koleksi V2 (Catatan progress, Jurnal, Album) ikut dibuat skemanya sekarang supaya migrasi tidak berubah besar nanti, tetapi belum ditampilkan.
- Peran admin, editor, kontributor; alur review; penegakan di server (TECH-SPEC 5.2).
- Migrasi, `payload-types.ts`, dan `web/src/types/contract.ts`.
- Fungsi baca di `web/src/server/` (contoh `getProgramList`, `getProgramBySlug`, `getMaratua`, `getPengaturan`, `getTeksLanding`, `getAnggota`, `getMitra`).
- Uji akses per peran di `web/tests/access/`, mengulang skenario TECH-SPEC 14.2.
- Seed data contoh yang berlabel "Contoh isi".

**Lingkup Lead:** kontrak fitur di `docs/CONTRACT.md`, terjemahan admin bahasa Indonesia, komponen admin pengganti untuk menyembunyikan Publish dan Jadwalkan dari kontributor (temuan 14.2), `defaultColumns` ramah HP.

**Yang perlu disiapkan pemilik proyek:**
1. Daftar program final per klaster (nama, klaster, kampung) atau konfirmasi bahwa daftar di PRD dipakai dulu.
2. Daftar kategori jurnal awal.
3. Tingkat mitra dan sponsor sesuai proposal (nama tingkat dan urutannya).

**Untuk didiskusikan:**
- Antarmuka kontrak: karena data dibaca lewat Local API di server, kontrak ditulis sebagai **fungsi server**, bukan endpoint HTTP. Template `CONTRACT.md` perlu satu bagian baru untuk ini.
- Label field dan teks bantuan di admin (bahasa yang akan dibaca anggota non-coder).

**Selesai bila:** semua uji akses lulus, admin bisa dipakai di HP 375 px, dan seed tampil di admin.

---

## 6.2 Kerangka situs

**Tujuan:** bingkai yang dipakai semua halaman, dibangun dari page 00 dan board "Komponen Revisi Hari 4" di pen.dev.

**Lingkup Lead:**
- Navbar (transparan, panel kaca saat scroll, menu layar penuh di HP).
- Footer navy dengan sosmed, email, WA (kosong sampai diizinkan), logo UGM, pil status KKN.
- Halaman 404.
- Komponen dasar: tombol (utama, sekunder, teks), tag klaster, badge status, pil, judul seksi, panel kaca.
- Halaman katalog komponen internal (`/dev/komponen`, `noindex`, mati di produksi) untuk review visual.

**Yang perlu disiapkan pemilik proyek:**
1. Buka `design/manguyung.pen` di pen.dev saat sesi diskusi, supaya Lead bisa membaca frame langsung.
2. Logo UGM yang boleh dipakai (SVG) dan aturan penempatannya.
3. Status izin nomor WA dari Divisi Humas dan Publikasi.

**Untuk didiskusikan:**
- Perilaku navbar saat scroll di halaman biasa dan di hero detail.
- Gerak menu layar penuh di HP (muncul langsung atau bergeser), dan isi menu.
- Teks pil status KKN untuk tiap fase.

**Selesai bila:** semua komponen dasar cocok dengan frame pen.dev, lulus gate antislop, dan bisa dipakai dengan keyboard.

---

## 6.3 Halaman V1

**Tujuan:** empat halaman terstruktur yang bisa diisi dari admin.

| Halaman | Frame pen.dev | PRD |
|---|---|---|
| Maratua: hero foto, bento, dua profil kampung setara, angka, peta interaktif, kartu morph | page Maratua | MA1–MA4 |
| Program: daftar dengan filter klaster dan kampung, kartu notched | page Program | P1, P3 |
| Detail Program: hero detail (dan varian tanpa foto), panel info | page Detail Program | P2, P3 |
| Tim: paragraf, anggota per klaster, DPL | page Tim | T1–T3 |
| Mitra & Sponsor: logo per tingkat, ajakan kerja sama, unduh proposal | page Mitra | S1, S2 |

Ditambah `generateMetadata`, gambar OG, `sitemap.ts`, `robots.ts`, data terstruktur `Organization`, dan revalidasi saat konten terbit.

Setiap halaman didiskusikan satu per satu sebelum dikerjakan.

**Yang perlu disiapkan pemilik proyek:**
1. Foto asli dari Drive KKN yang sudah ada izinnya, untuk Maratua dan program (bisa menyusul, sementara memakai `design/photos/`).
2. Copy final dari `design/copy/` (maratua, program, tim, mitra) atau konfirmasi bahwa draf sekarang dipakai dulu.
3. Data anggota: nama, prodi, klaster, dan persetujuan foto. Nama DPL.
4. Logo mitra dan sponsor (SVG atau PNG transparan) dan berkas PDF proposal.

**Untuk didiskusikan per halaman:**
- Program: filter sebagai pil yang bisa digeser atau sebagai menu pilihan di HP; apakah filter tersimpan di URL (`?klaster=agro`) supaya bisa dibagikan.
- Maratua: peta ilustrasi memakai gambar `bab2-02-pulau` yang sama dengan landing, atau gambar peta sendiri.
- Tim: tampilan anggota yang tidak mau fotonya ditampilkan.
- Keadaan kosong tiap halaman sebelum konten terisi.

**Selesai bila:** keempat halaman tampil dari data admin, Lighthouse mobile lokal minimal 90, dan lulus gate antislop.

---

## 6.4 Landing 3D

**Tujuan:** Beranda bercerita tujuh bab sesuai storyboard page 08 pen.dev dan `prototype/landing/kamera.html`.

Dipecah menjadi empat bagian kecil, masing-masing dengan diskusi sendiri:

| Bagian | Isi | Selesai bila |
|---|---|---|
| 6.4a Poster dan HTML | Semua teks bab dari global Teks Landing dirender di server, versi poster per bab, isi kartu sebagai daftar statis, deteksi fallback (TECH-SPEC 9), indikator bab, Lewati cerita, Unduh proposal | Beranda lengkap tanpa 3D dan muatan awal di bawah 1 MB |
| 6.4b Mesin | `scenes/config.ts`, `camera/path.ts`, `loader/assets.ts` dengan `manifest.json`, pemasangan canvas setelah poster tampil, Bab 1–3 dipindah dari prototipe | Bab 1–3 berjalan di 60 fps laptop dan minimal 30 fps HP menengah |
| 6.4c Bab 4–7 | Lapisan, efek kode (gelembung, kaustik, cahaya klaster, jejak penyu, lampu dermaga), transisi dengan benda penghubung | Ketujuh bab dan enam transisi berjalan tanpa tepi gambar terlihat |
| 6.4d Interaksi dan uji HP | Kartu Kampung, Kartu Masalah, kartu klaster (tombol HTML, dialog non-modal, Escape, Tab), uji di HP asli, penyetelan anggaran | Lulus uji di 2 Android dan 1 iPhone, JS landing di bawah 250 KB gzip |

**Yang perlu disiapkan pemilik proyek:**
1. Gambar transisi yang belum ada di `design/art/lapisan/transisi/` (daftar di `design/art/STYLE-PROMPT.md` 4b), termasuk frame transisi 6 ke 7.
2. Satu HP Android murah (RAM 3–4 GB) untuk uji, atau seseorang yang bisa membuka URL pratinjau dan mengirim rekaman layar.
3. Keputusan perahu Bab 7: perahu sekarang atau perahu khas Maratua (butuh foto acuan).

**Untuk didiskusikan:**
- Rasa scroll: bebas dengan kamera mengikuti, atau berhenti di tiap bab (snap).
- Pemuat: teks "Menyiapkan perahu..." dan batang muat, berapa lama paling lama sebelum langsung ke versi poster.
- Ambang fallback: apakah HP 4 GB tetap mendapat 3D.

---

## 6.5 QA dan rilis V1

**Lingkup:**
- Worker: uji Playwright (Beranda versi poster dan 3D, Program, login admin) di 375 dan 1440; Lighthouse CI di PR.
- Lead: perbaikan dari hasil uji, checklist QA PRD 10, gate antislop rilis.
- Bersama: isi konten nyata, uji share di WhatsApp, Instagram DM, dan LinkedIn.

**Yang perlu disiapkan pemilik proyek:**
1. Akun admin per orang (Lead membuatkan akun pertama; email anggota diisi langsung oleh admin, tidak ditulis di repo).
2. Satu anggota non-coder untuk mencoba membuat draft (ukuran berhasil PRD 2).
3. Penguji: 2 HP Android dan 1 iPhone dengan data seluler.
4. Keputusan domain, atau rilis dulu di domain `vercel.app`.

**Selesai bila:** semua butir checklist PRD 10 tercentang dan pemilik proyek menyetujui rilis.

---

## 6.6 V2

Direncanakan rinci setelah V1 rilis. Garis besar:
- Jurnal: daftar dengan filter, detail dengan URL sendiri, kartu morph, tombol bagikan, data terstruktur `Article`.
- Galeri: album per minggu, galeri bento, Bento Terbuka.
- Riwayat progress di detail program; Bab 6 menampilkan tiga jurnal terbaru.
- Jadwal terbit: endpoint job, Vercel Cron harian, GitHub Actions per jam dengan `CRON_SECRET`.
- Pratinjau draft lewat Draft Mode.

Target: siap 1 Juni 2027, dua minggu sebelum penerjunan 18 Juni 2027.

---

## Keputusan

- Fase 6 dipecah menjadi tujuh subfase (6.0–6.6), masing-masing dengan plan, diskusi, kontrak, kerja paralel, gate, dan demo.

## Pertanyaan terbuka

1. Apakah urutan dan perkiraan waktu di bagian 2 sesuai kalender tim (ujian, libur akhir tahun)?
2. Lisensi font Reikna (dibawa dari DESIGN.md).
3. Nomor WA publik (dibawa dari PRD).
4. Domain (dibawa dari PRD).
