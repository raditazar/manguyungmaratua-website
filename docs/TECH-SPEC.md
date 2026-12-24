# TECH-SPEC: Website Tim Manguyung Maratua 2027

Status: draft untuk review (Fase 5), 11 Desember 2026
Rujukan: [PRD.md](PRD.md), [DESIGN.md](DESIGN.md), [catatan-landing.md](catatan-landing.md)

Dokumen ini menggabungkan spesifikasi kebutuhan dan rancangan teknis: stack, struktur kode, model konten, peran admin, rendering, arsitektur landing 3D, kualitas, dan serah terima. Aturan kerja harian ada di [CONTRIBUTING.md](CONTRIBUTING.md).

## 1. Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js 16 (App Router), TypeScript strict | Render di server (SEO dan preview share), satu aplikasi untuk situs dan admin |
| CMS | Payload 3 (3.95 saat ditulis), di dalam aplikasi Next.js yang sama | Gratis dan open source. Peran Kontributor, draft, jadwal terbit, dan ukuran foto otomatis tersedia tanpa biaya. Paket gratis Sanity hanya punya peran Admin dan Viewer tanpa jadwal terbit (lihat 15) |
| Database | Postgres di Neon (`@payloadcms/db-postgres`) | Paket gratis cukup untuk ukuran konten tim, dan bisa dipasang dari integrasi Vercel |
| Foto | Vercel Blob (`@payloadcms/storage-vercel-blob`, adapter resmi) | Ukuran HP, desktop, dan OG dibuat Payload saat unggah, jadi tidak perlu layanan transformasi. Cloudinary tidak dipakai karena hanya ada plugin komunitas |
| Hosting | Vercel Hobby | Gratis untuk proyek non-komersial. Deploy otomatis dari GitHub |
| 3D landing | Three.js langsung (0.18x), tanpa React Three Fiber | Keputusan PRD: modular dan bisa dirawat tim berikutnya |
| Gaya | CSS Modules dan CSS variables dari `design/tokens.css` | Satu sumber token. Tidak ada nilai warna atau jarak yang ditulis langsung |
| Paket | pnpm, Node 24 LTS | |
| Analytics | Vercel Web Analytics | Gratis, tanpa cookie, terpasang dengan satu komponen |

Payload 4 sedang beta. Proyek dimulai di Payload 3 dan pindah ke 4 setelah versi stabilnya keluar dan panduan migrasinya tersedia.

## 2. Arsitektur

```mermaid
flowchart LR
    P[Pengunjung<br/>browser HP / laptop] -->|HTML, gambar| V
    E[Tim<br/>admin di /admin] -->|login, tulis, unggah| V
    subgraph V[Vercel]
      N[Next.js<br/>halaman publik + landing 3D]
      A[Payload<br/>admin + API]
      C[Vercel Cron<br/>jadwal terbit]
    end
    N --> A
    C -->|/api/payload-jobs/run| A
    A --> DB[(Neon Postgres)]
    A --> B[(Vercel Blob<br/>foto)]
    P -->|foto| B
```

Halaman publik dibaca dari Payload lewat Local API di server (tanpa HTTP), lalu disajikan statis dan diperbarui saat konten terbit (bagian 6).

## 3. Struktur folder

Aplikasi ada di `web/` dengan kode di `web/src/`. Kepemilikan folder dibagi dua supaya frontend dan backend bisa dikerjakan paralel tanpa bertabrakan:

