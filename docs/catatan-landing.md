# Catatan teknis landing

Keputusan teknis yang muncul selama pembuatan aset ilustrasi (Desember 2026). Dokumen ini jadi bahan untuk `TECH-SPEC.md`. Aset ada di `design/art/lapisan/`, resep gambar di `design/art/STYLE-PROMPT.md`, alur cerita di `docs/DESIGN.md` 7.2 dan `design/copy/landing.md`.

## 1. Daftar lapisan

Semua file berukuran 2688 × 1512 px (16:9). "Penuh" berarti latar menutup seluruh layar. "Objek" berarti PNG transparan; kotak isi adalah area yang benar-benar berisi gambar (x, y, lebar, tinggi dalam px), selebihnya kosong dan bisa dipotong saat ekspor web.

**Gerak** adalah kecepatan lapisan saat di-scroll relatif terhadap scroll (0 = diam, 1 = ikut scroll penuh). Makin besar, makin dekat ke kamera.

**Posisi patokan** berasal dari uji tumpuk: x dan y = sudut kiri atas objek setelah dipotong ke kotak isi, dalam persen lebar dan tinggi layar; lebar = persen lebar layar. Lapisan tanpa posisi dipasang penuh layar.

| Bab | Lapisan | Jenis | Kotak isi | Gerak | Posisi patokan (x, y, lebar) |
|---|---|---|---|---|---|
| 1 | bab1-01-langit | Penuh | – | 0.1 | – |
| 1 | bab1-02-awan | Objek | 0, 178, 2688, 706 | 0.2 | penuh |
| 1 | bab1-03-pulau-jauh | Objek | 147, 804, 2390, 154 | 0.3 | 25%, 43%, 50% |
| 1 | bab1-04-laut | Penuh | – | 0.5 | mulai 45% dari atas |
| 1 | bab1-06-penyu | Objek | 589, 421, 1551, 905 | 0.7 | 55%, 68%, 16% |
| 2 | bab2-02-pulau | Penuh | – | 0.3 | – |
| 2 | bab2-05-awan-dekat | Objek | penuh | 0.8 | penuh |
| 2 | bab2-06-penyu-atas | Objek | 691, 149, 1369, 1240 | 0.6 | 62%, 55%, 10% |
| 3 | bab3-01-air-dalam | Penuh | – | 0.1 | – |
| 3 | bab3-02-terumbu-jauh | Objek | 0, 1188, 2688, 324 | 0.3 | penuh |
| 3 | bab3-03a-air | Objek | 915, 140, 857, 1198 | 0.5 | 4%, 25%, 13% |
| 3 | bab3-03b-sampah | Objek | 691, 286, 1435, 1005 | 0.5 | 22%, 42%, 15% |
| 3 | bab3-03c-pesisir | Objek | 862, 171, 994, 1283 | 0.5 | 42%, 22%, 12% |
| 3 | bab3-03d-sehat | Objek | 423, 279, 1758, 1061 | 0.5 | 60%, 45%, 16% |
| 3 | bab3-03e-usaha | Objek | 730, 275, 1231, 965 | 0.5 | 80%, 22%, 15% |
| 3 | bab3-05-penyu-samping | Objek | 484, 355, 1654, 967 | 0.6 | 30%, 62%, 20% |
| 4 | bab4-01-air | Penuh | – | 0.1 | – |
| 4 | bab4-02-terumbu | Objek | 0, 463, 2688, 1049 | 0.3 | penuh |
| 4 | bab4-04-ikan | Objek | 271, 388, 2156, 755 | 0.6 | 8%, 18%, 40% |
| 4 | bab4-05-penyu-naik | Objek | 510, 159, 1637, 1130 | 0.6 | 60%, 30%, 22% |
| 5 | bab5-01-air-dangkal | Penuh | – | 0.1 | – |
| 5 | bab5-02-dasar-pasir | Objek | 0, 872, 2688, 640 | 0.3 | penuh |
| 5 | (pakai ulang bab4-05-penyu-naik) | Objek | – | 0.6 | 60%, 25%, 20% |
| 6 | bab6-01-langit-pagi | Penuh | – | 0.1 | – |
| 6 | bab6-02-laut-tepi | Objek | 0, 363, 2688, 887 | 0.3 | penuh, geser naik 12% |
| 6 | bab6-03-pantai | Objek | 0, 698, 2688, 814 | 0.4 | penuh, geser turun 12% |
| 6 | bab6-05-penyu-pasir | Objek | 451, 353, 1745, 981 | 0.5 | 50%, 70%, 15% |
| 7 | bab7-01-langit-senja | Penuh | – | 0.1 | tinggi 60% layar, lihat 2 |
| 7 | bab7-02-laut-senja | Objek | 0, 755, 2688, 757 | 0.2 | penuh, geser turun 5% |
| 7 | bab7-03-dermaga | Objek | 0, 780, 2261, 732 | 0.4 | penuh, geser turun 2% |
| 7 | bab7-04-perahu | Objek | 320, 554, 2043, 599 | 0.5 | 66%, 83%, 24% |
| 7 | bab7-05-penyu-pulang | Objek | 617, 553, 1477, 402 | 0.5 | 86%, 60%, 6% |

