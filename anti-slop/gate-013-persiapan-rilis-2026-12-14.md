# Delivery Gate 013: Persiapan rilis, 6.6b (14 Desember 2026)

Lingkup:
- Lead:
  - `web/src/components/admin/KesiapanRilis.tsx` dan `KesiapanRilis.module.css` (baru), `importMap.js`;
  - `docs/PANDUAN-KONTEN.md` (baru);
  - koreksi 6.6a: `TombolPublish.tsx` dihapus, lalu TECH-SPEC 5, 12, 14, DEV-PLAN 6.6, dan catatan di gate-012 diperbarui.
- Worker:
  - `29c92a1`: `server/kesiapan.ts`, tipe di `types/contract.ts`, `beforeDashboard` di `payload.config.ts`, `tests/kesiapan/kesiapan.test.ts`, dan uji panel di `tests/e2e/admin.spec.ts`;
  - `777e3b9`: `PublishButton` dilepas dari `Program.ts`, dan uji e2e kontributor diganti.

Mode: DURING.

Design Read: panel utilitas di dasbor admin Payload, untuk admin dan editor yang menyiapkan rilis. Panel memakai bahasa visual admin Payload, bukan identitas situs publik, supaya menyatu dengan layar di sekitarnya. Dial: ENERGY 1, RHYTHM 1, MOTION 1, karena ini alat kerja yang dibaca berulang, bukan halaman yang dipamerkan.

**Block 1: Hard Gate**
- **R-02 PASS:** 0 em dash di berkas baru dan di baris tambahan dokumen.
- **R-03 PASS:**
  - Diuji di build produksi, lebar 1440 dan 375, dengan data contoh dan dengan data kosong: overflow horizontal 0 di keempatnya.
  - Di 375 kolom tautan pindah ke bawah catatan, dan tanda status rata atas.
  - Tinggi tautan "Perbaiki" 44 px.
- **R-17, R-36, R-38 PASS:** panel hanya menampilkan hitungan dari data CMS. Tidak ada angka atau klaim lain.
- **R-23, R-24 PASS:** tidak ada aset baru dan navigasi tidak berubah.
- **R-25 PASS:** kontras dihitung dari warna terhitung, di keempat varian (terang dan gelap, 1440 dan 375), minimum per jenis teks:

| Teks | Terang | Gelap |
|---|---|---|
| Judul, label butir | 13,39 | 18,42 |
| Ringkasan, catatan | 13,39 | 15,45 |
| Tanda Siap/Belum | 8,82 | 9,34 |
| Tautan Perbaiki | 21 | 18,42 |

- **R-26, R-35 PASS:**
  - Build produksi lokal, dengan akun e2e sementara yang dihapus lagi oleh teardown.
  - Data contoh: 5 dari 10 butir wajib siap.
    - `dataContoh` menyebut Program, Tim, Mitra, Maratua.
    - `teksSementara` menyebut 42 lokasi; tiga pertama di Maratua, lalu "+39 lainnya".
    - Klaster multidisipliner tercatat kosong; proposal, kontak sponsorship, dan kontak publik belum diisi.
  - Data kosong (`seed:contoh --hapus`, cache data dihapus): 3 dari 10 butir wajib siap.
    - Placeholder bawaan Maratua tertangkap: `caraKeSana.dariBerau[1].isi` dan 4 lokasi lain.
    - Program, DPL, anggota kelima klaster, ringkasan dua kampung, dan mitra tercatat kosong.
  - Keyboard: Tab sampai ke tautan "Perbaiki" pertama memunculkan garis fokus 2 px. Enter membuka `/admin/collections/programs`.
  - 0 galat console di keempat varian.
  - Playwright (`--workers=1`, tanpa `@3d`) 12/12 lulus di 375 dan 1440:
    - admin melihat heading "Kesiapan rilis", kontributor tidak;
    - kontributor saintek melihat tombol Publish, field Status bisa diubah, field Nama terkunci.