| Folder | Isi | Pemilik |
|---|---|---|
| `web/src/app/(site)/` | Halaman publik: Beranda, Maratua, Program, Jurnal, Galeri, Tim, Mitra, 404 | Frontend |
| `web/src/app/(payload)/` | Route admin bawaan Payload. Dibuat sekali saat setup, tidak diubah manual | Frontend (setup) |
| `web/src/app/api/` | Route handler: API Payload, revalidate, pratinjau, endpoint job | Backend |
| `web/src/components/` | Komponen UI (kartu program, kartu jurnal, bento, hero detail, navbar, footer) dan antarmuka landing | Frontend |
| `web/src/scenes/` | Landing 3D: satu file per bab, `camera/`, `loader/`, `effects/`, `config.ts` | Frontend |
| `web/src/hooks/` | Hook React (deteksi fallback 3D, scroll bab, reduced motion) | Frontend |
| `web/src/styles/` | `tokens.css` (salinan dari `design/tokens.css`), gaya global | Frontend |
| `web/public/` | Lapisan landing (`landing/` dan `manifest.json`), ikon situs | Frontend |
| `web/src/lib/cms/` | `payload.config.ts`, `collections/`, `globals/`, `access/`, `hooks/`, `migrations/` | Backend |
| `web/src/server/` | Fungsi baca data untuk halaman (contoh `getProgramList`, `getJurnalBySlug`). Satu-satunya jalan frontend membaca data | Backend |
| `web/src/types/contract.ts` | Tipe data yang dipakai bersama frontend dan backend | Backend |
| `web/tests/` | Uji unit akses peran dan fungsi server, uji Playwright | Backend |

`package.json`, lockfile, dan konfigurasi (`next.config`, `tsconfig`, lint, test runner) adalah milik bersama dan diubah lewat satu pemilik.

Aturan: frontend tidak mengimpor dari `web/src/lib/cms/` secara langsung. Data diambil lewat `web/src/server/`, dan tipenya dari `web/src/types/contract.ts`.

## 4. Model konten

Keterangan akses: **A** admin, **E** editor, **K** kontributor klaster (hanya untuk klasternya), **P** publik (hanya yang terbit). Semua koleksi bertanda "draft" memakai versi dan draft Payload.

### 4.1 Program (draft)

| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| nama | teks | ya | Contoh: Sahabat Laut Maratua |
| slug | teks | ya | Otomatis dari nama, unik, dipakai di URL `/program/[slug]` |
| klaster | pilihan | ya | saintek, soshum, agro, medika, multidisipliner |
| kampung | pilihan banyak | ya | Teluk Harapan, Payung-Payung (boleh keduanya) |
| status | pilihan | ya | Rencana, Persiapan, Berjalan, Selesai |
| subjudul | teks | ya | Maks. 80 karakter (kartu program) |
| kenapa, tujuan, kegiatan | rich text | ya | Bagian halaman detail |
| bersamaSiapa | rich text | tidak | Mitra lokal |
| fotoUtama | upload | tidak | Kosong: hero memakai warna klaster dan ilustrasi landing |
| urutan | angka | tidak | Untuk Bab 5 landing |

Akses: baca P; buat dan ubah A, E; K hanya boleh mengubah `status` program klasternya. Hapus A.

### 4.2 Catatan progress (draft)

Satu catatan bertanggal per kemajuan program (PRD: tanpa persentase).

| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| program | relasi Program | ya | |
| tanggal | tanggal | ya | |
| isi | teks panjang | ya | Maks. 600 karakter supaya ringkas dari HP |
| foto | upload banyak | tidak | Maks. 4 |
| tahapReview, catatanRevisi | lihat 5.2 | | |

Akses: baca P; buat dan ubah K (program klasternya), E, A; publish E, A.

### 4.3 Jurnal (draft, jadwal terbit)

| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| judul, slug | teks | ya | URL `/jurnal/[slug]` |
| ringkasan | teks | ya | Maks. 160 karakter, dipakai kartu dan meta description |
| sampul | upload | ya | |
| kategori | pilihan | ya | Daftar diatur editor. Kategori kosong tidak ditampilkan |
| klaster | pilihan | ya | Dipaksa ke klaster penulis bila K |
| kampung | pilihan banyak | tidak | |
| programTerkait | relasi Program banyak | tidak | |
| penulis | teks | ya | Nama yang tampil. Tidak sama dengan akun |
| isi | rich text dengan gambar | ya | |
| tanggalTerbit | tanggal | otomatis | Diisi saat publish |

Akses: seperti Catatan progress.

### 4.4 Album dan foto galeri (draft)

Album: judul, slug, rentang tanggal, kampung, daftar foto (upload, urutan bisa diatur), sampul. Galeri ditampilkan per album dalam bento (DESIGN.md). Akses: buat dan ubah E, A; K boleh membuat draft album.

### 4.5 Media (koleksi unggahan)

