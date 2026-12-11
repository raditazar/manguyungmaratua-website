# Pelajaran Awal dan Sumber Brand

Status: final (Fase 1)
Tanggal: 8 Desember 2026

## 1. Pelajaran untuk website tim KKN

Website tim KKN umumnya aktif selama masa KKN, lalu berhenti diperbarui setelah tim selesai bertugas. Dari pengamatan beberapa website tim KKN dan komunitas, ada tiga hal yang paling menentukan apakah website tetap berguna:

1. **Pemilik dan alur update konten.** Harus jelas siapa yang menulis, siapa yang mereview, dan seberapa sering konten diperbarui, termasuk setelah KKN selesai.
2. **QA sebelum launch.** Tautan sosmed, domain, sitemap, gambar preview share, dan formulir perlu dicek sebelum website diumumkan.
3. **Fokus ke dampak.** Pembaca umum ingin tahu apa yang dikerjakan dan hasilnya. Program, progres, dan cerita lapangan menjadi inti, bukan hanya profil tim.

Hal teknis yang perlu dijaga:
- Setiap artikel punya URL sendiri dan dirender di server, supaya bisa dibagikan dan dicari.
- Gambar dan video dikompres, karena banyak pembaca memakai sinyal seluler.
- Bahasa konsisten (Indonesia), dengan ajakan yang jelas.
- Peta dan detail program bisa dipakai dengan ketuk di HP, bukan hanya hover.

## 2. Sumber brand: Figma KKN

File: "alhamdulillah KKN Maratua Periode II 26-27", page "01. PPT". Dibaca read-only, tidak diedit.

### Palet klaster (section "Color Pallete")

Hex hasil sampling screenshot. Difinalkan di Fase 3.

| Klaster | Paling muda | Muda | Utama | Tua |
|---|---|---|---|---|
| Medika | `#FCE9FF` | `#FA90F2` | `#C51252` | `#580018` |
| Soshum | `#FFFBE8` | `#FFE44D` | `#FFA932` | `#F5580B` |
| Saintek | `#CDEEFF` | `#A3A9FF` | `#333DEC` | `#000084` |
| Agro | `#F9FFE1` | `#CEFF36` | `#00AB45` | `#014104` |

### Tipografi (section "Typoraphy")

- Display/judul: **Reikna**, **Mistical Spring** (wordmark "Maratua" bergaya ini).
- Teks: **Poppins**, **Montserrat**.

### Catatan

- File tidak punya Figma variables/styles terdaftar, jadi design token dibuat dari nol di DESIGN.md.
- Slide "Visual Guideline" di section Creative Portofolio adalah portofolio anggota, bukan brand tim. Diabaikan.

## Keputusan

- Stack: Next.js di Vercel, ditambah headless CMS untuk admin (final di TECH-SPEC).
- Brand mengikuti Figma KKN 2027.
- MVP: Profil Maratua, Program + progress, Jurnal/galeri, dan **Profil tim ringkas** (siapa kami, klaster, foto + nama + prodi anggota).
- Warna: dasar netral (navy/putih/pasir), warna klaster hanya sebagai aksen penanda program per klaster.
- Ukuran berhasil:
  - Update rutin: minimal 1 jurnal per minggu selama KKN, progress program diupdate tiap 2 minggu.
  - Kualitas teknis: skor Lighthouse ≥ 90, tidak ada link rusak, preview share benar.

## Pertanyaan terbuka

1. Domain: ditunda (lihat PRD).
2. Logo tim resmi: file ada di mana? (Fase 3)
3. Lisensi font Reikna dan Mistical Spring untuk web. (Fase 3)
