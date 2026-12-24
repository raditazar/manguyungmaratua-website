# Delivery Gate 015: Layar pemuat landing

Tanggal: 24 Desember 2026. Mode: DURING. Branch `feat/loading-screen`, PR #2.

Lingkup:
- Lead:
  - `Tirai.tsx`, `Tirai.module.css`, dan `logoGaris.ts`: layar krem, garis logo tergambar, warna terisi, lalu memudar;
  - `Panggung.tsx`, `useModeLanding.ts`, `globals.css`, dan `(site)/page.tsx`: pemasangan, kriteria tampil, dan kunci scroll;
  - `scenes/mesin.ts`: selama layar tampil, adegan hanya digambar ulang bila ada yang berubah;
  - PRD B3, DEV-PLAN, dan TECH-SPEC 9.
- Worker: `web/tests/e2e/tirai.spec.ts`. Commit perbaikannya dibuat Lead di worktree Worker, karena sandbox menolak menulis `index.lock`.

**Block 1: Hard Gate (yang tersentuh)**
- **R-02 PASS:** 0 em dash di baris tambahan.
- **R-01 PASS:** warna garis berasal dari `public/logo.svg`, latar dan teks dari token `--sand-50` dan `--brand-navy-900`.
- **R-19 PASS:** animasi menunjukkan kemajuan muat dan berjalan sekali per sesi tab, tanpa putaran tak berujung. Tidak tampil pada "kurangi gerakan".
- **R-26, C-4 PASS:** klik, Esc, dan Tab membuka layar lebih cepat setelah hidrasi. Sebelum hidrasi ketiganya belum bekerja.
- **R-39 PASS:** layar `aria-hidden`. Pembaca layar tetap memakai `progressbar` di `Panggung`.
- **R-40 PASS:** logo punya ukuran tetap, dan lebar halaman tidak bergeser saat scrollbar kembali.
- **R-36:** Lighthouse untuk `/` versi 3D tidak diukur. CI hanya mengukur `/?mode=poster`. Speed Index kunjungan pertama versi 3D bisa turun karena layar menutup poster.

**Kunci scroll**
- `scrollY` tetap 0 selama layar tampil dan memudar, dengan roda mouse, Page Down, dan geseran jari emulasi (375 dan 1440). Setelah layar hilang, scroll berfungsi.

**Temuan CI, sudah diperbaiki**
- Setelah siap, mesin 3D merender terus di balik layar pemuat. Di runner CI satu bingkai butuh sekitar 1,55 detik, sehingga timer layar ikut terlambat dan layar bertahan lebih dari 10 detik. Sekarang mesin berhenti menggambar sampai layar hilang. Gerak air dan penyu mulai setelah layar memudar.
- Batas 4 detik baru berjalan setelah hidrasi. Pada muat dingin di pratinjau Vercel, layar tampil sekitar 8 detik. Sekarang batas itu ada di skrip inline: layar mulai terbuka 4 detik setelah tampil dan hilang paling lambat 5,5 detik setelah tampil, juga bila bundel gagal dimuat.

**Waktu di laptop sebelum perbaikan di atas (Chromium dengan GPU)**
- Biasa: layar hilang 3,1 sampai 4,9 detik sejak navigasi. Jaringan 4 Mbps: 5,1 sampai 5,8 detik.

**Kasus gagal**
- Tekstur diblokir: terbuka ke poster. JavaScript mati: layar tidak tampil. Semua chunk diblokir: dijaga uji e2e.

**Tampilan lain tidak berubah**
- Dibandingkan dengan `main` per piksel: poster 1440, serta Bab 1 sampai 3 di 375 dan Bab 3 di 1440, berbeda 0 piksel. Bab 1 dan 2 di 1440 berbeda 2 piksel.

**Page Down saat 3D dirender lewat CPU**
- `main` tanpa layar pemuat juga mengabaikannya: `scrollY` tetap 0 setelah 5 detik. Karena itu uji tombol menahan tekstur 3D, dan uji waktu tetap memakai 3D.
- Dengan GPU, satu dari enam putaran sebelum perbaikan kehilangan satu tekanan, saat thread utama baru saja macet sekitar satu detik. Sembilan tekanan di putaran ulang dan satu di pratinjau Vercel semuanya bergulir.

**Pemeriksaan teknis (CI, `c6ad22a`)**
- `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, dan `pnpm build` lulus.
- Playwright tanpa `@3d`: 25 lulus tanpa diulang, 1 dilewati (uji SEO hanya di proyek desktop).
- Lighthouse `/?mode=poster`: performa 0,89, sama dengan `main` (`03395c8`). Aksesibilitas, SEO, dan best practices lolos batas 0,9.
- Jejak AI: tidak ada penyebutan AI di baris tambahan, dan tidak ada trailer di `main..HEAD`.

**Pratinjau Vercel (`c6ad22a`, Chrome di laptop)**
- Muat dingin saat 3D belum siap: layar mulai terbuka 4,0 detik setelah tampil dan hilang di 6,1 detik, karena thread utama macet 2,7 detik. `scrollY` 0 saat layar hilang.
- Setelah itu roda mouse dan satu Page Down menggulir, dan versi 3D aktif.

**Belum diuji**
- iPhone Safari dan HP Android asli.

## Revisi: garis saja (24 Desember 2026)

- Atas permintaan pemilik proyek, logo tidak lagi diisi warna. Setelah garis utuh, layar menahan 0,25 detik lalu memudar 0,6 detik.
- Bila batas 4 detik tercapai lebih dulu, sisa garis dituntaskan dalam 0,25 detik, dan layar baru memudar setelah garis utuh tergambar. Layar hilang paling lambat 6 detik setelah tampil.
- Temuan di pratinjau, sudah diperbaiki: tanpa pengisian warna, layar sempat memudar sebelum garis utuh saat thread utama macet sekitar 1 detik.
- **R-02 PASS:** 0 em dash di baris tambahan. **R-19 PASS:** animasi lebih pendek dan tetap tanpa putaran.
- Kunci scroll, kriteria tampil, dan uji e2e yang ada tidak berubah. Satu uji ditambah: garis harus utuh saat layar mulai memudar.
- CI (`e5a1704`): 35 uji lulus tanpa diulang, 1 dilewati. Lighthouse `/?mode=poster` 0,88, sama dengan `main` (`f266fc7`).
- Pratinjau Vercel di laptop yang sedang terbebani, dua percobaan: garis utuh saat layar mulai memudar, dan `scrollY` 0. Layar tampil 6,9 dan 7,0 detik, lebih dari batas 6 detik, karena thread utama macet sekitar 2,1 detik dan timer ikut tertunda.