| Field | Catatan |
|---|---|
| alt | **Wajib** (PRD 7). Unggah tanpa alt ditolak |
| keterangan | Opsional, tampil di Bento Terbuka |
| izinFoto | Centang "Foto warga atau anak sudah mendapat izin". Wajib dicentang bila foto memuat orang (aturan PRD 8) |

Ukuran yang dibuat saat unggah: asli dikecilkan ke maksimal 2400 px dan diubah ke WebP; `hp` lebar 828 (WebP); `desktop` lebar 1600 (WebP); `og` 1200 × 630 (JPEG, untuk preview share). Ukuran tidak pernah diperbesar: foto 900 px tidak punya versi `desktop`, dan komponen memakai ukuran terbesar yang ada. Batas unggah 8 MB per file.

### 4.6 Anggota dan DPL

Nama, prodi, klaster, peran (anggota, kormanit, sekretaris, dan seterusnya), foto (opsional, tanpa wajah bila anggota tidak setuju), urutan. Tidak ada email atau nomor HP. Akses: A, E.

### 4.7 Mitra

Nama, tingkat (sesuai proposal), logo (upload, wajib SVG atau PNG transparan), tautan, urutan, tampil (ya atau tidak). Akses: A, E.

### 4.8 Halaman Maratua (global)

Profil singkat, fakta (pakai `[data menyusul]` sampai pasti), dan **dua blok kampung dengan field identik**: nama, ringkasan 2 kalimat, foto, kalimat warga, posisi pin di peta. Bentuk data yang sama memastikan kedua kampung selalu tampil setara.

### 4.9 Pengaturan (global)

Status KKN (pil footer, PRD X4), tautan Instagram, TikTok, WA (kosong sampai diizinkan), email, berkas proposal (upload PDF), tanggal penerjunan dan penarikan (Bab 6).

### 4.10 Teks Landing (global)

Teks semua bab (PRD B2): judul dan isi per bab, kartu kampung Bab 2 (dua kampung, field identik), lima kartu masalah Bab 3 (kata, isi, program terkait), lima profil klaster Bab 4 (bidang, jumlah anggota, fokus kerja), dan teks penutup. Urutan bab, scene, dan posisi objek tetap di kode.

## 5. Peran dan alur

### 5.1 Peran

| Peran | Siapa (PRD 6) | Bisa |
|---|---|---|
| admin | Tim IT website | Semua, termasuk akun dan pengaturan |
| editor | Humas dan Publikasi, Media Kreatif | Menulis, mereview, publish, menjadwalkan semua konten |
| kontributor | 1–2 orang per klaster | Menulis draft jurnal, catatan progress, dan album; mengubah dan menerbitkan status program klasternya. **Tidak bisa publish atau menjadwalkan konten lain** |

Satu akun per orang. Akun dibuat admin (tidak ada pendaftaran terbuka). Mencabut akses: admin menghapus akun atau mengganti perannya; sesi lama habis sendiri (umur token 2 jam).

### 5.2 Alur review

Alur di PRD bagian 6 dijalankan dengan dua field di sidebar setiap konten draft:

- **Tahap review:** menulis, menunggu, perlu revisi, disetujui. Kontributor hanya bisa memilih "menulis" atau "menunggu".
- **Catatan revisi:** hanya bisa diisi editor dan admin.

Editor melihat antrean lewat filter tersimpan "Tahap review = menunggu" di daftar konten. Setelah publish, tahap menjadi "disetujui".

Penegakan di server, bukan hanya di tampilan:
- Hook `beforeChange` menolak `_status: published` dari kontributor dan memaksa field `klaster` ke klaster akunnya.
- Akses `update` kontributor dibatasi ke dokumen klasternya.
- Field `catatanRevisi` dikunci untuk kontributor.
- Koleksi job (`payload-jobs`) tidak bisa dibuat kontributor, jadi kontributor tidak bisa menjadwalkan.

Program adalah pengecualian: kontributor hanya bisa mengubah field `status` program klasternya (akses tingkat field) dan boleh menerbitkannya, jadi hook ini tidak dipasang di Program. Hook dan tombol Publish yang disembunyikan untuk kontributor (komponen admin pengganti, lihat 14, temuan uji) dipasang bersama koleksi Jurnal di V2.