Posisi di atas untuk desktop 16:9. Untuk HP (potret) diatur di prototipe dan dicatat di bagian 6.

## 2. Aturan tampil

- **Langit Bab 7** ditampilkan setinggi 60% layar (dipadatkan ke bawah), supaya matahari tepat di horizon dan bagian atas yang gelap tetap terlihat untuk teks.
- **Perahu Bab 7** tidak boleh bertumpuk dengan tiang dermaga. Di bawah lambung ada bayangan elips gelap lembut di garis air, dan perahu bergoyang pelan.
- **Penyu Bab 3** dimiringkan sekitar 10° searah jarum jam supaya terkesan menyelam.
- **Penyu Bab 5** memakai file penyu Bab 4. Warna air Bab 4 di file itu ringan, jadi tetap cocok di air dangkal.
- **Penyu Bab 7**: garis bawah file adalah garis air. Tutup dengan riak dari kode supaya tidak terlihat terpotong lurus.
- **Bab 2**: penyu disembunyikan saat kamera masih tinggi dan muncul saat kamera turun.
- Penyu adalah tokoh penuntun yang sama di semua bab. Jangan mengganti warnanya per bab di kode selain efek cahaya yang disebut di bawah.

## 3. Efek dari kode

Tidak digambar, dibuat langsung di kode supaya ringan dan bisa bergerak.

| Bab | Efek |
|---|---|
| 1 | Kilau matahari di laut; bayangan dan riak di sekitar penyu |
| 2 | Bayangan penyu di air |
| 3 | Gelembung, kaustik (pola cahaya air), tetes air dari tandon, cahaya keemasan berdenyut di stetoskop |
| 4 | Empat cahaya warna klaster (biru, kuning-oranye, hijau, merah muda); gelembung |
| 5 | Kaustik di dasar pasir |
| 6 | Jejak penyu yang menjadi garis waktu; bayangan kontak penyu di pasir |
| 7 | Cahaya lampu dermaga; riak di garis air penyu; bayangan dan goyangan perahu |

## 4. Kontras teks

- Teks di atas lukisan perlu lapisan gelap tipis (gradien) di belakangnya.
- Contoh terburuk: bagian tengah `bab4-01-air` rata-rata (50, 146, 166), kontras sekitar 3,2:1 terhadap putih. Cukup untuk judul besar (minimal 3:1), tidak cukup untuk teks isi (minimal 4,5:1).
- Bab 6 (pasir terang) memakai teks gelap atau panel.
- Bab 7 memakai area langit atas yang gelap untuk teks.

## 5. Ukuran dan pemuatan

- PNG di repo total sekitar 55 MB, terlalu berat untuk web. Ekspor ke WebP (AVIF bila didukung), potong ke kotak isi, dan sediakan beberapa lebar (misalnya 1920 dan 960 px).
- Muat bab yang sedang dilihat dan satu bab berikutnya saja.
- Anggaran per bab dan teknik (CSS atau Three.js) diisi dari hasil prototipe di bagian 6.

## 6. Hasil prototipe

Prototipe: `prototype/landing/index.html` (HTML statis, tanpa build). Gambar dibuat dengan `python design/art/alat/ekspor_web.py design/art/lapisan prototype/landing/img 1920 960`. Diuji 10 Des 2026 di browser desktop (800 × 600) dan tampilan HP (375 × 812). Uji di HP asli belum.

**Teknik.** Prototipe pertama (`index.html`) memakai CSS: lapisan digeser `translateY` dan antarbab memudar. Setelah dibandingkan dengan referensi Lettra, perpindahan dengan memudar terasa seperti slide, bukan tayangan. Keputusan: landing memakai **Three.js** dengan kamera yang bergerak terus di satu dunia 3D. Setiap bab adalah kelompok bidang gambar pada jarak berbeda, kamera mengikuti jalur (CatmullRom) di antara pose tiap bab, dan scroll bergantian antara "diam" (kamera maju pelan) dan "pindah". Prototipe Bab 1 sampai 3 ada di `prototype/landing/kamera.html`; enam transisi lain dikerjakan saat development. Di browser desktop sekitar 100–145 fps; HP murah belum diuji.

