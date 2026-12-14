# Runbook Rilis dan Pemulihan

Panduan membuka website untuk publik, menutupnya kembali bila ada masalah, dan memulihkan database dari backup. Rencana dan keputusan rilis ada di [DEV-PLAN.md](DEV-PLAN.md) bagian 6.6. Konten diisi mengikuti [PANDUAN-KONTEN.md](PANDUAN-KONTEN.md).

Rilis V1 memakai **soft launch**. Situs dibuka tanpa diumumkan, diperiksa dan diukur, lalu baru diumumkan.

## 1. Syarat sebelum membuka

- [ ] Panel **Kesiapan rilis** di dasbor admin produksi menunjukkan semua butir wajib siap.
- [ ] CI di `main` hijau (GitHub, tab **Actions**, workflow **CI**).
- [ ] Workflow **Backup** sudah berhasil minimal sekali, dan satu backup sudah dicoba dipulihkan (bagian 5).
- [ ] Hasil uji di HP asli (minimal 2 Android dan 1 iPhone) sudah masuk, dan temuannya sudah diperbaiki.
- [ ] Web Analytics menyala di dashboard Vercel.
- [ ] Status KKN, tanggal penerjunan, dan tanggal penarikan di **Pengaturan** sudah benar.

## 2. Membuka situs

1. Di Vercel, buka proyek `manguyungmaratua-website`, lalu **Settings** dan **Environment Variables**.
2. Ubah `SITE_LIVE` menjadi `true` untuk environment **Production** saja.
3. Buka **Deployments**, pilih deployment Production teratas, menu **⋯**, lalu **Redeploy**. Nilai env baru hanya terbaca oleh deploy baru.
4. Tunggu sampai status deploy **Ready**.

## 3. Cek setelah membuka

Semua dicek di `https://manguyungmaratua-website.vercel.app`:

- [ ] `/`, `/maratua`, `/program`, `/tim`, `/mitra`, dan satu detail program terbuka (bukan halaman 404).
- [ ] `/sitemap.xml` memuat semua halaman dan semua program terbit.
- [ ] `/robots.txt` memuat `Allow: /`, `Disallow: /admin`, `Disallow: /api`, dan baris `Sitemap` dengan domain produksi.
- [ ] `/_vercel/insights/script.js` terbuka, dan kunjungan muncul di tab **Analytics** Vercel.
- [ ] PageSpeed Insights mobile untuk `/`, `/program`, dan satu detail program: diukur 3 kali per halaman, dan median dicatat di gate rilis.
- [ ] Tautan dibagikan di WhatsApp, Instagram DM, dan LinkedIn (cek lewat LinkedIn Post Inspector). Judul, deskripsi, dan gambar harus tampil.
- [ ] Editor membaca ulang setiap halaman di situs yang sudah terbuka untuk mencari salah tulis atau foto yang keliru.

Setelah semua tercentang dan gate rilis ditulis, situs boleh diumumkan dan tautannya dikirim ke sponsor.

## 4. Menutup situs darurat

Bila ada masalah besar (data salah, foto tanpa izin, halaman rusak):

1. Di Vercel **Environment Variables**, ubah `SITE_LIVE` menjadi `false` untuk Production.
2. **Redeploy** deployment Production teratas.

Halaman selain beranda kembali 404, dan beranda menampilkan "Website lengkap hadir Februari 2027". Admin tetap bisa dipakai untuk memperbaiki konten. Setelah beres, buka lagi mengikuti bagian 2.

Untuk satu konten yang salah, cukup ubah atau batalkan publikasinya di admin. Tidak perlu menutup situs.

## 5. Backup database

Workflow **Backup** (`.github/workflows/backup.yml`) berjalan otomatis tanggal 2 setiap bulan pukul 02.00 WITA. Workflow ini juga bisa dijalankan kapan saja dari tab **Actions**, workflow **Backup**, tombol **Run workflow**. Jalankan manual sebelum perubahan besar dan sebelum membuka situs.

Hasilnya berupa berkas `backup-<tanggal>.dump.age`, disimpan sebagai artefak run selama 90 hari. Isinya dienkripsi dengan kunci publik pemegang backup, karena repo ini public.

Yang dibutuhkan workflow:

| Nama | Jenis (GitHub, Settings, Secrets and variables, Actions) | Isi |
|---|---|---|
| `DATABASE_URL_BACKUP` | Secret | Connection string branch produksi Neon, **tanpa** connection pooling |
| `AGE_PUBLIC_KEY` | Variable | Kunci publik `age1...` milik pemegang backup |

GitHub menonaktifkan workflow terjadwal di repo public yang 60 hari tidak ada aktivitas. Bila workflow **Backup** tertulis nonaktif di tab Actions, klik **Enable workflow**.

### Memulihkan

Dibutuhkan kunci privat backup (dipegang pemilik proyek), `age`, dan `pg_restore` versi 18 (bagian dari PostgreSQL 18).

1. Unduh artefak dari run **Backup** yang diinginkan, lalu ekstrak berkas `.dump.age`.
2. Dekripsi:
   ```
   age -d -i <berkas kunci privat> -o backup.dump backup-<tanggal>.dump.age
   ```
3. Di Neon, buat tempat pemulihan:
   - buat branch baru dari produksi;
   - **hapus centang "Automatically delete branch after"**;
   - buat database kosong di branch itu;
   - salin connection string-nya tanpa pooling.
4. Pulihkan:
   ```
   pg_restore --no-owner --no-privileges -d "<connection string>" backup.dump
   ```
5. Cocokkan isinya, misalnya jumlah program dan anggota. Bila benar, ganti `DATABASE_URL` Production di Vercel ke database itu, lalu Redeploy.
6. Hapus `backup.dump` dari laptop setelah selesai.

Untuk kesalahan yang baru terjadi, coba dulu fitur restore riwayat di konsol Neon. Cara itu lebih cepat dan tidak butuh berkas backup.

## 6. Setelah diumumkan (opsional)

- Daftarkan `https://manguyungmaratua-website.vercel.app/sitemap.xml` di Google Search Console. Butuh akun Google pemilik proyek.