### 5.3 Jadwal terbit

Payload menyimpan jadwal sebagai job `schedulePublish`. Job dijalankan oleh endpoint `/api/payload-jobs/run`, yang dipanggil Vercel Cron dengan header `CRON_SECRET`. `autoRun` tidak dipakai karena tidak berjalan di serverless.

Vercel Hobby hanya mengizinkan cron sekali sehari. Karena itu cron Vercel dijalankan pukul 06.00 WITA, dan **GitHub Actions memanggil endpoint yang sama setiap jam** (cron `0 * * * *`, gratis untuk repo public). Jadwal terbit akurat sampai sekitar satu jam. Editor diberi tahu di CONTENT-GUIDE bahwa jadwal dibulatkan ke jam berikutnya.

## 6. Rendering dan cache

- Halaman publik dirender statis saat build dan disimpan di cache Vercel.
- Hook `afterChange` di setiap koleksi memanggil `revalidatePath` dan `revalidateTag` untuk halaman yang terdampak saat konten terbit, berubah, atau ditarik. Contoh: jurnal baru memperbarui `/jurnal`, `/jurnal/[slug]`, Beranda (Bab 6), dan detail program terkait.
- Cadangan: semua halaman punya `revalidate = 3600`, supaya tetap segar walau hook gagal.
- Preview draft: editor membuka tombol "Lihat pratinjau" di admin, yang memakai Next.js Draft Mode dengan token rahasia. Halaman pratinjau tidak di-cache dan diberi `noindex`.
- Halaman detail dibuat dari `generateStaticParams`. Slug baru dirender saat pertama diminta.

## 7. Gambar

- Foto konten memakai `next/image` dengan `unoptimized` dan `srcSet` manual dari ukuran Payload (`hp`, `desktop`, asli). Ini menghindari kuota Image Optimization Vercel Hobby, karena ukuran sudah dibuat saat unggah.
- `sizes` mengikuti grid DESIGN.md (contoh kartu: `(max-width: 768px) 100vw, 33vw`).
- Lapisan landing tidak lewat CMS: WebP 960 dan 1920 dari `design/art/alat/ekspor_web.py` disimpan di `web/public/landing/` beserta `manifest.json`.
- Logo dan ilustrasi kecil memakai SVG yang dioptimasi.

## 8. SEO dan share

- `generateMetadata` per halaman: title, description (dari ringkasan atau subjudul), OG image (ukuran `og` dari foto, cadangan gambar OG tim).
- `sitemap.ts` dan `robots.ts` dari Next.js, memakai satu variabel `NEXT_PUBLIC_SITE_URL` supaya domain tidak pernah salah (PRD QA). Setiap halaman publik punya `alternates.canonical` dengan domain yang sama. Uji `web/tests/e2e/seo.spec.ts` mencocokkan canonical dengan sitemap dan memeriksa tag OG.
- URL mudah dibaca: `/program/sahabat-laut-maratua`, `/jurnal/malam-pertama-menjaga-sarang-penyu`. Slug terkunci setelah publish pertama, dan perubahan slug membuat redirect.
- Data terstruktur `Organization` di Beranda dan `Article` di detail jurnal.
- Admin, pratinjau, dan API diberi `noindex`.

## 9. Landing 3D

Berdasarkan `prototype/landing/kamera.html` dan [catatan-landing.md](catatan-landing.md).