Temuan dari `kamera.html` yang perlu dibawa ke versi final:
- Langit Bab 1 dan air Bab 3 dipasang sebagai latar layar (`scene.background`), bukan bidang, supaya tidak pernah terlihat tepinya saat kamera mendongak atau berputar.
- Di bawah pulau Bab 2 perlu laut lepas yang luas (`transisi-laut-atas`, diulang), supaya tepi gambar pulau tidak terlihat saat kamera miring.
- Jalur kamera Bab 1 ke 2 harus naik di atas ketinggian pulau sebelum menunduk; kalau tidak, kamera lewat di bawah bidang pulau.
- Setiap perpindahan butuh benda penghubung yang lewat dekat kamera (awan, permukaan air, karang, buih). Daftar gambarnya ada di `design/art/STYLE-PROMPT.md` bagian 4b.

**Ukuran unduhan** (WebP kualitas 80, dipotong ke kotak isi):

| Bab | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total |
|---|---|---|---|---|---|---|---|---|
| Lebar adegan 1920 px | 394 KB | 510 KB | 652 KB | 471 KB | 130 KB | 276 KB | 219 KB | 2,65 MB |
| Lebar adegan 960 px | 141 KB | 173 KB | 247 KB | 173 KB | 38 KB | 101 KB | 87 KB | 0,96 MB |

Delapan gambar transisi menambah sekitar 0,91 MB pada 1920 px (total 3,56 MB) dan 0,33 MB pada 960 px (total 1,29 MB). Gambar transisi tidak pernah diperbesar saat ekspor; ukurannya sendiri dicatat di `manifest.json` (`size`).

Dari 55 MB PNG menjadi 2,65 MB untuk seluruh cerita. Yang dimuat hanya bab yang sedang dilihat dan satu bab berikutnya. Kalau pengguna melompat jauh, bab tujuan sempat kosong sebentar, jadi versi final perlu warna latar dasar per bab selama gambar dimuat.

**Tata letak.**
- Latar penuh memakai cara *cover*: menutup layar, sisi-sisinya boleh terpotong.
- Objek dipasang di bingkai 16:9 yang selalu utuh di dalam layar (*contain*), supaya objek di tepi (tandon, keranjang Bab 3) tidak terpotong di layar yang tidak 16:9.
- Di HP (potret), objek memakai posisi sendiri dalam persen layar:

| Lapisan | Posisi HP (x, y, lebar dalam persen layar) |
|---|---|
| bab1-06-penyu | 25, 66, 55 |
| bab2-06-penyu-atas | 60, 70, 30 |
| bab3-03a-air | 5, 30, 36 |
| bab3-03b-sampah | 50, 31, 44 |
| bab3-03c-pesisir | 62, 47, 30 |
| bab3-03d-sehat | 4, 50, 48 |
| bab3-03e-usaha | 55, 61, 38 |
| bab3-05-penyu-samping | 4, 72, 48 |
| bab4-04-ikan | -20, 36, 100 |
| bab4-05-penyu-naik | 35, 50, 60 (Bab 5: 35, 45, 60) |
| bab6-05-penyu-pasir | 30, 72, 50 |
| bab7-04-perahu | tidak ditampilkan (bertumpuk dengan dermaga di layar potret) |
| bab7-05-penyu-pulang | 66, 55,5, 26 |

**Catatan untuk versi final.**
- HP dengan layar rapat (dpr 3) memilih gambar 1920 px, karena di HP latar ditampilkan sekitar 1500 px CSS. Objek kecil cukup memakai 960 px. Pakai `srcset` per lapisan supaya browser memilih sendiri.
- Teks bab di HP menempati sepertiga atas layar. Objek Bab 3 harus mulai di bawah 30% tinggi layar.
- Bab 3 di HP cukup padat. Pertimbangkan menampilkan objek satu per satu saat di-scroll, sesuai rencana "satu kata per objek" di `design/copy/landing.md`.

## 7. Storyboard dengan aset asli

Storyboard di `design/manguyung.pen` (page "08 Landing Storyboard") memakai lapisan asli sejak 10 Desember 2026. Gambar yang dipakai pen.dev adalah salinan WebP 960 px di `design/images/landing/`, dengan posisi dari tabel bagian 1 (desktop) dan bagian 6 (HP).

