# Delivery Gate 008: Tim dan Mitra (13 Desember 2026)

Lingkup:
- `web/src/app/(site)/(halaman)/tim/`: `page.tsx`, `tim.module.css`, `error.tsx`.
- `web/src/app/(site)/(halaman)/mitra/`: `page.tsx`, `mitra.module.css`, `error.tsx`.
- `web/src/components/tim/KartuAnggota` (kartu anggota dan, tanpa klaster, kartu DPL).

Mode: DURING.

Design Read: dua halaman kredibilitas untuk warga, kampus, dan calon sponsor, dengan gaya pen.dev page 06 dan 07. Dial ENERGY 1 / RHYTHM 2 / MOTION 1.
- ENERGY 1: kedua halaman berupa daftar, dan isinya yang menjadi fokus.
- RHYTHM 2: grid kartu yang seragam per klaster diselingi kartu DPL mendatar, daftar divisi, daftar alasan bernomor, slot logo per tingkat, dan panel kontak teal.
- MOTION 1: gerak hanya berupa hover garis slot logo.

**Block 1: Hard Gate**
- **R-02 PASS:** 0 em dash di diff `main..HEAD`.
- **R-03 PASS:** dicek lewat iframe 375 dan jendela 1440 di `next dev` dengan seed contoh.
  - `scrollWidth` tidak melebihi lebar layar di kedua lebar dan di kedua halaman.
  - Tim di HP: 2 kolom dengan gap 12, nama panjang tidak keluar dari kartu, kartu DPL dan baris divisi selebar wadah (315 px), kepala klaster 24 px, padding atas header 32.
  - Tim di desktop: 4 kolom (282 px), kartu DPL 520×112 sesuai pen.dev.
  - Mitra di HP: slot logo 2 kolom (utama 96 px, lainnya 72 px), panel kontak tersusun vertikal dengan padding 28.
  - Mitra di desktop: slot utama 384×140 dan lainnya 282×104, panel kontak padding 48/56.
  - Semua tautan di `main` minimal 44 px.
- **R-17, R-36, R-38 PASS:**
  - Jumlah "[x] anggota" dihitung dari data.
  - Pengantar Tim menyebut "sekitar 30 mahasiswa" dan "50 hari" dari copy pen.dev; tanggal penerjunan diambil dari Pengaturan.
  - Nama contoh tertulis jelas sebagai contoh (`[Nama DPL contoh]`, `Anggota Contoh Saintek 1`, `[Prodi]`, `[Fakultas]`), dan label oranye "Contoh isi, bukan data asli" tampil karena `contoh: true`.
  - Logo seed bertuliskan "Logo contoh".
- **R-18 PASS:** tidak ada testimoni.
- **R-23 PASS:** tanpa foto orang. Avatar memakai inisial (pola pen.dev `Dx9EY`), dan foto hanya tampil bila Media punya `izinFoto`.
- **R-24 PASS:** `/tim` dan `/mitra` sudah ada di navbar sejak 6.1 dan kini punya halaman. Production tetap terkunci lewat layout `(halaman)`.
- **R-25 PASS:** dihitung dari warna terhitung di browser.
  - Inisial avatar (Fraunces 32 bold, teks besar): saintek 5,72; soshum 3,22; medika 5,09. Agro-600 di agro-50 hanya 2,95, jadi inisial agro memakai agro-900.
  - Inisial DPL teal-800 di sand-100 5,04. Detail prodi 6,93 di putih. Chip divisi 12,36.
  - Nomor alasan dan label tingkat teal-800 di sand-50 5,58.
  - Panel kontak: judul putih di teal-800 5,96; tautan sand-100 di teal-800 5,04.
- **R-26, R-35 PASS:** dicek di `next dev` lokal dengan seed contoh di Neon `dev`.
  - Tim menampilkan 1 DPL dan 16 anggota dalam 4 klaster, urut Saintek, Soshum, Agro, Medika, lalu 8 divisi bawaan.
  - Mitra menampilkan 3 alasan bawaan dan 7 logo (2 utama, 3 pendukung, 2 media).
  - Data uji sementara: tautan mitra pertama `https://contoh.id`, email, dan WA diisi.
    - Logo menjadi tautan ke `https://contoh.id` dengan `rel=noopener`, nama aksesibel dari `alt` logo, `cursor: pointer`, dan garis teal saat hover.
    - Panel kontak menampilkan Instagram, `mailto:sponsorship@contoh.id`, dan `https://wa.me/6281200000000`.
    - Data uji dikembalikan sesudahnya.
  - `seed:contoh --hapus`:
    - Tim menampilkan keadaan kosong "Daftar anggota menyusul" dengan tombol "Ikuti di Instagram", dan divisi bawaan tetap tampil.
    - Mitra menampilkan panel "Jadilah mitra pertama kami".
  - Tombol "Unduh proposal" hanya dirender bila `proposalUrl` ada. Proposal di `dev` masih kosong, jadi tombol ini dicek lewat kode saja.
  - Console: hanya hydration mismatch dari atribut ekstensi browser (`bis_skin_checked`).