**Struktur kode (`web/src/scenes/`, antarmuka di `web/src/components/landing/`):**
- `config.ts`: satu tempat untuk lapisan dan posisi objek per bab (desktop dan HP, dipakai poster dan 3D), timeline scroll `ALUR`, judul indikator bab, gerak idle, batas waktu pemuat, dan ambang FPS.
- `scenes/bab1.ts` sampai `bab7.ts`: setiap file mengekspor satu pembuat adegan (`buatLangit`, `buatLaut`, `buatTerumbu`, `buatKlaster`, `buatDangkal`, `buatPantai`, `buatDermaga`) yang menambahkan objeknya ke satu `Scene` dan mengembalikan fungsi gerak per frame. `scenes/penyu.ts` membuat satu penyu yang menemani ketujuh bab. `mesin.ts` menjalankan loop render dan membersihkan semuanya saat berhenti.
- `camera/path.ts`: `buatJalur(aspek).baca(s)` mengubah kemajuan scroll `s` (dalam tinggi layar) menjadi pose kamera, dengan kurva `CatmullRomCurve3` dan batas segmen dari `ALUR`. Transisi melewati benda penghubung (awan, permukaan air, karang, kolom air, garis pantai, strip laut dan pasir), tanpa fade. Pola per perpindahan dicatat di DEV-PLAN bagian 6.5.
- `loader/assets.ts`: membaca `manifest.json`, memuat bab aktif dan satu bab berikutnya, memilih 960 atau 1920 lewat lebar layar dan `devicePixelRatio`, dan menampilkan warna dasar bab selama gambar dimuat.
- `effects/`: pembiasan lensa saat menembus permukaan (`selam`), riak kursor dan sentuhan (`riak`), partikel halus (`partikel`), objek bawah laut (`objek`), kawanan ikan (`ikan`), bekas sirip di pasir (`jejak`), jalur penyu kembali ke laut (`pulang`), dan ombak di dermaga (`airDermaga`).
- Gerak idle (DESIGN.md 7.3, masih usulan): loop render memberi setiap bab dua masukan, kemajuan scroll dan waktu berjalan (detik), sehingga `update` menjadi `update(scroll, waktu)`. Posisi kamera dan bab aktif hanya dihitung dari scroll; waktu hanya dipakai untuk gerak idle.
  - `camera/napas.ts`: geser dan putar kecil di atas pose dari `path.ts`, plus parallax kursor di desktop. Kamera menyusul target scroll dengan peredaman berbasis waktu (bukan per frame), jadi terasa sama di 60 dan 144 fps.
  - Gerak benda (melayang, bergoyang, berdenyut) memakai fase acak per benda supaya tidak serentak. Sirip penyu dan ikan terpisah (catatan-landing bagian 9 dan 10) diputar di titik sendi masing-masing; titik putar sirip penyu Bab 1 dan 3 tercatat di catatan-landing bagian 10.
  - Render dijeda saat `document.visibilityState` bukan `visible`. Di HP, jumlah partikel dikurangi lewat `config.ts`.
- `components/landing/Panggung.tsx`: komponen client yang membungkus ketujuh bab dan memuat `scenes/mesin.ts` lewat `import()` saat peramban senggang, setelah teks dan poster tampil (PRD B3). Di mode 3D tinggi panggung `(1 + ALUR.akhir) × 100svh` dan kanvasnya menempel (`position: sticky`) di belakang bagian bab yang sama dengan versi poster.
- `components/landing/Tirai.tsx`: layar pemuat muat pertama. `SkripTirai` adalah skrip inline di awal halaman yang memasang `data-tampil` sebelum navbar tergambar, memakai kriteria yang sama dengan `useModeLanding` (`layak3d`). Selama `data-tampil` ada, `globals.css` mengunci scroll dan `data-lenis-prevent` menghentikan Lenis. Skrip yang sama menuntaskan garis 4 detik setelah layar tampil, membukanya setelah garis tergambar utuh, dan melepas `data-tampil` paling lambat 2 detik kemudian, jadi batas waktunya tidak bergantung pada bundel. Selama layar tampil, mesin 3D hanya menggambar ulang bila ada yang berubah, supaya timer pembuka layar tidak tertunda di perangkat lambat. Garisnya ada di `logoGaris.ts` dan harus diperbarui bila `public/logo.svg` berubah.
- Segmen scroll adalah angka tetap di `ALUR` (dalam tinggi layar), bukan ukuran DOM. Kemajuan `s = (scrollY - puncak panggung) / tinggi layar`. `components/landing/interaksi.ts` membaca `s` yang sama untuk memudarkan teks bab, memberi `inert` pada bab yang tidak tampil, menandai indikator bab, menggeser rak program Bab 5, dan memunculkan ajakan dan logo mitra Bab 7. Versi poster tetap aliran dokumen biasa.
- Pin Bab 2, kata Bab 3, dan cahaya klaster Bab 4 tetap tautan HTML. Mesin menggeser letaknya setiap frame ke titik adegan yang sesuai. Di mode 3D kartu yang ditautkan terbuka di atas adegan.
- Tekstur dimuat bertahap: lapisan permukaan Bab 1 dan 2 mengisi batang pemuat, lalu terumbu Bab 3, lalu paket Bab 4–5, Bab 6–7, dan dermaga saat scroll mencapai bab sebelumnya. Scroll yang melompat ditahan di batas paket yang sudah siap.

