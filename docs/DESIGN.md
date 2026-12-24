# DESIGN.md: Design System Website Manguyung Maratua 2027

Status: draft untuk review (Fase 3)
Tanggal: 8 Desember 2026
Rujukan: [PRD.md](PRD.md), [00-PELAJARAN.md](00-PELAJARAN.md)
Token: [`design/tokens.css`](../design/tokens.css). Preview visual: [`design/tokens-preview.html`](../design/tokens-preview.html), dibuka di browser.

Aturan utama: **semua warna, ukuran, jarak, dan durasi diambil dari token.** Komponen tidak boleh menulis nilai langsung (contoh `#308B8C` atau `margin: 13px`). Jika butuh nilai baru, tambahkan token dulu dan catat di dokumen ini.

## 1. Dua mode visual

Website punya dua suasana yang berbagi token yang sama:

| Mode | Dipakai di | Suasana |
|---|---|---|
| **Landing** | Beranda (storytelling 3D) | Mengikuti referensi Lettra: dunia terang dan cerah, langit biru, laut toska, cahaya matahari. Tipografi besar putih di atas scene, teks sedikit, UI kecil dan tenang. |
| **Halaman** | Maratua, Program, Jurnal, Galeri, Tim, Mitra & Sponsor | Mengikuti guidebook oprec 2027: latar pasir terang, teal dan navy, label pil oranye, panel kaca buram. Rapi, mudah dibaca, mudah diisi admin. |

Jembatan antara keduanya: logo, font, navigasi, dan footer selalu sama.

## 2. Warna

Sumber:
- Brand: logo resmi [`design/assets/logo.svg`](../design/assets/logo.svg) (hex persis dari file vektor). Navy `#2E2E66` dari PDF guidebook oprec.
- Klaster: Figma, section "Color Pallete" (disampling dari screenshot, selisih ±1 per kanal mungkin ada).

### Brand

| Token | Hex | Pakai untuk |
|---|---|---|
| `--brand-teal-700` | `#308B8C` | Warna brand utama: bidang besar, ikon, ilustrasi |
| `--brand-teal-800` | `#1F6E70` | Turunan untuk teks, link, tombol sekunder (teal-700 kurang kontras untuk teks kecil) |
| `--brand-teal-600` / `500` | `#339497` / `#39A2A5` | Gradasi, hover, latar dekoratif |
| `--brand-navy-900` | `#2E2E66` | Teks judul dan isi |
| `--brand-orange-400` | `#FEB135` | Pil, sorotan, **tombol utama** (teks navy) |
| `--brand-blue-800` | `#0C439C` | Ring fokus, tautan khusus |
| `--brand-green-700` | `#1C7847` | Status "Selesai" |
| `--brand-red-500` | `#F23F2B` | Aksen dekoratif saja |
| `--brand-red-700` | `#C62F1D` | Pesan error |

### Netral

| Token | Hex | Pakai untuk |
|---|---|---|
| `--sand-50` | `#FBF7EF` | Latar halaman |
| `--sand-100` | `#F3EBDD` | Latar bagian dan kartu sekunder |
| `--sand-300` | `#E2D5BE` | Garis dan pembatas |
| `--ink-600` | `#55577A` | Teks sekunder (tanggal, keterangan) |
| `--white` | `#FFFFFF` | Kartu, panel |

### Klaster

Warna klaster **hanya** untuk penanda program (tag, garis kartu, filter). Tidak dipakai untuk tombol atau latar halaman.

| Klaster | Latar tag (50) | Aksen (300/500) | Utama | Teks tag (900) |
|---|---|---|---|---|
| Medika | `#FCE9FF` | `#FA90F2` | `#C51252` | `#580018` |
| Soshum | `#FFFBE8` | `#FFE44D` / `#FFA932` | `#F5580B` | `#9A3412` (turunan, karena `#F5580B` kurang kontras) |
| Saintek | `#CDEEFF` | `#A3A9FF` | `#333DEC` | `#000084` |
| Agro | `#F9FFE1` | `#CEFF36` | `#00AB45` | `#014104` |
| Multidisipliner | `#F3EBDD` | – | `#2E2E66` | `#2E2E66` |

### Landing (scene)

| Token | Hex | Peran |
|---|---|---|
| `--scene-sky-top` / `bottom` | `#3A8EDB` / `#BFE6FF` | Gradasi langit |
| `--scene-sea-shallow` | `#5FD3C9` | Laut dangkal toska |
| `--scene-sea-deep` | `#0B3B5C` | Laut dalam, bab bawah air |
| `--scene-sun` | `#FFD27A` | Cahaya matahari, sorotan |
| `--scene-sand` | `#F4E3C1` | Pasir, transisi ke footer |
| `--scene-text` | `#FFFFFF` | Teks di atas scene, dengan bayangan lembut |

### Kontras (WCAG AA, sudah dihitung)