- **R-27 PASS:**
  - Galat: bila `getKesiapanRilis` melempar, panel menampilkan "Kesiapan belum bisa dihitung. Muat ulang halaman ini." Ini dicek lewat kode, tidak disimulasikan.
  - Kosong: diuji dengan data kosong (di atas).
  - Memuat: tidak perlu, karena panel dirender di server bersama dasbor.
- **R-32 PASS:** tautan memakai `next/link` dengan `:focus-visible` 2 px.
- **R-34 PASS:** warna memakai variabel tema admin Payload (`--theme-elevation-*`, `--theme-success-*`, `--theme-warning-*`), yang dibalik di mode gelap. Kedua mode sudah diuji.
- **R-39 PASS:**
  - Panel adalah `section` dengan `aria-labelledby` ke `h2`.
  - Status ditulis sebagai teks "Siap" atau "Belum", bukan warna saja.
  - Tautan "Perbaiki" punya nama aksesibel lengkap ("Perbaiki Data contoh sudah dihapus").
  - Hover dan active dibedakan lewat latar.
- **R-40 PASS:** tidak ada media baru.

**Block 2: Purpose-Gate**
- **R-09 PASS:** tanda "Saran" berfungsi sebagai label tingkat butir. Butir saran tidak menahan rilis.
- **R-01, R-12, R-13:** tidak dipakai. Tanpa gradien, bayangan, atau glow.

**Block 3: Liveliness**
- Dial ENERGY 1, RHYTHM 1, MOTION 1 dinyatakan, dan keseragaman baris memang disengaja untuk daftar periksa.
- Titik fokus ada di ringkasan "N dari M butir wajib siap".
- Satu aksen: pasangan warna tanda status dari palet admin.

**Block 4: Craftsmanship**
- **C-1:** setiap butir berasal dari syarat rilis di PRD 10 dan DEV-PLAN 6.6.
- **C-3:** panel menggantikan pengecekan manual sebelum `SITE_LIVE=true`.
- **C-4:**
  - Di lokal dan pratinjau, panel menulis "Ini bukan situs produksi", supaya status kunci produksi tidak disalahartikan.
  - Kontributor tidak melihat panel, karena panel itu tidak berguna baginya.
- **R-31:**
  - Tata letak tiga kolom (tanda, isi, tautan): status bisa dibaca sekilas, dan tautan perbaikan dekat dengan masalahnya.
  - Lokasi teks sementara ditulis sebagai path data, supaya editor tahu field mana yang harus dicari.

**Pemeriksaan teknis**
- `pnpm typecheck`, `pnpm lint`, dan `pnpm format:check` lulus. `pnpm build` berhasil.
- `pnpm test`: 116/116 lulus di dua run, termasuk 12 uji `tests/kesiapan`. Run pertama sempat gagal di satu berkas (7 galat di luar uji, 3 uji terlewati); dua run berikutnya bersih.
- Halaman publik tidak diubah. Berkas yang berubah hanya:
  - komponen admin, `importMap.js`, dan `server/kesiapan.ts` (hanya dipakai panel);
  - tipe tambahan;
  - konfigurasi admin di `Program.ts` dan `payload.config.ts`.

  Uji e2e halaman publik tetap lulus. Diff tangkapan layar halaman publik tidak dijalankan, karena tidak ada berkas halaman publik yang berubah.
- Jejak AI: tidak ada penyebutan AI di berkas baru, dan tidak ada trailer di `main..HEAD`.

**Catatan untuk 6.6c**
- Status KKN dinilai per hari WITA. Panel menandai "Status KKN sesuai tanggal" belum siap mulai hari penerjunan sampai admin mengganti status. Ini sengaja, sebagai pengingat.
- Tanggal penerjunan bawaan (`bawaanPengaturan`) dihitung terisi. Pastikan tanggal itu benar sebelum rilis.
