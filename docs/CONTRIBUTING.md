# CONTRIBUTING: Cara Kerja di Repo manguyung-web

Panduan untuk siapa pun yang menulis kode website Manguyung Maratua 2027, termasuk tim berikutnya. Rancangan teknis ada di [TECH-SPEC.md](TECH-SPEC.md), aturan visual di [DESIGN.md](DESIGN.md).

## 1. Menjalankan di komputer sendiri

Kebutuhan: Node 24 LTS, pnpm 10, Git. Jangan memakai `npm` atau `yarn`.

```
git clone https://github.com/raditazar/manguyungmaratua-website.git
cd manguyungmaratua-website/web
cp .env.example .env        # isi nilainya, minta ke admin website
pnpm install
pnpm dev                    # http://localhost:3000, admin di /admin
```

Database lokal: isi `DATABASE_URI` dengan Postgres lokal, atau dengan branch database Neon khusus development. Jangan pernah mengarahkan `.env` lokal ke database produksi.

Perintah lain (dijalankan di `web/`): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`.

## 2. Branch dan pull request

- `main` selalu siap deploy. Tidak ada commit langsung ke `main`.
- Buat branch dari `main`: `feat/nama-fitur`, `fix/nama-masalah`, atau `chore/nama-tugas`.
- Satu PR untuk satu perubahan yang bisa direview dalam 15 menit. Pecah PR yang terlalu besar.
- PR wajib direview dan disetujui 1 orang lain, dan semua cek CI harus lulus (lint, typecheck, uji, build, Lighthouse).
- Gabungkan dengan **squash merge**. Judul squash mengikuti format commit di bawah.
- Hapus branch setelah digabung.

## 3. Pesan commit

Format: `tipe: ringkasan singkat dalam bahasa Inggris, huruf kecil`.

| Tipe | Untuk |
|---|---|
| `feat` | Fitur atau halaman baru |
| `fix` | Perbaikan bug |
| `docs` | Dokumen |
| `design` | File desain, aset, copy |
| `chore` | Konfigurasi, dependensi, alat |
| `test` | Uji |
| `refactor` | Merapikan kode tanpa mengubah perilaku |

Pesan commit hanya berisi perubahan. Tidak ada baris tambahan seperti `Co-Authored-By` atau kredit alat.

## 4. Kepemilikan folder

Lihat tabel di TECH-SPEC bagian 3. Singkatnya: halaman, komponen, scene, hook, gaya, dan `public/` milik frontend; route `api/`, `lib/cms/`, `server/`, `types/contract.ts`, dan `tests/` milik backend. Butuh perubahan di folder pihak lain? Tulis kebutuhannya di PR atau issue, jangan ubah langsung.

## 5. Gaya kode

- TypeScript `strict`. Hindari `any`; pakai tipe dari `web/src/types/contract.ts` dan `payload-types.ts`.
- Format otomatis dengan Prettier dan ESLint (jalan saat commit lewat `lint-staged`).
- Nama file komponen `PascalCase.tsx`, fungsi dan variabel `camelCase`, konstanta `UPPER_SNAKE_CASE`.
- Komentar hanya untuk alasan yang tidak terlihat dari kode (contoh: kenapa kamera harus naik di atas pulau sebelum menunduk). Jangan menulis komentar yang mengulang kode.
- Teks yang tampil ke pembaca berbahasa Indonesia dan diambil dari CMS bila memungkinkan. Teks tetap di kode ditulis di satu file per halaman, bukan tersebar di komponen.

## 6. Aturan UI

- **Hanya token.** Warna, ukuran huruf, jarak, radius, dan durasi diambil dari `web/src/styles/tokens.css`. Butuh nilai baru? Tambahkan token di `design/tokens.css` dan catat di DESIGN.md lebih dulu.
- **Tanpa ikon pustaka dan emoji.** Fungsi ditulis sebagai teks ("Menu", "Tutup", "Sebelumnya"). Bentuk gambar sendiri hanya yang tercantum di DESIGN.md bagian 8.
- Tanpa eyebrow huruf kapital. Satu aksen oranye per layar.
- Target sentuh minimal 44 px, fokus keyboard terlihat, kontras teks WCAG AA.
- Semua gerak punya versi `prefers-reduced-motion`.
- Teluk Harapan dan Payung-Payung selalu tampil setara: format, ukuran, dan urutan bergantian.
- Desain acuan ada di `design/manguyung.pen` (dibuka dengan pen.dev). Bila kode dan desain berbeda, tanyakan dulu, jangan menebak.

## 7. Mengubah model konten (Payload)

1. Ubah atau tambah koleksi di `web/src/lib/cms/collections/`, tulis akses eksplisit (`read`, `create`, `update`, `delete`). Akses default adalah tertutup.
2. Tambah uji akses di `web/tests/access/` untuk setiap peran (admin, editor, kontributor, publik).
3. Buat migrasi: `pnpm payload migrate:create nama-perubahan`. Produksi memakai `push: false`, jadi skema hanya berubah lewat migrasi.
4. Generate tipe: `pnpm payload generate:types`, lalu perbarui `web/src/types/contract.ts` bila bentuk data untuk halaman berubah.
5. Catat perubahan field di TECH-SPEC bagian 4 dalam PR yang sama.

Migrasi dijalankan otomatis saat build di Vercel (`payload migrate`). Jangan mengubah migrasi yang sudah digabung ke `main`; buat migrasi baru.

## 8. Rahasia dan data

- Repo ini public. Jangan commit `.env`, token, kata sandi, ekspor database, atau foto yang belum ada izinnya.
- Nilai rahasia disimpan di Vercel (Settings, Environment Variables) dan dibagikan langsung oleh admin, bukan lewat chat grup.
- Data pribadi anggota (email, nomor HP) tidak ditulis di kode, dokumen, atau seed data.
- Bila rahasia sempat ter-commit: ganti nilainya di layanan terkait saat itu juga, lalu kabari admin. Menghapus commit saja tidak cukup.

## 9. Checklist PR

- [ ] Branch dari `main` dengan nama `feat/`, `fix/`, atau `chore/`.
- [ ] Hanya menyentuh folder milik peran sendiri, atau sudah disepakati.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, dan `pnpm build` lulus di lokal.
- [ ] Dicek di lebar 375 dan 1440, dengan keyboard, dan dengan reduced motion.
- [ ] Tidak ada nilai warna atau jarak yang ditulis langsung, tidak ada ikon pustaka atau emoji.
- [ ] Perubahan model konten punya migrasi, uji akses, dan catatan di TECH-SPEC.
- [ ] Tidak ada rahasia, data pribadi, atau teks placeholder yang ikut terbit.
- [ ] Deskripsi PR menjelaskan apa yang berubah dan cara mengeceknya, dengan screenshot untuk perubahan tampilan.
