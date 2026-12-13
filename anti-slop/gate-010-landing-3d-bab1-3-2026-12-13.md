# Delivery Gate 010: Landing 3D Bab 0 sampai 3, 6.5b (13 Desember 2026)

Lingkup:
- `web/src/scenes/`: `mesin.ts`, `lapisan.ts`, `tata.ts`, `bab1.ts` sampai `bab3.ts`, `camera/path.ts`, `camera/napas.ts`, `loader/assets.ts`, `effects/` (partikel dan kilau, penutup awan, riak, kata), `studio.ts`, dan bagian 3D di `config.ts`.
- `web/src/components/landing/`: `Panggung.tsx` dan `Panggung.module.css` (baru), `Landing.tsx`, `Landing.module.css`, `PosterBab.tsx`.
- `web/src/hooks/useModeLanding.ts`.
- `web/public/landing/bab1` dan `bab3`: potongan penyu bersirip terpisah (960 dan 1920) dari `prototype/landing/img`.
- `web/package.json`: `three`, devDependencies `@types/three`, `@theatre/core` dan `@theatre/studio` 0.7.2.

Mode: DURING.

Design Read: beranda cerita tujuh bab untuk warga, kampus, dan calon sponsor, dial ENERGY 3 / RHYTHM 3 / MOTION 3 (DESIGN.md bagian 12). 6.5b memberi gerak pada Bab 1 sampai 3: kamera mengikuti scroll, dua transisi (awan 1 ke 2, menyelam 2 ke 3), dan gerak idle lapisan A, B, C (DESIGN.md 7.3). Bab 4 sampai 7 tetap poster sampai 6.5c.

**Block 1: Hard Gate**
- **R-02 PASS:** 0 em dash di baris tambahan `git diff main -- web/src`.
- **R-03 PASS:** dicek di `next dev`, jendela 1993 × 946 dan 1993 × 1020 serta iframe 375 × 740.
  - HP: `scrollWidth` 355 sama dengan `clientWidth` 355 di Bab 1 sampai 3 dalam mode 3D.
  - Pemuat sempat lebih lebar dari layar 375 (teks `nowrap`) dan memunculkan gulir mendatar. Kini lebarnya dibatasi `100% - space-8` dan teksnya boleh turun baris.
  - Ganti ukuran 900, 375, 1200, lalu 375 px: tetap satu kanvas, ukurannya mengikuti, mode tetap 3D.
- **R-17, R-18, R-36, R-38 PASS:** tidak ada teks baru selain "Jeda gerak" dan "Lanjutkan gerak". Teks bab tetap dari global Teks Landing (6.5a).
- **R-23 PASS:** tidak ada aset baru. Potongan penyu bersirip sudah ada di `prototype/landing/img` dan `design/art/lapisan`; awan, kilat, dan gelembung dibuat shader.
- **R-24 PASS:** navbar tidak berubah.
- **R-25 PASS:**
  - Pada pose diam, mode 3D menggambar komposisi yang sama dengan poster. Selisih piksel Bab 1 antara `?mode=3d&diam` dan `?mode=poster` rata-rata 1,7 dari 255, sisanya titik kilau. Angka kontras gate-009 tetap berlaku.
  - Cakrawala Bab 1 sempat naik sekitar 10 px karena margin bidang ikut melebar ke atas. Kini margin cermin hanya ke kiri, kanan, dan bawah (`muatTutup`).
  - Gradasi keterbacaan Bab 2 dan 3 dipindah ke wadah kanvas yang menempel. Warnanya sama dengan `.layar::after` poster, opasitasnya mengikuti bab yang tampil. Sebelumnya gradasi itu tampak sebagai pita yang ikut naik saat Bab 2 masuk dari bawah.
  - Judul Bab 3 diukur dengan metode tangkapan layar yang sama di kedua mode: poster 3,24, 3D 3,20. Metode ini tercemar tepi huruf, jadi kedua mode setara; angka gate-009 (8,68) tetap berlaku.
  - Kata Bab 3 di HP berada di bawah gradasi judul (0,6 sampai 30% tinggi layar), jadi teksturnya ikut gelap. Di layar potret kata tetap HTML seperti poster dan mesin hanya menggeser letaknya. Di desktop kata ada di luar gradasi dan digambar sebagai tekstur dengan latar dan garis bawah yang sama dengan poster.
  - Selama segmen pindah (awan, menyelam) tidak ada teks di layar.
- **R-26, R-35 PASS:** dicek di `next dev` lokal dengan seed contoh.
  - `?mode=3d&diam`: poster tampil dulu, lalu `data-mode="3d"` dan kanvas, tanpa lompatan.
  - Scroll 1 ke 2: awan menutup, adegan berganti, awan membuka ke atol. Scroll 2 ke 3: kamera turun menembus permukaan, kilat dan gelembung, lalu adegan bawah laut.
  - Pin Bab 2 mengikuti titik kampung di gambar pulau, desktop dan HP. Di HP pin sempat tersembunyi tepat di awal Bab 2 karena batas segmen pecahan piksel; kini selisih 1 px dihitung sudah tiba.
  - Klik "Pesisir" di Bab 3 menuju `#masalah-pesisir` (hash berubah, target di atas layar); mode tetap 3D.
  - Daftar kampung Bab 2 dan daftar masalah Bab 3 bergulir di atas adegan yang tetap berjalan.
  - Akhir Bab 3 menyerahkan layar ke poster Bab 4 tanpa celah.
  - Tombol "Jeda gerak": dua tangkapan layar 1,5 detik saat dijeda identik; setelah "Lanjutkan gerak" adegan bergerak lagi.
  - Console: hanya hydration mismatch dari atribut ekstensi browser (`bis_status`). Info dev `[landing] kembali ke poster: pembaca sudah lewat Bab 1` muncul saat iframe dimuat ulang dengan posisi scroll tersimpan, sesuai aturan aktivasi.