**Teks dan interaksi:**
- Semua teks bab dari global Teks Landing dirender sebagai HTML di server (PRD B5) dan ditumpuk di atas canvas.
- Angka di teks landing (jumlah program per kampung di Bab 2, jumlah anggota per klaster di Bab 4, jumlah program di Bab 5) dihitung dari koleksi Program dan Anggota saat render, tidak diketik di global Teks Landing, supaya tidak basi. Tanggal penerjunan dan penarikan Bab 6 diambil dari global Pengaturan.
- Kartu Bab 2 (kampung), Bab 3 (masalah), dan Bab 4 (klaster) adalah elemen HTML `<button>` dan dialog non-modal. Bisa difokus dengan Tab, ditutup dengan Escape, tombol Tutup, atau saat scroll lanjut. Target sentuh minimal 44 px.
- Indikator bab, tombol "Unduh proposal", dan "Lewati cerita" (PRD B8) adalah HTML biasa.

**Fallback tanpa 3D (PRD B4).** Versi poster dipakai bila salah satu benar:
- `prefers-reduced-motion: reduce`
- `navigator.connection.saveData` atau `effectiveType` 2g atau 3g
- `navigator.deviceMemory` kurang dari 4, atau `hardwareConcurrency` kurang dari 4
- WebGL gagal dibuat, atau FPS di bawah 30 selama 2 detik pertama

Versi poster: satu gambar per bab (gabungan lapisan), teks yang sama, dan isi kartu sebagai daftar statis.

**Anggaran:**

| Bagian | Target |
|---|---|
| Muatan awal (HTML, CSS, font, poster bab 1) | di bawah 1 MB di HP |
| JavaScript landing (Three.js dan kode bab) | di bawah 250 KB gzip, dimuat setelah interaksi pertama siap |
| Lapisan semua bab dan transisi | sekitar 1,35 MB (960 px) atau 3,7 MB (1920 px), dimuat bertahap |
| FPS | 60 di laptop, minimal 30 di HP kelas menengah, termasuk saat gerak idle dan partikel aktif |

## 10. Analytics

Vercel Web Analytics (`@vercel/analytics`) di layout situs, tanpa cookie, jadi tidak perlu banner persetujuan. Hanya page view: paket Hobby tidak menerima custom event (dicek 14 Desember 2026). Komponen hanya dipasang saat build di Vercel (`process.env.VERCEL`). Kuota Hobby 50.000 event per bulan; bila habis, data berhenti dicatat sampai periode berikutnya. Analytics dinyalakan pemilik proyek di dashboard Vercel.

## 11. Keamanan