| Kombinasi | Rasio | Status |
|---|---|---|
| Navy `#2E2E66` di atas putih / sand-50 | 12.4 / 11.6 | Lolos |
| Ink-600 `#55577A` di atas sand-50 | 6.5 | Lolos |
| Putih di atas teal-800 `#1F6E70` | 6.0 | Lolos |
| Putih di atas teal-700 `#308B8C` | 4.1 | **Hanya untuk teks ≥ 24px** atau tebal ≥ 19px |
| Navy di atas oranye `#FEB135` | 6.7 | Lolos |
| Teks tag klaster di atas latar tag | 7.0 – 13.0 | Lolos |
| Merah `#F23F2B` di atas putih | 3.8 | **Gagal**, jangan untuk teks |
| Putih di atas laut dalam `#0B3B5C` | 11.7 | Lolos |

Teks putih di atas scene 3D tidak bisa dijamin kontrasnya karena latarnya bergerak. Wajib diberi bayangan (`--scene-text-shadow`) atau panel kaca di belakangnya.

### Mode gelap

Tidak ada mode gelap. Bab bawah air di landing sudah memberi suasana gelap secara alami.

### Logo

File: [`design/assets/logo.svg`](../design/assets/logo.svg) (1401×1400, lingkaran putih dengan matahari, ombak, penyu, dan laut).

- Ukuran minimum: 32px di navbar HP, 40px di desktop.
- Ruang kosong di sekeliling logo minimal 1/4 diameternya.
- Di atas scene atau foto, logo tetap memakai lingkaran putihnya (jangan dihapus).
- Jangan mengubah warna, memutar, atau meregangkan logo.
- Untuk web, ekspor versi teroptimasi (SVGO) dan favicon 32/180/512px. File asli sekitar 25 KB, aman dipakai langsung.

## 3. Tipografi

| Peran | Font | Catatan |
|---|---|---|
| Judul dan wordmark | **Reikna** | Serif tebal ala wordmark "Maratua" di Figma. Hanya untuk judul ≥ 24px, kata kunci di landing, dan nama program besar |
| Teks | **Poppins** | Gratis (Google Fonts, lisensi OFL). Bobot 400, 500, 600 saja |

Mistical Spring dan Montserrat tidak dipakai di web supaya cukup 2 font (lebih ringan, lebih konsisten).

**Sementara: Fraunces.** Sejak Fase 6.0 (11 Desember 2026) judul memakai Fraunces (OFL) lewat token `--font-display`, sampai font judul final dipilih. Mengganti font cukup di `web/src/app/(site)/fonts.ts`.

**Lisensi Reikna belum dicek.** Banyak font display hanya gratis untuk pemakaian pribadi. Sebelum development, file font dan lisensinya harus didapat dan dicatat di `docs/LICENSES.md`. Jika tidak boleh dipakai di web, ganti dengan serif display gratis yang mirip (dipilih bersama user).

### Skala

Ukuran fluid: kecil di HP 360px, membesar sampai layar 1280px.

| Token | Ukuran | Font | Pakai untuk |
|---|---|---|---|
| `--text-hero` | 56–144px | Reikna | Kata besar di landing ("Maratua") |
| `--text-4xl` | 40–72px | Reikna | Judul bab landing, judul halaman |
| `--text-3xl` | 26–44px | Poppins 500 + kata kunci 700 | Judul seksi utama (lihat aturan judul seksi) |
| `--text-3xl-sm` | 24–32px | Poppins 500 + kata kunci 700 | Judul seksi di dalam kolom (Detail Program, Tim) |
| `--text-2xl` | 24–32px | Reikna | Judul kartu besar, nama program di detail |
| `--text-xl` | 20–24px | Poppins 600 | Subjudul |
| `--text-lg` | 18–20px | Poppins 400 | Teks pembuka, teks landing |
| `--text-base` | 16px | Poppins 400 | Teks isi (minimum di HP) |
| `--text-sm` | 14px | Poppins 400/500 | Keterangan, tanggal, tag |
| `--text-xs` | 12px | Poppins 500 | Label kecil, hanya huruf kapital dengan jarak |

**Judul seksi (h2):** satu kalimat dalam Poppins 500, dengan 1 sampai 2 kata kunci dalam 700 (contoh "Setiap sudut punya **cerita**"). Kata kunci menandai inti makna, bukan kata acak. Di kode cukup `<h2>… <strong>…</strong></h2>`. Judul halaman (h1), nama program, dan judul jurnal tetap serif. Daftar judul dan kata kuncinya: `design/copy/judul-seksi.md`.

Tinggi baris: judul 1.1, subjudul 1.3, isi 1.6. Lebar teks isi maksimal 720px (sekitar 65–75 karakter).

## 4. Spacing, layout, dan breakpoint

- Spacing berbasis 4px: `--space-1` (4px) sampai `--space-32` (128px).
- Kontainer 1200px; kontainer sempit 720px untuk teks jurnal dan detail program.
- Gutter fluid 16–32px.
- Grid: 4 kolom di HP, 8 kolom di tablet, 12 kolom di desktop.

| Breakpoint | Lebar | Catatan |
|---|---|---|
| Dasar | 360px | Desain dimulai dari sini (mobile-first) |
| `sm` | 640px | HP besar |
| `md` | 768px | Tablet |
| `lg` | 1024px | Laptop |
| `xl` | 1280px | Desktop |