- **R-27 PASS:**
  - Memuat: poster Bab 1 sudah tampil, pemuat (logo, `teks.pemuat`, batang tanpa persen, `role="progressbar"`) di bawah.
  - Galat: WebGL gagal, berkas gagal dimuat, lebih dari 8 detik, atau FPS di bawah 30 selama 2 detik pertama: halaman tetap poster. Uji FPS kini hanya menghitung waktu menggambar; jeda panjang (tab disembunyikan, peramban sibuk sesaat) tidak dihitung, karena sebelumnya tab yang baru dibuka langsung jatuh ke poster.
  - Batas 8 detik dicek lewat kode, belum lewat throttling jaringan.
- **R-32 PASS:** kata Bab 3 tetap tautan HTML di atas kanvas. Tab mencapai kelima kata, ring fokus tampil di posisi kata yang digambar. Tautan di luar layar bab disembunyikan (`visibility: hidden`), jadi keluar dari urutan Tab. Tombol jeda bisa difokus dan dipakai dengan Enter dan Space.
- **R-33 PASS:** semua perubahan di sumber.
- **R-39 PASS:**
  - `prefers-reduced-motion`, `saveData`, jaringan 2g dan 3g, memori atau inti di bawah 4, atau tanpa WebGL2: versi poster (`useModeLanding`).
  - Gerak idle berjalan lebih dari 5 detik, jadi ada tombol "Jeda gerak" (`<button>`, `cursor: pointer`, hover, aktif, fokus) yang menempel di kiri bawah selama Bab 1 sampai 3.
  - Kanvas dan lapisannya `aria-hidden`; teks dan tautan tetap HTML.
- **R-40 PASS:**
  - Three.js dan kode bab ada di satu chunk terpisah, 137 KB gzip, dimuat lewat `import()` saat peramban senggang setelah poster tampil. Muatan awal JS dan CSS `/` 206 KB gzip; tidak ada Three.js di dalamnya.
  - `grep theatre .next/static` kosong.
  - Tekstur memakai berkas 960 atau 1920 yang sama dengan poster.
  - FPS di laptop: 81 saat diukur dengan `requestAnimationFrame` di jendela 1993 px. Lighthouse dan FPS HP asli **tidak diukur**.

**Block 2: Purpose-Gate**
- **R-01 PASS:** gradasi hanya untuk keterbacaan (sama dengan poster) dan kilat permukaan saat menyelam (penanda menembus air).
- **R-10, R-13 PASS:** tidak ada kaca atau glow baru.
- **R-12 PASS:** tombol jeda tanpa bayangan; tepinya garis tipis karena duduk di atas lukisan.
- **R-19 PASS:** setiap gerak punya alasan dari DESIGN.md 7.3: kamera bernapas dan parallax kursor (A), benda melayang, awan bergeser, dan sirip penyu (B), partikel dan riak kursor (C). Transisi menyambung dua bab, tanpa fade.

**Block 3: Liveliness**
- Dial MOTION 3 kini terpenuhi untuk Bab 1 sampai 3.
- Titik fokus per layar sama dengan poster. Satu aksen tetap oranye proposal.
- Motif identitas: penyu yang sama berenang di setiap bab, kini dengan sirip yang bergerak.

**Block 4: Craftsmanship**
- **C-2 PASS:** semua kontrol berfungsi (lihat R-26).
- **C-4 PASS:** poster, 3D desktop, dan 3D HP dicek. Resize tanpa reload.
- **R-31:**
  - Segmen scroll diukur dari elemen DOM (`data-segmen`), bukan angka tetap, supaya tinggi bab yang berubah karena isi tetap selaras dengan kamera.
  - Jarak pindah (`.sela`) hanya ada di mode 3D, jadi versi poster sama persis dengan 6.5a.
  - Penyimpangan dari keputusan 13 Desember: kata Bab 3 di layar potret tidak beriak (tetap HTML) karena gradasi judul menutupinya. Tombol "Jeda gerak" tidak ada di page 08; ditambah karena gerak idle tanpa henti melanggar WCAG 2.2.2.

**Uji dan build**
- `pnpm test`: 66/66 lulus.
- `pnpm lint`, `pnpm typecheck`, dan prettier lulus.
- `pnpm build` lulus, 37 halaman.
- Audit jejak AI bersih: tidak ada trailer, komentar yang menyebut AI, atau file lokal yang ter-track.

**Catatan terbuka**
- Uji HP asli (kelas menengah) masuk 6.5d.
- Saat dijeda, kamera kembali ke pose diam tanpa napas, jadi ada geser kecil saat jeda dan lanjut.

**Pratinjau (13 Desember 2026)**
- Build pratinjau `9a4e24a` berhasil (status GitHub Vercel: success).
- `/` di pratinjau, jendela 1480 px: poster lalu `data-mode="3d"`, kanvas, dan tombol "Jeda gerak"; tanpa overflow horizontal; 0 gambar gagal dimuat.
- Bab 2 dengan dua pin di atas kampung dan Bab 3 dengan lima kata bergaris bawah tampil sama dengan lokal.
- Console: hanya galat dari ekstensi dompet kripto di peramban penguji (`requestProvider.js`).
- Production belum berubah sampai merge; sesudah merge `/` harus tetap "Segera hadir".
