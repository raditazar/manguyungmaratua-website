# Delivery Gate 005: komponen dasar dan kerangka (12 Desember 2026)

Lingkup: `web/src/components/dasar/`, `web/src/components/kerangka/`, `web/src/app/(site)/(halaman)/` (layout, `/jurnal`, `/galeri`, `/dev/komponen`), tombol proposal di beranda, token status di `design/tokens.css`.
Mode: DURING. Design Read: kerangka halaman terstruktur (bukan landing) untuk publik umum dan calon sponsor, gaya guidebook pen.dev page 00, dial ENERGY 2 / RHYTHM 2 / MOTION 1. MOTION 1 karena gerak hanya berupa panel kaca navbar dan menu HP yang memudar 150 ms.

**Block 1: Hard Gate**
- R-02 PASS: 0 em dash di `web/src` (cek `git diff main..HEAD`).
- R-03 PASS: iframe 375 × 812 dan 360 × 640 di `/jurnal`, `/galeri`, `/dev/komponen`: `scrollWidth` 355 dan 340, tanpa overflow horizontal. Semua tombol, chip, tautan navbar, dan tautan footer tingginya minimal 44 px; tautan menu HP 56 px. Kolom footer dibungkus `flex-wrap`, sehingga di layar sempit menjadi satu kolom.
- R-17, R-18, R-36, R-38 PASS: tidak ada angka, testimoni, atau klaim. Tanggal penerjunan dan akun sosmed dibaca dari Pengaturan di admin.
- R-23 PASS: logo resmi; semua copy halaman kosong diambil dari frame `zi7uG` dan `NmYf7`.
- R-24 PASS dengan batas: navbar memuat enam tautan (keputusan diskusi 6.1). Di pratinjau, `/maratua`, `/program`, `/tim`, `/mitra` masih 404 karena dibangun di 6.2 sampai 6.4. Di production seluruh grup halaman dikunci `SITE_LIVE` (diuji: `/jurnal`, `/galeri`, `/dev/komponen` menjawab 404 dengan `noindex`), sehingga publik tidak pernah melihat navbar sebelum keempat halaman itu ada. Gate ulang di 6.4 wajib PASS tanpa batas.
- R-25 PASS: kontras dihitung dari nilai token. Terendah: badge Selesai 4,77 (latar dicerahkan dari `#D8EEDF` di pen.dev yang hanya 4,498), badge Berjalan 4,95, navy di atas oranye saat hover 5,31, teal-800 di sand-50 5,58. Teks footer di navy 6,80 sampai 9,14.
- R-26, R-35 PASS: dicek di pratinjau Vercel (build produksi) dan dev lokal.
  - Chip Soshum diklik: `aria-pressed` berpindah dari Semua ke Soshum.
  - Scroll 400 px: navbar mendapat `data-tergulir` dan latar kaca; kembali ke atas: transparan.
  - Menu HP: "Menu" membuka dialog layar penuh, tautan aktif Jurnal ditandai, Escape menutup, scroll halaman kembali.
  - Tautan internal di-fetch: `/`, `/jurnal`, `/galeri` 200; empat tujuan 6.2 sampai 6.4 masih 404 (lihat R-24).
  - Tautan luar dicek lewat `href`: Instagram dan TikTok. Tombol proposal belum tampil karena PDF belum diunggah.
  - Console: satu-satunya error adalah hydration mismatch dari atribut ekstensi browser di `<body>`.
- R-27 PASS: Jurnal dan Galeri punya keadaan kosong V1. Pengaturan kosong memakai nilai bawaan; data dibaca saat build, dan halaman diperbarui lewat `revalidateTag('pengaturan')`.
- R-32 PASS: Tab pertama memunculkan "Lewati ke isi", lalu berpindah ke merek dan tautan navbar dengan ring biru 2 px. Ring di footer oranye agar terlihat di navy. Dialog menu ditutup Escape.
- R-39 PASS: 0 kontrol tanpa `cursor: pointer`; tombol nonaktif `not-allowed`. Navigasi memakai `<a href>`, aksi memakai `<button>`. Tombol menu punya `aria-haspopup` dan `aria-controls`; chip filter memakai `aria-pressed`, atau `aria-current` bila berupa tautan. Satu `h1`; landmark header, nav, main, footer; logo `alt=""` karena wordmark di sebelahnya. Hover memakai warna dan garis bawah, active bergeser 1 px.
- R-40 PASS: logo memakai `width`/`height`; tidak ada skrip pihak ketiga. Lighthouse **tidak diukur**.

**Block 2: Purpose-Gate**
- R-09 PASS: badge status dan tag klaster adalah label data program (DESIGN.md 172). Penanda di atas judul halaman ("Jurnal", "Galeri") berupa teks kecil sesuai pen.dev, bukan pil.
- R-10 PASS: kaca hanya di satu elemen, yaitu navbar setelah scroll. Menu HP memakai latar sand-50 padat.
- R-12, R-13 PASS: tanpa bayangan dan tanpa glow.
- R-19 PASS: dua gerak saja (kaca navbar 300 ms dan pudar menu 150 ms), keduanya menjadi 0 ms di bawah reduced motion lewat token.

**Block 3: Liveliness**
- Titik fokus: judul Fraunces di setiap halaman.
- Satu aksen: oranye untuk tombol utama dan judul kolom footer.
- Motif identitas: serif Fraunces untuk judul, pil status KKN berwarna hijau di footer navy.

**Block 4: Craftsmanship**
- C-3 PASS: chip kategori Jurnal tidak ditampilkan selama jurnal masih kosong (PRD J5).
- R-05 PASS: footer dua kolom (Jelajahi, Ikuti kami), bukan template empat kolom.
- R-11 PASS: tombol `--radius-md`; pil hanya untuk chip, tag, badge, dan pil status (DESIGN.md 159).
- R-15 PASS: CTA spesifik ("Unduh proposal", "Ikuti di Instagram", "Buka Instagram @manguyungmaratua").
- R-31: ukuran, warna, dan copy dari frame `D9nfNn`, `TBKiG`, `b7K8Ty`, `PkMxi`, `hwo0G`, `UWVa2`, `zi7uG`, `NmYf7`. Lebar isi 1200 px menyamakan tepi navbar dan footer (pen.dev: navbar 120 px, footer 64 px).

**Temuan dan perbaikan di gate ini**
- Badge Selesai gagal AA (4,498): latar dicerahkan.
- `backdrop-filter` navbar terbuang saat minifikasi karena baris `-webkit-` ditulis manual bersama `var()`: baris prefix dihapus, dan minifier kini menulis kedua properti.