## 5. Bentuk dan efek

| Token | Nilai | Pakai untuk |
|---|---|---|
| `--radius-sm` | 8px | Input, gambar kecil |
| `--radius-md` | 16px | Kartu |
| `--radius-lg` | 24px | Panel besar, gambar sampul |
| `--radius-pill` | 999px | Chip filter, tag klaster, badge status. Tombol juga memakainya sejak 24 Desember 2026 (permintaan user). Padding pil 7px × 18px, tinggi minimal 32px, teks minimal 12px |
| `--shadow-sm` / `md` / `lg` | Bayangan navy lembut | Kartu diam / hover / panel melayang |
| Panel kaca | putih 72% + blur 14px + garis putih tipis | Hanya di landing, maksimal 1 sampai 2 elemen sekaligus |

## 6. Komponen

Daftar komponen untuk Fase 4 (Pencil) dan Fase 6 (development). Setiap komponen wajib memakai token.

| Komponen | Isi dan aturan |
|---|---|
| **Navbar** | Minimal dan transparan di semua halaman: logo + wordmark kiri, menu teks tengah (aktif = teal-800 tebal), tautan "Unduh proposal" kanan. Tanpa latar, tanpa garis bawah. Di landing 3D tetap transparan di atas scene: teks navy di bab terang (1, 5, 6), putih dengan gradasi navy tipis di bab gelap (2, 3, 4, 7), dan panel kaca navy saat footer masuk. Di halaman lain dan versi poster, saat scroll berubah jadi panel kaca tipis. Di HP: hamburger membuka menu layar penuh |
| **Tombol** | Utama: oranye, teks navy, pil. Sekunder: teal-800, teks putih. Teks/ghost: link teal-800 bergaris bawah. Tinggi 68px dengan teks 20px, di bawah 768px 56px dengan teks 17px. Tombol proposal di navbar 44px dengan teks 14px |
| **Tag klaster** | Pil kecil, latar klaster-50, teks klaster-900. Tanpa titik/denyut |
| **Badge status** | Rencana (abu sand), Persiapan (oranye muda), Berjalan (teal), Selesai (hijau). Selalu ada teks, bukan warna saja |
| **Kartu program** | Gaya "notched card": tanpa kotak/bayangan; foto berwarna sudut 24px dengan takik di kanan bawah berisi tombol panah bulat (latar klaster-50, panah warna klaster). Badge status di kiri atas foto. Di bawah foto: nama program (Reikna), subjudul, tag klaster + lokasi. Hover: lingkaran terisi warna klaster, panah putih bergeser 2px ke kanan atas, foto zoom 1,04, 200 ms; mati saat prefers-reduced-motion. Takik memakai warna latar halaman (sand-50) |
| **Riwayat progress** | Garis waktu vertikal: tanggal, catatan singkat, foto opsional. Terbaru di atas |
| **Kartu jurnal (morph)** | Dipakai di daftar jurnal, jurnal terbaru di Maratua, dan cerita lainnya. Diam: foto gelap penuh sudut 24px, judul (serif, putih) dan tanggal di atas, baris info di bawah (kategori, waktu baca, jumlah foto) dengan gradasi navy. Hover/fokus: latar sand-50 bergaris sand-300, foto masuk ke bingkai sudut 16px, judul pindah ke bawah foto dan membesar, meta + ringkasan dua baris + tautan "Baca cerita" muncul. Semua lapisan berpindah antar dua tata letak dengan satu pegas sekitar 400 ms, tanpa crossfade dan tanpa carousel. Di HP (tanpa hover) yang tampil state terang. `prefers-reduced-motion`: langsung berganti tanpa animasi |
| **Kartu jurnal notched (lama)** | Dipertahankan hanya di storyboard landing Bab 6 sampai Hari 5. Gaya notched sama dengan kartu program: foto sudut 24px, takik kanan bawah dengan tombol panah (sand-100, panah teal-800), pil kategori putih di kiri atas foto; di bawah: tanggal + waktu baca, judul (Reikna), ringkasan satu kalimat |
| **Galeri bento** | Setiap kumpulan foto (album di Galeri, "Setiap sudut punya cerita" di Maratua) memakai bento grid: desktop 4 kolom dengan bentang 2×2, 1×2, 2×1, 1×1 (lebar 1200, gap 12, tinggi baris 220); HP 2 kolom (gap 10). Tile sudut 20px. Hover/fokus: foto membesar 1,03 dalam 300 ms dan keterangan (judul + tanggal) naik dari bawah di atas gradasi navy. Klik/ketuk membuka **Bento Terbuka**: latar navy, foto besar, penghitung "3 / 24", tombol Tutup 44px, Sebelumnya/Berikutnya di desktop, geser di HP, keterangan + tanggal, dan strip thumbnail (aktif berbingkai oranye 2px). Fitur geser-susun dari referensi tidak dipakai. Galeri dikelompokkan per album minggu: judul album, rentang tanggal dan jumlah foto, lalu bento |
| **Hero detail** | Detail Program dan Detail Jurnal: foto setinggi 85% layar di desktop (765px pada 900) dan 75% di HP (633px pada 844), sehingga awal konten tetap terlihat. Navbar transparan berteks putih di atas foto (menu aktif oranye). Gradasi navy di atas (60%) untuk navbar dan di bawah (90%) untuk teks. Isi bawah: breadcrumb huruf biasa, tag klaster + badge status (program) atau penulis + tanggal (jurnal), judul serif putih 64/36px, subjudul. Panel info, progres, dan tombol proposal langsung di bawah hero. Varian cadangan bila belum ada foto: warna klaster-900 + lapisan ilustrasi landing 85% |
| **Kartu anggota** | Kartu putih sudut besar, avatar bulat (placeholder: inisial di atas latar klaster-50), nama, prodi · fakultas. Dikelompokkan per klaster, tanpa batang warna di kiri judul |
| **Strip mitra** | Logo abu-abu, berwarna saat hover. Dikelompokkan per jenis |
| **Peta** | Peta ilustrasi atol (bukan skala, diberi label), pin Teluk Harapan dan Payung-Payung berukuran dan bergaya sama; pin yang sedang dipilih berwarna oranye. Ketuk pin membuka kartu info: melayang di desktop, di bawah peta di HP |
| **Footer** | Sama di semua halaman, mengikuti landing (diputuskan 24 Desember 2026): latar navy-950, status KKN sebagai teks tebal, kalimat tentang tim, menu Jelajahi, dan Ikuti kami (Instagram, TikTok, email, WhatsApp bila diisi). Tanpa logo dan tanpa pil status. Di landing latarnya menyambung air gelap di bawah dermaga Bab 7 |
| **Pengukur kedalaman** | Penunjuk bab landing 3D (pen.dev page "Animasi gacor"): garis tipis di tepi kiri, penyu kecil turun mengikuti gulir, semua nama bab selalu tampil dengan bab aktif lebih tebal dan besar, dan setiap nama bisa diklik. Tanpa nomor. Di HP hanya garis dan penyu di tepi kanan. Navy di bab terang (1, 5, 6), putih di bab gelap |
| **Panel kaca** | Untuk teks di atas foto atau scene |
| **Tombol lewati cerita** | Pil kecil di landing, mengarah ke Program atau Mitra & Sponsor |

