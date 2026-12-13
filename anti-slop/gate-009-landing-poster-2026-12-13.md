# Delivery Gate 009: Landing versi poster, 6.5a (13 Desember 2026)

Lingkup:
- `web/src/app/(site)/page.tsx` (beranda: landing di lokal dan pratinjau, "Segera hadir" di produksi selama terkunci) dan `web/src/app/(site)/error.tsx`.
- `web/src/components/landing/`: `Landing.tsx`, `Landing.module.css`, `PosterBab.tsx`, `PosterBab.module.css` (menggantikan `Bab1Poster`).
- `web/src/scenes/config.ts` (posisi lapisan, pin kampung, kata Bab 3, cahaya klaster).
- `web/public/landing/bab2` sampai `bab7` (WebP 960 dan 1920 dari `prototype/landing/img`).

Mode: DURING.

Design Read: beranda cerita tujuh bab untuk warga, kampus, dan calon sponsor, mengikuti page 08 pen.dev ("Landing N" dan "Landing Fallback HP"). Landing punya dial ENERGY 3 / RHYTHM 3 / MOTION 3 (DESIGN.md bagian 12). Versi poster ini sengaja MOTION 1, karena inilah versi untuk "kurangi gerakan" dan HP lemah; gerak datang di 6.5b lewat Three.js.
- ENERGY 3: setiap bab satu layar penuh lukisan dengan tipografi Fraunces besar.
- RHYTHM 3: komposisi berganti tiap bab (judul tengah, peta dengan panel kanan, kata yang menempel di objek, teks kiri dengan cahaya klaster, rak kartu geser, garis waktu, wordmark penutup).
- MOTION 1: tidak ada animasi; hanya hover dan fokus.

**Block 1: Hard Gate**
- **R-02 PASS:** 0 em dash di file baru dan diff `main..HEAD` (copy pen.dev "Desember 2026 – Juni 2027" ditulis "sampai").
- **R-03 PASS:** dicek di iframe 375 × 812 dan 1440 × 900 serta jendela lebar di `next dev` dengan seed contoh.
  - `scrollWidth` sama dengan `clientWidth` di HP (355 = 355 di dalam iframe bergulir).
  - Posisi lapisan HP memakai kotak frame "Landing N HP"; perahu Bab 7 tidak tampil di HP (catatan-landing bagian 6).
  - Label pin Payung-Payung sempat terpotong tepi kanan HP. Kini label di atas pin, seperti frame "Landing 2 HP".
  - Semua tautan di `main` minimal 44 px (pin, kata, cahaya, tautan teks, slot mitra).
- **R-17, R-36, R-38 PASS:**
  - Angka hanya dari data: jumlah anggota (`getTim`), jumlah program dan program per kampung (`getProgramList`), tanggal (`getPengaturan`). Bila datanya kosong, angka dan token `{jumlah}` dihapus ("Mahasiswa UGM, satu tim"), bukan "0".
  - Teks kampung yang belum ada tampil sebagai penanda dari seed (`[Deskripsi 2 kalimat: menunggu tim unit ...]`) atau kalimat netral "Kampung pesisir di sisi laguna." dari copy.
  - Logo mitra dari koleksi Mitra; tanpa mitra tampil "Jadilah mitra pertama kami".
- **R-18 PASS:** tidak ada testimoni. Kalimat warga hanya tampil bila diisi di global Maratua.
- **R-23 PASS:** tidak ada aset baru; semua lapisan dari `design/art/lapisan` yang sudah disetujui. Logo tim dari `public/logo.svg`.
- **R-24 PASS:** navbar sama dengan halaman lain. Semua tujuan (`/maratua`, `/program`, `/tim`, `/mitra`, `/program/<slug>`) sudah ada. Produksi tetap terkunci: `/` merender "Segera hadir" bila `situsTerkunci()`.
- **R-25 PASS:** dihitung dari piksel terburuk (sel 8 px) lapisan 1920 di bawah kotak teks, setelah gradasi, desktop 1440 × 900 dan HP 375 × 812:
  - Bab 1 navy di langit: 5,48 (desktop), 5,34 (HP).
  - Bab 3 putih: 8,68 (desktop), 5,67 (HP).
  - Bab 4 putih: 7,04 (desktop), 5,60 (HP).
  - Bab 5 navy: 4,53 (desktop), 5,21 (HP). Bab 6 navy: 7,72.
  - Bab 7 putih: 5,26 (desktop), 5,60 (HP).
  - Kata Bab 3 (teks besar, batas 3:1): semula Air 2,52 dan Sehat 2,96 di atas berkas cahaya. Kini kata punya latar navy laut 50%, semua lulus.
  - Panel, kartu, label pin, dan label cahaya: navy di putih 95% atau lebih.
- **R-26, R-35 PASS:** dicek di `next dev` lokal dengan seed contoh di Neon `dev`.
  - Pin kampung ke `#kampung-teluk-harapan` dan `#kampung-payung-payung`; kata Bab 3 ke `#masalah-*`; cahaya Bab 4 ke `#klaster-*`; semua target ada di daftar di bawah poster.
  - "Lihat program" ke `/program/<slug>` hanya bila program terkait terbit (5 di seed). "Lihat anggota" ke `/tim#klaster-*` bila klaster punya anggota, selain itu `/tim`.
  - Rak kartu program Bab 5 menampilkan 5 program unggulan dari seed, urut admin, dan bisa digeser.
  - Tombol "Unduh proposal" tetap: proposal di `dev` kosong, jadi elemen dengan kelas yang sama disuntik lewat console. Tombol menempel di bawah layar di Bab 4 dan hilang di Bab 7 (`position: sticky` di dalam pembungkus Bab 1 sampai 6).
  - `seed:contoh --hapus` lalu restart server: teks bawaan tampil, tanpa angka, tanpa rak program, tanpa "Program terkait", dan Bab 7 menampilkan "Jadilah mitra pertama kami". Seed dijalankan lagi sesudahnya.
  - Console: hanya hydration mismatch dari atribut ekstensi browser (`bis_status`).