- Secret hanya di Vercel dan `.env` lokal, tidak pernah di repo: `PAYLOAD_SECRET`, `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `CRON_SECRET`, `PREVIEW_SECRET`. Repo public, jadi `.env.example` hanya berisi nama variabel.
- Login admin: `maxLoginAttempts: 5`, `lockTime` 10 menit, kata sandi minimal 10 karakter.
- Endpoint job hanya menerima header `Authorization: Bearer CRON_SECRET`.
- Akses default koleksi adalah tertutup. Setiap koleksi baru wajib menulis akses eksplisit dan uji aksesnya.
- Tidak ada data pribadi pengunjung yang disimpan (tidak ada form, komentar, atau akun pengunjung).

## 12. Kualitas

- TypeScript `strict`, ESLint (config Next.js) dan Prettier, dijalankan di CI.
- Uji unit akses peran (`web/tests/access/`), mengulang skenario uji kelayakan di bagian 14.
- Playwright (`web/tests/e2e/`): Beranda versi poster dan 3D, daftar dan detail Program, tautan internal tanpa yang rusak dan tanpa overflow horizontal, login admin, dan form program untuk kontributor (hanya Status yang bisa diubah, tombol Publish ada), di viewport 375 dan 1440. Uji 3D bertanda `@3d` hanya dijalankan di lokal dengan `--headed`, karena WebGL perangkat lunak di headless dan CI terlalu lambat. Detail Jurnal menyusul di V2.
- Lighthouse CI (`web/lighthouserc.json`) untuk Beranda versi poster (`/?mode=poster`), `/program`, dan satu detail program, mobile, 3 run. Accessibility, SEO, dan best practices minimal 0,9 wajib lulus. Performa minimal 0,9 baru peringatan sampai 6.6c, rilis (DEV-PLAN bagian 6.6). Audit `is-crawlable` dilewati karena robots non-produksi sengaja memblokir.
- GitHub Actions: lint, format, typecheck, uji, seed contoh, build, Playwright, Lighthouse, lalu seed contoh dihapus. PR tidak bisa di-merge bila gagal.

## 13. Backup, ekspor, serah terima

**Backup.** Neon menyimpan riwayat untuk pemulihan jangka pendek. Tambahan: workflow `.github/workflows/backup.yml` menjalankan `pg_dump` 18 (server Neon memakai Postgres 18) setiap tanggal 2 pukul 02.00 WITA, atau manual. Hasilnya disimpan sebagai artefak dengan masa simpan 90 hari. Repo public, jadi dump dienkripsi dengan `age` memakai kunci publik pemegang backup (secret `DATABASE_URL_BACKUP`, variable `AGE_PUBLIC_KEY`) sebelum diunggah. Kunci privat dipegang pemilik proyek dan diserahkan saat serah terima. Langkah pemulihan ada di `docs/RILIS.md`. Foto di Blob dicadangkan ke Drive KKN di akhir KKN.

**Ekspor.** Konten bisa diekspor ke JSON lewat skrip `pnpm export:content` (memakai Local API). Ini memenuhi syarat keberlanjutan PRD 7.

**Akun.**

| Layanan | Pemilik | Serah terima |
|---|---|---|
| GitHub repo | Akun GitHub kormanit 2027 | Transfer repo ke pemilik tim berikutnya (Settings, Transfer). URL lama otomatis dialihkan |
| Vercel | Login dengan GitHub yang sama | Transfer proyek ke akun Vercel tim berikutnya |
| Neon, Blob | Dipasang lewat integrasi Vercel | Ikut proyek Vercel |
| Domain | Ditunda (PRD) | |
| Akun admin Payload | Satu per orang | Admin baru dibuat, akun lama dihapus |

Langkah lengkap ditulis di `docs/HANDOVER.md` pada Fase 7.

## 14. Batas gratis dan hasil uji kelayakan

### 14.1 Batas gratis (dicek 11 Desember 2026)

| Layanan | Batas | Perkiraan pemakaian tim |
|---|---|---|
| Vercel Hobby | Non-komersial; cron sekali sehari; log 1 jam; layanan dijeda 30 hari bila kuota habis | Situs kecil, jauh di bawah batas |
| Neon Free | 1 GB storage per proyek, 100 CU-jam per bulan, compute tidur saat tidak dipakai | Teks konten puluhan MB |
| Vercel Blob (Hobby) | 1 GB storage, 10 GB transfer per bulan, 10.000 operasi baca, 2.000 operasi unggah | Sekitar 400 foto × 4 ukuran × rata-rata 120 KB ≈ 200 MB |

Risiko: bila foto galeri bertambah banyak saat KKN, transfer Blob bisa mendekati 10 GB per bulan. Mitigasi: galeri memakai ukuran `hp` sebagai bawaan, dan pemakaian dipantau di dashboard tiap dua minggu selama KKN. Bila mendekati batas, foto lama dipindah ke Drive dan diganti tautan.

### 14.2 Hasil uji kelayakan Payload

Diuji 11 Desember 2026 dengan Payload 3.95 dan Next.js 16.5 secara lokal (database SQLite, tidak di-deploy). Skenario dijalankan lewat Local API sebagai pengguna masing-masing peran.

| Skenario | Hasil |
|---|---|
| Kontributor menyimpan draft; klaster dipaksa ke klasternya | Lulus |
| Kontributor publish lewat create dan update | Ditolak server (Forbidden) |
| Kontributor mengubah jurnal klaster lain | Ditolak |
| Kontributor mengisi catatan revisi | Nilainya diabaikan (field terkunci) |
| Editor melihat antrean "menunggu", mengembalikan dengan catatan, lalu publish | Lulus |
| Pengunjung hanya melihat konten terbit | Lulus |
| Jadwal terbit lewat job `schedulePublish` | Terbit saat runner dipanggil |
| Kontributor membuat job jadwal | Ditolak |
| Unggah foto tanpa alt | Ditolak (validasi) |
| Ukuran foto otomatis | WebP terbentuk (asli 58 KB, `hp` 48 KB), OG dalam JPEG. Ukuran yang lebih besar dari foto asli tidak dibuat (sesuai `withoutEnlargement`) |
| Admin di viewport 375 px | Daftar dan form bisa dipakai; tabel perlu geser ke samping |

Temuan yang dibawa ke development:
1. Tombol "Publish changes" masih **terlihat** untuk kontributor walau server menolaknya. Perlu komponen admin pengganti yang menyembunyikan tombol Publish dan Jadwalkan untuk kontributor. Dipasang bersama Jurnal di V2; di Program kontributor memang boleh menerbitkan status (keputusan 6.2).
2. Bahasa admin bawaan Inggris. Pasang terjemahan Indonesia (`@payloadcms/translations`, bahasa `id`) dan beri label field dalam bahasa Indonesia.
3. Daftar konten di HP terlalu lebar. Atur `defaultColumns` menjadi 2–3 kolom (judul, tahap review, status).

## 15. Pilihan yang ditolak

| Pilihan | Alasan |
|---|---|
| Sanity (paket gratis) | Hanya peran Admin dan Viewer; tidak ada Kontributor dan jadwal terbit. Paket berbayar per kursi |
| Cloudinary | Tidak ada adapter resmi Payload 3. Ukuran foto sudah dibuat Payload |
| Supabase | Proyek gratis dijeda setelah seminggu tidak aktif, dan menambah satu akun di luar Vercel |
| React Three Fiber | Keputusan PRD: Three.js langsung supaya lebih mudah dirawat dan lebih ringan |

## 16. Lacak PRD ke TECH-SPEC

| PRD | Dijawab di |
|---|---|
| B1 tujuh bab mengikuti scroll | 9 |
| B2 teks bab dari admin | 4.10 |
| B3 3D dimuat setelah teks dan poster | 9 |
| B4 fallback tanpa 3D | 9 |
| B5 teks bab di HTML | 9 |
| B6 tiga jurnal terbaru di Bab 6 | 4.3, 6 |
| B7 angka capaian | 4.10 (field teks, diisi editor) |
| B8 lewati cerita | 9 |
| Peran dan alur review (PRD 6) | 5 |
| Jadwal terbit (user story editor) | 5.3 |
| Progress dari HP (user story kontributor) | 4.2, 14.2 |
| X1 sosmed, X4 status KKN | 4.9 |
| X3 halaman 404 | 3 |
| Performa, mobile | 7, 9 |
| SEO dan share | 8 |
| Aksesibilitas | 4.5, 9, 12 |
| Keamanan | 5.1, 11 |
| Biaya | 1, 14.1 |
| Keberlanjutan | 13 |

## Keputusan

- Next.js 16 dan Payload 3 dalam satu aplikasi di Vercel Hobby, database Neon, foto Vercel Blob.
- Repo public di GitHub kormanit 2027; riwayat awal digabung menjadi satu commit bersih (11 Desember 2026).
- Kepemilikan folder dibagi frontend dan backend (bagian 3).
- Jadwal terbit dijalankan per jam lewat GitHub Actions, ditambah Vercel Cron harian.
- Foto tidak memakai Image Optimization Vercel; ukuran dibuat Payload saat unggah.

## Pertanyaan terbuka

1. Domain: masih ditunda (PRD).
2. Jumlah foto galeri yang realistis selama KKN, untuk memastikan batas transfer Blob.
3. ~~Siapa yang memegang kunci `age` untuk backup database.~~ Pemilik proyek (14 Desember 2026).
4. Kapan pindah ke Payload 4 (setelah rilis stabil).