## 7. Landing: arah seni scene 3D

Mengikuti referensi Lettra: dunia terang, kamera bergerak perlahan mengikuti scroll, tipografi berada di depan, di belakang, atau di antara objek 3D.

### 7.1 Analisis rekaman Lettra

Sumber: rekaman penuh 48 detik di [landing.love](https://www.landing.love/sites/lettra/) (situs asli: lettra.dev), ditonton per 4–5 detik.

| Waktu | Yang terjadi | Pelajaran untuk Maratua |
|---|---|---|
| 0–2 dtk | Layar pemuat polos krem, ikon kecil, teks pendek bertema ("Tending the soil") | Layar pemuat adalah bagian cerita, bukan spinner. Contoh: "Menyiapkan perahu…" |
| 2–8 dtk | Hero: dunia ilustrasi bergaya lukisan (pohon merah di bukit, daun berjatuhan, langit biru). Judul serif putih besar, satu kalimat kecil, satu pil perintah. Navigasi pil kecil di tengah atas | Hero = satu gambar dunia yang kuat + judul besar + sedikit teks. UI sangat kecil |
| 8–18 dtk | Kamera mengikuti **satu daun** yang jatuh menembus langit. Daun berputar mengikuti scroll ("From every angle") | Ada **satu tokoh penuntun** yang dibawa scroll dari bab ke bab |
| ~13 dtk | Panel dokumentasi meluncur dari kanan, scene bergeser ke kiri | Detail (program, jurnal) bisa muncul sebagai panel samping tanpa meninggalkan dunia |
| 18–30 dtk | Daun jatuh ke **kolam** (tampak atas): ikan koi, bunga, riak air. Teks "Make it respond." menempel di permukaan air dan bereaksi pada kursor | Tipografi menjadi bagian dunia (di atas air), dan ada interaksi kecil yang menyenangkan |
| 30–40 dtk | Kamera bergeser dari kolam ke tanah penuh daun; selembar kertas berisi teks tergeletak di tanah | Perjalanan kamera **satu arah yang menerus** (langit → air → tanah), tidak melompat |
| 40–48 dtk | Footer gelap: ruangan dengan TV tabung, wordmark "Lettra" raksasa, kolom tautan | Footer juga sebuah "tempat" penutup cerita, dengan wordmark besar |

Pola tambahan: indikator bab vertikal di tepi kiri, pil perintah tetap di bawah (CTA yang selalu ada), dan warna dominan berganti per bab (biru langit → hijau kolam → oranye tanah → gelap).

Kesimpulan teknis: dunia Lettra sebagian besar adalah **bidang bergambar lukisan (2.5D) dan shader** (air, partikel daun), bukan model 3D yang rumit. Gaya ini justru lebih ringan dan lebih indah daripada model 3D penuh, tapi butuh **ilustrasi/tekstur lukisan** yang bagus.

### 7.2 Arah seni Maratua (diputuskan)

**Gaya: ilustrasi lukisan 2.5D.** Dunia dibangun dari lapisan gambar bergaya lukisan (langit, awan, laut, pulau, terumbu, pantai) yang disusun berlapis di Three.js, ditambah shader untuk air (riak, kaustik cahaya), partikel (gelembung, buih, kilau matahari), dan cahaya. Warna cerah dan hangat, sapuan kuas lembut, tidak fotorealistis.

**Tokoh penuntun: penyu.** Penyu "dibawa" scroll dari bab ke bab. Kamera bergerak menerus ke satu arah: **langit → permukaan laut → bawah laut/terumbu → naik ke pantai → dermaga senja**.

| Bab | Tempat | Penyu | Kamera | Tipografi | Warna dominan |
|---|---|---|---|---|---|
| Pemuat | Layar krem polos, logo tim (bukan ikon) | – | – | "Menyiapkan perahu..." | Krem |
| 1. Hook | Langit cerah di atas laut, matahari (tanpa burung, diputuskan 12 Des 2026) | Muncul di kejauhan, di permukaan air | Diam, lalu turun perlahan | "Maratua" ukuran hero + satu kalimat pemancing | Biru langit |
| 2. Kenalan Maratua | Atol dari udara: laut toska, pulau, dua kampung | Berenang di laguna | Melayang di atas pulau | Nama Teluk Harapan dan Payung-Payung di samping pin (setara) | Toska |
| 3. Tantangan dan potensi | Menembus permukaan, bawah laut: terumbu, ikan, sampah kecil yang melayang | Menyelam, melewati tiap objek | Turun ke bawah air | Satu kata per objek, menempel di air (beriak) | Biru dalam |
| 4. Siapa kami | Terumbu dengan empat cahaya warna klaster | Berenang di antara cahaya | Bergerak horizontal | "[jumlah anggota] mahasiswa UGM, satu tim" (angka diisi setelah data tim pasti) | Biru + warna klaster |
| 5. Yang kami kerjakan | Dasar laut berpasir naik ke perairan dangkal | Berenang ke arah pantai | Naik perlahan | Kartu program (HTML, bisa dibuka sebagai panel samping) | Toska terang |
| 6. Perjalanan | Pantai: jejak penyu di pasir menjadi garis waktu | Merayap di pasir | Bergeser menyusuri pantai | Persiapan → 18 Juni → Agustus, tertulis di pasir. Jejak sirip berhenti di "Sekarang di sini", tahap berikutnya hanya goresan tipis | Pasir |
| 7. Bersama kami (footer) | Dermaga kayu saat senja | Kembali ke laut | Diam, cahaya hangat | Wordmark "Manguyung Maratua" besar dan satu tombol ajakan. Lampu dermaga menyala dari dekat ke jauh; air gelap menyambung ke footer yang memuat logo mitra dan sosmed | Jingga senja |

Pola UI dari Lettra yang dipakai: indikator bab vertikal di tepi kiri, satu tombol CTA tetap di bawah, panel samping untuk detail tanpa meninggalkan dunia.

Storyboard final (Hari 3, page "08 Landing Storyboard" di `design/manguyung.pen`) menetapkan:
- Navbar sama dengan halaman lain (minimal, transparan); teks putih di bab berlatar gelap (2, 3, 4). Tombol proposal di navbar disembunyikan di landing supaya hanya ada satu aksen oranye.
- Indikator bab: panel kaca kecil di kiri (desktop), strip progres di bawah navbar (HP).
- Tombol tetap "Unduh proposal" di tengah bawah (desktop) atau kiri bawah (HP), dan "Lewati cerita" di kanan bawah (ke Program). Keduanya hilang di bab 7 karena ajakan sudah ada di konten.
- Bab 3 memakai lima objek yang terhubung ke program nyata (Airlindung, Pilah Bahari, Jaga Pesisir, Cekatan, Ragam Rasa Bahari).
- Teks bab di `design/copy/landing.md`; daftar lapisan dan resep gaya di `design/art/STYLE-PROMPT.md`.
- Interaksi di dalam scene (revisi 10 Des 2026):
  - Bab 2: satu panel di kanan (bawah di HP). Awalnya cerita atol, lalu isinya berganti saat pin atau nama kampung dipilih. Format kedua kampung sama dan tidak ada yang terbuka lebih dulu.
  - Bab 3: objek atau kata membuka Kartu Masalah.
  - Bab 4: cahaya klaster membuka profil klaster dengan tautan ke Tim.
  - Kartu berwarna putih 95% dan muncul di dekat objek di desktop, atau sebagai lembar bawah di HP.
  - Kartu tertutup dengan Tutup, Escape, atau saat scroll berlanjut. Target sentuh minimal 44 px, dan kartu bisa dicapai dengan keyboard.
- Kolom aman desktop: konten bab mulai minimal 56 px di kanan indikator bab (x 248 di frame 1440).

**Aset ilustrasi: generatif AI + kurasi.**
- Dibuat dengan image generator, lalu dirapikan Divisi Media Kreatif (warna, sambungan antarlapisan, detail khas Maratua).
- Satu alat dan satu "resep gaya" (prompt dasar, palet, arah cahaya) untuk semua lapisan supaya konsisten. Resep dicatat di `design/art/STYLE-PROMPT.md`.
- Cek syarat lisensi alat yang dipakai (hak pakai komersial, kewajiban atribusi) dan catat di `docs/LICENSES.md`.
- Hindari meniru gaya seniman atau studio tertentu secara langsung.
- Lokasi nyata (bentuk atol, dermaga, rumah panggung) dicocokkan dengan foto Drive supaya tetap terasa Maratua.
- Format: WebP/AVIF, dipotong per lapisan, total ≤ 3 MB, dimuat bertahap per bab. Model 3D hanya bila benar-benar perlu (contoh: penyu yang berputar), format glTF terkompresi.

**Fallback tanpa 3D:** setiap bab punya gambar poster (gabungan lapisan ilustrasi yang sama) dengan teks yang sama. Dipakai untuk HP lemah, koneksi lambat, dan pengaturan "kurangi gerakan".

### 7.3 Gerak idle (usulan 12 Des 2026, menunggu uji di prototipe)

**Masalah.** Prototipe `prototype/landing/kamera.html` sudah mirip Lettra saat di-scroll, tetapi terasa mati begitu scroll berhenti. Penyebabnya, setiap frame hanya dihitung dari posisi scroll, tanpa waktu, jadi saat scroll diam semua lapisan ikut diam. Di Lettra, dunia tetap bernapas walau pembaca tidak menggulir: daun jatuh, air beriak, koi berenang, teks bereaksi pada kursor (7.1).

**Prinsip.** Scroll tetap memegang cerita: posisi kamera, bab aktif, dan munculnya teks hanya berubah karena scroll. Gerak idle berjalan sendiri di atasnya, kecil dan pelan, dan tidak pernah memindahkan cerita atau menggeser teks sampai sulit dibaca.

Gerak idle disusun dalam tiga lapisan:

| Lapisan | Isi | Butuh aset baru | Status |
|---|---|---|---|
| A. Kamera bernapas | Kamera bergeser dan berputar sangat sedikit dengan siklus 8–12 detik. Kamera menyusul scroll dengan perlambatan (tidak berhenti mendadak). Di desktop ada parallax kecil mengikuti kursor | Tidak | Usulan |
| B. Gerak per lapisan | Setiap bab punya benda yang bergerak sendiri (daftar di `catatan-landing.md` bagian 3) | Tidak; penyu dan ikan dipotong dari gambar yang ada | Bab 1–3 diuji di prototipe (12 Des 2026) |
| C. Riak kursor | Air di Bab 1 dan Bab 3 beriak di bawah kursor, seperti kolam Lettra. HP: riak saat layar disentuh. Kata Bab 3 ikut beriak kecil | Tidak | Bab 1 dan 3 diuji di prototipe (12 Des 2026) |

**Aturan gerak idle** (angka awal, disetel saat uji prototipe):
- Pergeseran kamera di layar maksimal sekitar 1% lebar layar, putaran maksimal sekitar 0,3°.
- Benda melayang naik-turun 0,5–1% tinggi layar dengan siklus 4–7 detik, dan miring maksimal sekitar 2°.
- Setiap benda punya siklus dan titik mulai sendiri, jadi tidak ada dua benda yang bergerak serentak.
- Awan dan ikan bergeser menyamping pelan, lalu berulang tanpa sambungan yang terlihat.
- Sirip depan penyu Bab 1 dan Bab 3 berputar di pangkalnya, sekitar 12–18° untuk sirip dekat dan 70% sudut itu untuk sirip jauh, satu kayuhan setiap 2,5–3 detik. Kayuhan turun sedikit lebih cepat daripada naik. Uji: Bab 1 dan 3 di `prototype/landing/kamera.html`.
- Partikel kecil (plankton dan gelembung halus di Bab 1 dan 3, butir pasir di transisi 6 ke 7) bergerak terus supaya layar tidak pernah benar-benar diam, seperti daun jatuh di Lettra. Ukurannya kecil dan jumlahnya dikurangi di HP.
- Teks HTML tidak ikut bergoyang. Pengecualian hanya kata Bab 3 yang menempel di air (7.2), dengan riak yang sangat kecil dan tetap terbaca.
- Semua angka gerak idle ada di `config.ts` scene (TECH-SPEC bagian 9), bukan di token CSS.
- `prefers-reduced-motion` tetap memakai poster, jadi gerak idle tidak pernah tampil di sana.
- Render dijeda saat tab tidak terlihat. Di HP, jumlah partikel (gelembung, kilau) dikurangi.

**Urutan kerja:** A, B, dan C untuk Bab 1–3 sudah dipasang di `prototype/landing/kamera.html` (12 Des 2026), lalu dinilai bersama pemilik proyek di laptop dan HP asli. Angka final dicatat di bagian ini; Bab 4–7 menyusul setelahnya.

**Angka di prototipe** (objek `IDLE` di `kamera.html`, bisa diubah lewat console: `IDLE.sirip.sudut = 12`):

| Gerak | Angka sekarang |
|---|---|
| Kamera menyusul scroll | peredaman 9 per detik |
| Kamera bernapas | geser 0,6% lebar pandang, putar 0,3°, siklus 9, 11, dan 10 detik |
| Parallax kursor | 1,2% lebar pandang |
| Benda melayang | 0,6–1,2% tinggi pandang, siklus 4–7 detik, miring 2° |
| Awan | geser 2% lebar pandang, siklus 46 detik |
| Sirip penyu | 15°, sirip jauh 70%, satu kayuhan 2,8 detik |
| Partikel (laptop / HP) | kilau 140 / 70, plankton 180 / 90, gelembung 45 / 22 |
| Riak | maksimal 8 riak, umur 1,6 detik, kekuatan 1,8% layar, menyebar 0,32 layar per detik |

Catatan uji: riak ikut menggeser penyu Bab 1 karena seluruh gambar layar digeser. Pada kekuatan sekarang tidak terlihat; bila riak dibesarkan, penyu perlu dirender setelah riak.

**Yang tidak diambil dari Lettra:** adegan 3D penuh (ruangan dengan monitor di akhir rekaman). Itu keluar dari gaya ilustrasi berlapis dan terlalu berat untuk HP di sinyal pulau. Aset yang perlu disiapkan dari luar dicatat di `catatan-landing.md` bagian 9.

## 8. Foto dan ikon

- Foto asli dari Drive KKN. Prioritas: alam Maratua, kegiatan bersama warga, detail tangan dan alat.
- Warna foto alami, sedikit hangat. Tidak memakai filter berat.
- Hindari foto yang memperlihatkan bendera atau atribut tim tahun lalu.
- Foto anak hanya dengan izin dan tidak menjadi fokus wajah.
- Setiap foto wajib punya alt text (field wajib di admin).
- **Tanpa ikon pustaka (Lucide dan sejenisnya) dan tanpa emoji.** Fungsi ditulis sebagai teks ("Menu", "Tutup", "Sebelumnya", "Berikutnya", "Instagram @manguyungmaratua").
- Bentuk yang digambar sendiri hanya tiga: panah garis di takik kartu, chevron kecil di dropdown, dan titik pin di peta.

## 9. Gerak

| Token | Nilai | Pakai untuk |
|---|---|---|
| `--dur-fast` | 150ms | Hover, tekan tombol |
| `--dur-base` | 300ms | Buka menu, kartu muncul |
| `--dur-slow` | 600ms | Transisi bab di landing |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Elemen masuk |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Kamera dan transisi panjang |

Aturan:
- Di halaman biasa, gerak hanya untuk memberi umpan balik (hover, muncul). Tidak ada animasi dekoratif.
- Di landing, cerita (kamera, bab aktif, teks) bergerak mengikuti scroll, bukan diputar otomatis, supaya pembaca memegang kendali. Di atasnya ada gerak idle yang berjalan sendiri: kecil, pelan, dan tidak memindahkan cerita (7.3).
- Scroll halus memakai Lenis (`web/src/components/SmoothScroll.tsx`) di semua halaman situs, supaya gerak kamera landing dan perpindahan antarbagian terasa satu irama. Lenis dimatikan saat `prefers-reduced-motion`, dan admin tidak memakainya.
- `prefers-reduced-motion`: semua durasi jadi 0 dan landing memakai fallback poster.
- Hover bento (zoom 1,03 + keterangan) dan morph kartu jurnal (pegas sekitar 400 ms) adalah satu-satunya gerak hover besar di halaman biasa. Keduanya juga berlaku saat fokus keyboard.

## 10. Aksesibilitas

- Kontras teks memenuhi WCAG AA (lihat tabel di bagian 2).
- Ring fokus 2px `--focus` (biru) dengan jarak 2px, terlihat di semua elemen interaktif.
- Target sentuh minimal 44×44px.
- Status program tidak hanya dibedakan dengan warna; selalu ada teks.
- Teks bab landing tetap ada di HTML (bisa dibaca pembaca layar dan mesin pencari).
- Bahasa halaman `lang="id"`.

## 11. Nada copy

- Bahasa Indonesia santai-sopan, kalimat pendek.
- Landing: puitis tapi singkat (maksimal 2 kalimat per bab).
- Halaman: informatif dan jelas.
- Tidak mencampur bahasa Inggris tanpa alasan ("Hubungi kami", bukan "Get in touch").
- Maratua dan warganya sebagai subjek; tim sebagai pendamping, bukan penyelamat.

## 12. Dial dan alasan keputusan (antislop)

Aturan: skill antislop (dipasang global) dipakai untuk semua pekerjaan UI dan copy berikutnya. Audit pertama: `anti-slop/audit-001-2026-12-08.md`.

**Design Read:** halaman profil tim KKN untuk khalayak umum dan calon sponsor, bahasa visual guidebook pesisir (pasir, toska, navy), dial ENERGY 2 / RHYTHM 3 / MOTION 2. Landing 3D punya dial sendiri: ENERGY 3 / RHYTHM 3 / MOTION 3.

| Keputusan | Alasan satu baris |
|---|---|
| Warna navy + toska + oranye | Diambil dari logo tim; oranye hanya untuk satu aksi utama per layar (tombol unduh proposal). |
| Warna klaster | Sistem penanda klaster, hanya di tag dan lingkaran panah kartu, tidak untuk latar atau teks besar. |
| Latar pasir (sand-50) | Meneruskan warna pantai Maratua dan guidebook brand, bukan putih steril. |
| Fraunces untuk judul | Pengganti sementara Reikna (serif berkarakter) sampai berkas dan lisensi Reikna ada. |
| Poppins untuk teks | Dipakai di materi brand tim (Figma), mudah dibaca di HP. |
| Kartu notched | Takik dengan panah menandai bahwa seluruh kartu adalah tautan ke detail; referensi dari user. |
| Panah di takik kartu | Satu-satunya panah di UI; titik sentuh 60px yang jelas, bukan dekorasi tombol. |
| Radius 24px di foto dan kartu, pil di tombol dan chip/tag/badge | Permintaan user (24 Desember 2026): tombol lebih condong ke bulat, dipilih dari tiga opsi. Yang bisa ditekan berbentuk pil, foto dan kartu bersudut 24px. |
| Tanpa ikon pustaka | Permintaan user dan R-04: teks lebih jelas daripada glyph generik. |
| Tanpa eyebrow huruf kapital | Judul sudah cukup; label kecil ditulis huruf biasa. |
| Penutup halaman berbeda | Program: baris proposal; Detail Program: program lain di klaster yang sama; Maratua: Cara ke Maratua dan jurnal; Mitra: panel kontak. |
| Halaman Maratua mengikuti alur nuanu.com | Permintaan user: hero foto besar, kolom foto, panel profil, bento jaga, angka, peta + cara ke sana, cerita terbaru. |
| Halaman Maratua memenuhi layar, tanpa gradasi di atas foto | Permintaan user (24 Desember 2026): tepi 64px di desktop (24px tablet, 16px HP), sama untuk teks hero dan semua bagian. Teks menimpa foto langsung, jadi foto hero dan foto kartu jaga harus gelap di kiri bawah. |
| Tombol besar di seluruh situs | Permintaan user (24 Desember 2026): tinggi 68px dengan teks 20px, di HP 56px dengan teks 17px, diatur di komponen `Tombol`. Tombol proposal yang melayang di landing turun ke 56px bila tinggi layar 800px ke bawah, dan 44px di HP mendatar, supaya tidak menimpa kartu program. |
| Jarak antarbagian halaman Maratua | Mengikuti versi live yang disukai user: 120px di layar lebar, 64px di HP, ditambah 40px sesudah angka. |
| "Yang kami jaga" statis: satu foto di kiri, lima kotak teks tidak simetris di kanan | Pilihan user: tanpa tab, foto hanya di kiri, jumlah kotak ganjil supaya tidak terbaca sebagai grid biasa, warna hanya putih dan pasir. |
| "Mengenal Maratua": teks kiri, foto kanan, 50:50 | Pilihan user, supaya foto tidak selalu berat di kiri. |

**Aturan isi**
- Angka hanya dari sumber nyata (RAB proker, jadwal KKN). Selain itu ditulis `[data menyusul]` atau `[jumlah]`.
- Isi contoh (jurnal, galeri, riwayat progress) selalu diberi label "Contoh isi, bukan data asli" di desain.
- Setiap daftar data punya keadaan kosong, memuat, dan galat. Detail punya halaman "tidak ditemukan".
- Tombol "Unduh proposal" hanya tampil di website jika berkas proposal sudah diunggah di CMS (tidak ada tombol mati).
- Target sentuh minimal 44px, termasuk breadcrumb, footer, dan chip filter.

## Keputusan

- Dua mode visual: landing (suasana Lettra, cerah) dan halaman (guidebook + aksen klaster).
- Font: Reikna (judul) + Poppins (teks).
- Tanpa mode gelap.
- Landing: ilustrasi lukisan 2.5D + shader di Three.js, tokoh penuntun penyu, jalur langit → laut → bawah laut → pantai → dermaga senja. Ilustrasi dari AI generatif + kurasi Divisi Media Kreatif.
- Visual design system ditampilkan di halaman preview HTML (`design/tokens-preview.html`).

## Pertanyaan terbuka

1. Lisensi dan file font Reikna (user perlu mengirim file font dan bukti lisensinya, atau kita cari pengganti).
2. Hex warna klaster dari hasil sampling: perlu dicek ulang langsung di Figma saat Fase 4.
3. Alat image generator yang dipakai untuk ilustrasi (menentukan syarat lisensi).