- **R-27 PASS:**
  - Kosong: dicek di atas.
  - Memuat: halaman statis (revalidasi 1 jam dan tag), warna dasar per bab tampil selama gambar dimuat.
  - Galat: `app/(site)/error.tsx` dengan tombol "Coba lagi".
- **R-32 PASS:** semua kontrol adalah tautan asli. Urutan Tab mengikuti urutan baca. Ring fokus global; di atas latar gelap (Bab 3, 4, 7) ring berwarna putih.
- **R-39 PASS:**
  - Satu `h1` ("Maratua"), `h2` per bab, `h3` per kartu.
  - Lapisan lukisan `alt=""` karena dekoratif; teks bab ada di HTML.
  - Daftar masalah `<ol>`, kampung dan klaster `<ul>`, garis waktu `<ol>` dengan `aria-current="step"`.
  - `lang="id"`, landmark `header`, `nav`, `main`, `footer`, dan tautan "Lewati ke isi".
- **R-40 PASS:**
  - Semua `<img>` punya `width` dan `height`; lapisan Bab 1 `loading="eager"` dan latar Bab 1 `fetchpriority="high"`; bab lain `loading="lazy"`.
  - Muatan awal dari build: HTML 16 KB gzip, CSS dan JS 201 KB gzip, lapisan Bab 1 ukuran 960 total 137 KB. Font tidak diukur per halaman (semua woff2 bersama 285 KB). Total di bawah 1 MB.
  - Lighthouse **tidak diukur**.

**Block 2: Purpose-Gate**
- **R-01 PASS:** gradasi hanya sebagai lapisan keterbacaan di belakang teks, kekuatannya dari hitungan kontras.
- **R-09 PASS:** pil "Sekarang di sini" adalah status nyata yang dihitung dari tanggal.
- **R-10 PASS:** kaca hanya di navbar (sudah ada sejak 6.1). Panel dan kartu putih 95%.
- **R-11 PASS:** pil hanya untuk penanda status dan tag klaster. Panel dan kartu `radius-lg`, label `radius-sm`.
- **R-12 PASS:** bayangan hanya pada panel Bab 2 dan tombol tetap, karena keduanya melayang di atas lukisan.
- **R-14 PASS:** kartu kampung, masalah, dan klaster sengaja setara (kedua kampung setara, PRD). Hierarki bab datang dari poster, bukan kartu.

**Block 3: Liveliness**
- Titik fokus per layar: judul "Maratua", peta dengan dua pin, lima kata di air, judul jumlah anggota, rak kartu program, garis waktu, wordmark penutup.
- Satu aksen: oranye hanya untuk "Unduh proposal" dan titik tahap yang sedang berjalan. Tombol proposal navbar disembunyikan di landing (DESIGN.md 7.2).
- Motif identitas: lukisan Maratua berlapis dengan penyu yang sama di setiap bab, dan Fraunces di atas air.

**Block 4: Craftsmanship**
- **C-3 PASS:** isi kartu Bab 2 sampai 4 tampil sebagai daftar statis karena kartu interaktif baru datang di 6.5d (pen.dev "Note Fallback"). Indikator bab dan "Lewati cerita" tidak ada di versi poster, sesuai catatan yang sama.
- **C-4 PASS:** keadaan berisi dan kosong dicek di HP dan desktop.
- **R-15 PASS:** CTA spesifik: "Unduh proposal", "Jadi mitra", "Kenali Maratua lebih jauh", "Lihat program <nama>", "Lihat anggota <klaster>".
- **R-31:**
  - Posisi lapisan, pin, kata, dan cahaya diukur dari frame page 08 (bukan perkiraan), disimpan di `scenes/config.ts` untuk dipakai ulang oleh mesin 3D.
  - Penyimpangan dari pen.dev:
    - Teks navbar tetap navy dengan kaca saat digulir, bukan putih di bab gelap, supaya navbar sama dengan halaman lain dan selalu terbaca.
    - Bab 3 berjudul "Laut kami" dengan kalimat penutup, karena versi poster tidak punya kata fokus yang berganti.
    - Kata Bab 3 diberi latar tipis demi kontras.
    - Cahaya klaster berupa lingkaran lembut, belum berdenyut (gerak datang di 6.5b).

**Uji dan build**
- `pnpm test` ke Neon `test`: 66/66 lulus, termasuk 6 uji Teks Landing dari Worker.
- `pnpm lint`, `pnpm typecheck`, dan `pnpm format:check` lulus.
- `pnpm build` lulus dengan 37 halaman; `/` statis dengan revalidasi 1 jam.
- Audit jejak AI bersih: tidak ada trailer, komentar AI, atau file lokal yang ter-track.

**Catatan terbuka**
- Foto kampung dan kalimat warga belum ada di seed, jadi kartu kampung dengan foto belum dicek di browser.
- Uji HP asli belum dilakukan (masuk 6.5d).

**Pratinjau (13 Desember 2026)**
- Build pratinjau `ca6971f` berhasil (status GitHub Vercel: success).
- `/` di pratinjau menampilkan landing: `h1` "Maratua", enam `h2` bab, 5 kartu program di rak Bab 5, 0 gambar gagal dimuat, tanpa overflow horizontal.
- Production belum berubah sampai merge; sesudah merge `/` harus tetap "Segera hadir".