Penyesuaian yang muncul saat menyusun storyboard:
- **Peta Bab 2:** pin kampung mengikuti dua kampung yang digambar di `bab2-02-pulau`. Teluk Harapan ada di lengan kiri atas (sekitar 38%, 44% gambar), Payung-Payung di lengan bawah (sekitar 47%, 71% gambar). Di HP gambar pulau diperbesar ke tinggi 1000 px dan digeser naik 260 px, supaya kedua pin ada di atas panel teks. Penyu Bab 2 di HP dipindah ke kanan atas supaya tidak menutup pin.
- **Lapisan gelap untuk teks:** Bab 2 sampai 5 punya gradasi gelap tipis di belakang navbar. Bab 3 dan 4 punya gradasi tambahan di belakang teks (Bab 4 dari kiri, Bab 3 dari atas).
- **Teks Bab 7** memakai putih di atas langit senja, karena navy tidak terbaca di langit ungu.
- **Bab 3 di HP:** objek selain yang sedang dibahas diredupkan (opasitas 30%), sesuai rencana satu objek per kata.
- **Cahaya klaster Bab 4** diturunkan ke opasitas 35% supaya penyu dan terumbu tetap terlihat.
- **Kartu jurnal Bab 6** memakai kartu morph (state diam).
- **Baris transisi:** enam frame dengan gambar transisi asli, satu per perpindahan bab. Strip laut dan pasir untuk transisi 6 ke 7 sudah jadi (10 Desember 2026). Laut diulang ke samping dengan sambungan silang; pasir dicerminkan, jadi pola pasir terlihat simetris tiap 2688 px. Kalau kesan simetris itu mengganggu, bagian tengah bisa ditutup dengan perahu atau batu. Frame transisi 6 ke 7 di pen.dev diisi saat kuota bulan depan tersedia.
- **Versi tanpa 3D:** poster memakai lapisan yang sama dengan frame HP.

Revisi Bab 2 sampai 4 (10 Desember 2026, setelah review storyboard):
- **Bab 2:**
  - Panel intro pindah ke kanan (desktop) supaya tidak menutupi Teluk Harapan.
  - Pin bisa diketuk dan membuka Kartu Kampung: foto, nama, letak, kalimat warga, jumlah program, dan tautan ke halaman Maratua. Di desktop kartu melayang di dekat pin, di HP kartu menggantikan panel intro.
  - Pin terpilih berwarna oranye dengan lingkar target sentuh 44 px.
  - Frame "Landing 2 HP - Payung-Payung terbuka" menunjukkan kartu kedua dengan format yang sama.
- **Bab 3:**
  - Kelima kata (Air, Sampah, Pesisir, Sehat, Usaha) menempel di dekat objeknya masing-masing. Kata fokus ada di kanan bawah.
  - Objek dan kata bisa diketuk dan membuka Kartu Masalah (kata, 2 sampai 3 kalimat, program terkait, Lihat program).
  - Di HP kartu tampil sebagai lembar bawah ("Landing 3 HP - Sampah terbuka").
  - Petunjuk "Ketuk untuk cerita lengkap" ditulis sebagai teks.
- **Bab 4:**
  - Ada lima cahaya. Multidisipliner berwarna pasir dan lebih kecil.
  - Tiap cahaya membawa kartu kecil (nama, bidang ilmu, jumlah anggota; di HP nama saja). Ketuk membuka kartu dengan fokus kerja dan "Lihat anggota".
- **Kolom aman desktop:**
  - Teks dan kartu bab mulai di x 248, yaitu 56 px di kanan indikator bab. Ini berlaku untuk Bab 4, 5, dan 6. Di Bab 6, jejak penyu ikut digeser ke x 248.
  - Di HP, teks mulai minimal 24 px di bawah indikator.
- **Penutupan kartu:** kartu ditutup dengan tombol Tutup, Escape, atau saat scroll berlanjut. Kartu bisa dicapai dengan Tab dan fokusnya terlihat.
- **Versi tanpa 3D:** isi semua kartu tampil sebagai daftar statis di bawah poster.

## 8. Lisensi

- Bentuk pulau Bab 2 mengikuti OpenStreetMap (ODbL): atribusi wajib tampil di situs.
- Alat AI pembuat gambar dicatat di `docs/LICENSES.md`.

## Pertanyaan terbuka

- Apakah perahu Bab 7 diganti dengan perahu khas Maratua (butuh foto acuan)?
- Versi tanpa 3D (`Landing Fallback`) memakai lapisan yang sama yang ditumpuk jadi satu gambar per bab, atau gambar terpisah?
