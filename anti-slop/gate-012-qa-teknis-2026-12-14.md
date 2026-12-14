# Delivery Gate 012: QA teknis V1, 6.6a (14 Desember 2026)

Lingkup:
- Lead:
  - `web/src/app/sitemap.ts` (baru) dan `robots.ts` (tambah `sitemap`);
  - `noindex` untuk `/jurnal` dan `/galeri`;
  - `web/src/components/admin/TombolPublish.tsx` (baru) dan `importMap.js`;
  - Vercel Web Analytics di `(site)/layout.tsx`;
  - preload foto utama di `components/program/FotoGambar.tsx`;
  - config: `playwright.config.ts`, `lighthouserc.json` (baru), `.github/workflows/ci.yml`, skrip `export:content`, `.gitignore`.
- Worker (`b54320e`):
  - pendaftaran `PublishButton` di `Program.ts`;
  - `server/ekspor.ts` dan `scripts/export-content.ts`;
  - `tests/e2e/` (enam berkas);
  - `tests/ekspor/ekspor.test.ts`.

Mode: DURING.

**Block 1: Hard Gate**
- **R-02 PASS:** 0 em dash di baris tambahan `git diff main -- web`.
- **R-03 PASS:** uji e2e `tautan.spec.ts` mengecek tidak ada overflow horizontal di `/`, `/maratua`, `/program`, `/tim`, dan `/mitra` pada 375 dan 1440.
- **R-17, R-18 PASS:** tidak ada teks antarmuka baru.
- **R-24 PASS:** navbar dan footer tidak berubah. Jurnal dan Galeri tetap di navbar sesuai pen.dev.
- **R-25 PASS:** tampilan tidak berubah. Tangkapan layar halaman penuh `/?mode=poster`, `/program`, dan `/program/airlindung-maratua` di 375 dan 1440, sebelum dan sesudah perubahan performa: 0 piksel berbeda di keenamnya.
- **R-26 PASS:**
  - Playwright, build produksi, seed contoh: 12/12 lulus di proyek `hp` (375) dan `desktop` (1440).
    - Beranda poster: tujuh bab, tanpa kanvas, kartu statis tampil.
    - Program: filter klaster mengubah URL, detail terbuka, slug asal menampilkan 404 dengan tautan beranda.
    - Tautan: semua tautan internal dari lima halaman utama menjawab di bawah 400.
    - Admin: admin masuk ke dasbor. Kontributor saintek membuka program saintek: tombol simpan draf ada, tombol Publish tidak ada.
  - Uji `@3d` dengan `--headed`: 2/2 lulus. Di headless keduanya gagal karena WebGL perangkat lunak terlalu lambat (di proyek HP sampai melewati batas waktu), jadi uji ini hanya untuk lokal.
  - Tombol Publish hanya disembunyikan di tampilan. Penolakan di server (`tegakkanReview`) tidak berubah, dan uji akses lama tetap lulus.
- **R-27 PASS:** `pnpm export:content` menulis 11 berkas JSON (7 koleksi, 4 global) ke `web/ekspor/2026-12-14/`. `users.json` hanya memuat `id, email, nama, peran, klaster`, tanpa `hash` dan `salt`. Akun e2e sudah terhapus oleh teardown. `web/ekspor/` diabaikan git.
- **R-33 PASS:** semua perubahan di sumber.

**Block 2: SEO dan rilis**
- `/sitemap.xml` di lokal: `/`, `/maratua`, `/program`, `/tim`, `/mitra`, dan 24 detail program. Saat `situsTerkunci()` hanya `/`. Revalidasi 1 jam.
- `/robots.txt` di non-produksi: `Disallow: /` ditambah baris `Sitemap`. Aturan produksi tidak berubah.
- `/jurnal` dan `/galeri`: `<meta name="robots" content="noindex, follow">`.
- Analytics hanya dirender bila `process.env.VERCEL` ada, jadi build lokal dan CI tidak meminta `/_vercel/insights/script.js` yang 404.

**Block 3: Lighthouse** (mobile, lokal, Chromium Playwright, 3 run per URL)
- Accessibility, SEO, dan best practices 1,0 di `/?mode=poster`, `/program`, dan `/program/airlindung-maratua`.
- Performa di bawah 0,9 di run terbaik:

| URL | Performa | Penyebab utama |
|---|---|---|
| `/` mode 3D | 0,55–0,59 | Chunk 3D: 5,3 detik skrip pada CPU 4x, TBT 1,6–2,8 detik, total 2,7 MB |
| `/?mode=poster` | 0,77–0,85 | LCP 3,8 detik; lapisan Bab 2–3 ikut dimuat karena berada dalam jarak lazy-load Chrome; total 1,36 MB |
| `/program` | 0,75–0,91 | TBT dari hidrasi React (chunk react-dom) |
| `/program/airlindung-maratua` | 0,79–0,85 | LCP 4,0 detik, foto hero di host Blob |

- Skor lokal tidak stabil: `benchmarkIndex` berayun 552–1273 dalam satu sesi karena aplikasi lain berjalan, sehingga run berikutnya turun ke 0,42–0,73.
- Dicoba dan dibatalkan: `experimental.inlineCss` menaikkan Style & Layout dokumen ke 4,4 detik.
- Dipertahankan: preload foto utama ber-`prioritas` lewat `preload()` React (`<link rel="preload" as="image">` dengan `imageSrcSet`), tanpa perubahan tampilan.
- Mengecilkan lapisan Bab 1 ke berkas 960 di HP ditolak: sizes sekarang sudah benar. Lapisan laut menutup kotak 55vh, sehingga di DPR 1,75 butuh sekitar 1400 px, dan berkas 960 akan tampak buram.
- Keputusan pemilik proyek: performa menjadi peringatan di CI sampai 6.6b. Accessibility, SEO, dan best practices tetap menggagalkan CI.

**Uji dan build**
- `pnpm test`: 104/104 lulus (101 lama + 3 uji ekspor).
- `pnpm lint`, `pnpm typecheck`, dan `pnpm format:check` lulus.
- `pnpm build` lulus, `/sitemap.xml` statis dengan revalidasi 1 jam.
- Audit jejak AI bersih: tidak ada trailer, tidak ada komentar yang menyebut AI, dan tidak ada berkas lokal (`CLAUDE.md`, `AGENTS.md`, `docs/CONTRACT.md`) yang ter-track.

**Catatan terbuka**
- CI baru (seed, e2e, Lighthouse) belum pernah berjalan di GitHub Actions; hasil pertama terlihat setelah push.
- Run CI yang berjalan bersamaan memakai satu branch Neon `ci`, jadi data seed bisa bertabrakan. `seed:contoh --hapus` selalu dijalankan di akhir.
- Bila proses e2e terputus sebelum teardown, akun `e2e-*@contoh.test` bisa tertinggal, karena berkas daftar akunnya ada di `test-results/` yang dibersihkan Playwright. Kata sandinya acak dan tidak disimpan.
- Performa ≥ 90 (PRD 10) diukur ulang dengan PageSpeed Insights di produksi berkonten asli pada 6.6b.
- Pemilik proyek perlu menyalakan Web Analytics di dashboard Vercel.

**Pratinjau (14 Desember 2026)**
- Build pratinjau `7c12253` berhasil (status GitHub Vercel: success).
- `/` di pratinjau, jendela desktop: `data-mode="3d"`, tanpa overflow horizontal, 0 galat console.
- `/sitemap.xml`: 29 URL dengan domain produksi (`manguyungmaratua-website.vercel.app`). `/robots.txt`: `Disallow: /` (bukan produksi) dan baris `Sitemap`.
- `/jurnal`: `noindex, follow`.
- Analytics terpasang (`window.va` ada). Data baru tercatat setelah Web Analytics dinyalakan di dashboard Vercel.
- CI baru (seed, e2e, Lighthouse) hanya berjalan pada pull request dan push ke `main`, jadi belum berjalan untuk branch ini.

**Koreksi di 6.6b (14 Desember 2026)**
- Klaim "penolakan di server (`tegakkanReview`)" di R-26 keliru untuk Program. Hook itu sengaja tidak dipasang di Program (kontrak 6.2), dan kontributor memang boleh menerbitkan perubahan status program klasternya.
- Akibatnya, menyembunyikan tombol Publish di Program membuat perubahan status dari kontributor hanya tersimpan sebagai draf.
- Pemilik proyek memutuskan mengikuti 6.2. Di 6.6b `TombolPublish` dilepas dari Program, komponennya dihapus, dan uji e2e kontributor diganti. Rinciannya ada di gate-013.