- **R-27 PASS:**
  - Kosong:
    - Klaster tanpa anggota dan tingkat tanpa logo disembunyikan.
    - Bila semua kosong, tampil keadaan kosong.
    - Divisi, alasan, dan label tingkat jatuh ke teks bawaan.
  - Memuat: halaman statis dengan revalidasi tag, tanpa keadaan memuat di sisi klien.
  - Galat: `error.tsx` per halaman dengan tombol "Coba lagi".
- **R-32 PASS:** semua kontrol adalah tautan asli dengan ring fokus global `:focus-visible`. Tidak ada widget khusus.
- **R-39 PASS:**
  - Satu `h1` per halaman.
  - Tim: `h2` untuk DPL, tiap klaster, dan divisi.
  - Mitra: `h2` untuk alasan, tiap tingkat, dan kontak; `h3` untuk judul alasan.
  - Anggota, divisi, logo, dan saluran kontak berupa `<ul>`; alasan berupa `<ol>`, dengan nomor visual `aria-hidden`.
  - Inisial avatar `aria-hidden` karena nama tertulis di sebelahnya.
- **R-40 PASS:** gambar lewat `FotoGambar` dengan `width` dan `height`. Tidak ada gambar hero. Lighthouse **tidak diukur**.

**Block 2: Purpose-Gate**
- **R-09 PASS:** label oranye contoh adalah status data. Tidak ada badge lain.
- **R-11 PASS:** pill hanya untuk avatar dan chip divisi (pen.dev). Kartu, slot, dan panel memakai `radius-lg` atau `radius-md`.
- **R-14 PASS:** kartu anggota sengaja seragam karena setiap anggota setara. Hierarki datang dari kartu DPL yang mendatar dan warna avatar per klaster.

**Block 3: Liveliness**
- Titik fokus: judul "Siapa kami" dan kartu DPL di Tim; daftar bernomor "Kenapa mendukung" dan panel kontak teal di Mitra.
- Satu aksen: warna klaster pada avatar, sama dengan kode warna klaster di Program.
- Motif identitas: angka Fraunces teal (nomor alasan, sama dengan nomor langkah di Maratua) dan inisial Fraunces di avatar.

**Block 4: Craftsmanship**
- **C-3 PASS:**
  - "Unduh proposal" hanya tampil bila PDF ada.
  - Email dan WA hanya tampil bila admin mengisinya.
  - Tautan Instagram cadangan di panel kosong Mitra dibuang karena panel kontak tepat di bawahnya sudah memuatnya.
- **C-4 PASS:** keadaan berisi dan kosong dicek di HP dan desktop.
- **R-15 PASS:** CTA spesifik: "Unduh proposal", "Ikuti di Instagram", "Coba lagi".
- **R-31:**
  - Ukuran dari frame page 06 dan 07.
  - Penyimpangan dari pen.dev:
    - Inisial agro memakai warna 900 demi kontras.
    - Catatan "[Daftar divisi final: data menyusul]" tidak ditampilkan, karena divisi kini diisi admin lewat global Halaman Tim.

**Temuan dan perbaikan di gate ini**
- Inisial "[Nama DPL contoh]" terbaca "[D". Inisial kini diambil dari huruf saja ("ND").
- Inisial agro 2,95:1. Kini agro-900.
- Daftar alasan tanpa foto melebar 1200 px. Kini dibatasi 656 px sesuai pen.dev.
- Keadaan kosong Mitra tanpa proposal menampilkan tautan Instagram dua kali. Yang di panel kosong dibuang.

**Uji dan build**
- `pnpm test` ke Neon `test`: 60/60 lulus, termasuk uji Tim dan Mitra dari Worker. Branch `dev` dan `test` sempat kedaluwarsa di Neon lalu dibuat ulang.
- `pnpm lint`, `pnpm typecheck`, dan `pnpm format:check` lulus.
- `pnpm build` lulus dengan 37 halaman; `/tim` dan `/mitra` statis.
- Audit jejak AI bersih: tidak ada trailer, komentar AI, atau file lokal yang ter-track.

**Catatan terbuka**
- Logo seed dibuat `sharp` dari teks, sehingga tampil putih di atas hitam. Logo ini hanya placeholder dev dan dihapus `--hapus`.
- Tampilan dengan foto anggota dan foto alasan belum dicek di browser karena seed tidak memuat foto.

**Pratinjau (13 Desember 2026)**
- Build pratinjau `612a9d4` pertama gagal dengan "password authentication failed for user 'neondb_owner'", karena env Preview masih memakai branch Neon `dev` yang sudah kedaluwarsa. Setelah env diganti, redeploy berhasil.
- `/tim` di pratinjau: 1 DPL berinisial "ND", 16 anggota, 8 divisi, label contoh tampil, tanpa overflow.
- `/mitra` di pratinjau: 3 alasan, tiga tingkat dengan 7 logo termuat, tautan Instagram di panel kontak, tanpa overflow.
- Console hanya memuat galat skrip ekstensi browser.
- Production tetap terkunci: `/` 200, sedangkan `/tim` dan `/mitra` 404 dengan `noindex`.
