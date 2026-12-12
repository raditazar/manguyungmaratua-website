# Draft copy: Beranda (landing cerita scroll), Fase 4 Hari 3

Status: draft untuk storyboard. Semua teks di sini diedit dari admin (PRD B1) dan wajib ada di HTML walau scene 3D gagal dimuat.
Aturan: kalimat pendek, satu gagasan per layar, tanpa angka yang belum pasti (pakai `[...]`), Teluk Harapan dan Payung-Payung selalu setara.

## UI tetap (semua bab)

- Navbar minimal (sama dengan halaman lain): logo kiri, tautan Maratua · Program · Jurnal · Galeri · Tim · Mitra, tombol "Menu" di HP.
- Indikator bab (desktop: vertikal di tepi kiri; HP: garis tipis di atas, label bab aktif): 01 Maratua · 02 Kenalan · 03 Laut kami · 04 Siapa kami · 05 Program · 06 Perjalanan · 07 Bersama.
- Tombol tetap di bawah: **Unduh proposal** (satu-satunya aksen oranye per layar).
- Tombol teks kecil di pojok kanan bawah: **Lewati cerita** (ke halaman Program). PRD B8.

## Pemuat

- Logo tim (bukan ikon).
- Teks: "Menyiapkan perjalanan ke Maratua..." (usulan 12 Des 2026; sebelumnya "Menyiapkan perahu...", padahal perahu baru muncul di Bab 7)
- Batang muat tipis di bawah teks, tanpa angka persen.

## Bab 1: Hook

- Judul hero: **Maratua**
- Kalimat: Satu pulau atol, dua kampung, satu musim KKN bersama warga.
- Ajakan kecil: "Gulir untuk berlayar"
- Gerak saat scroll diam: penyu mengayuh sirip depan, laut beriak di bawah kursor atau sentuhan, plankton halus melayang (`docs/DESIGN.md` 7.3). Tidak ada teks tambahan untuk ini.

## Bab 2: Kenalan Maratua

- Judul: Atol di ujung timur Kalimantan
- Isi: Maratua ada di Kabupaten Berau, Kalimantan Timur. Lautnya toska, pulaunya melingkari laguna.
- Pin kiri: **Teluk Harapan**: kampung pesisir di sisi laguna. `[deskripsi dari warga menyusul]`
- Pin kanan: **Payung-Payung**: kampung pesisir di sisi laguna. `[deskripsi dari warga menyusul]`
- Tautan teks: "Kenali Maratua lebih jauh" (ke halaman Maratua)

**Kartu kampung (muncul saat pin diketuk).** Kedua kartu memakai format, ukuran, dan urutan yang sama:

| Bagian | Teluk Harapan | Payung-Payung |
|---|---|---|
| Foto | [foto Teluk Harapan tanpa wajah, menyusul] | [foto Payung-Payung tanpa wajah, menyusul] |
| Nama | Teluk Harapan | Payung-Payung |
| Letak | Kampung pesisir di sisi laguna | Kampung pesisir di sisi laguna |
| Kalimat warga | [satu kalimat dari warga, menyusul] | [satu kalimat dari warga, menyusul] |
| Program | [jumlah] program di kampung ini (dihitung otomatis dari data Program) | [jumlah] program di kampung ini (dihitung otomatis dari data Program) |
| Tautan | Lihat di halaman Maratua | Lihat di halaman Maratua |

Pin yang dipilih berwarna oranye. Kartu tertutup lewat tombol "Tutup", tombol Escape, atau saat scroll berlanjut.

## Bab 3: Laut kami (tantangan dan potensi)

Satu kata per objek, menempel di air dan ikut beriak kecil saat kursor atau jari menyentuh air (tetap terbaca; teks yang sama juga ada di HTML). Tiap kata terhubung ke satu program. Penyu di bab ini mengayuh sirip depan.

| Objek di scene | Kata | Kalimat pendek (muncul saat objek di tengah) | Program |
|---|---|---|---|
| Tetes hujan ke tandon | Air | Air bersih masih bergantung pada hujan. | Airlindung Maratua |
| Botol plastik melayang | Sampah | Sampah dari laut sampai ke pantai kami. | Pilah Bahari |
| Akar dan pasir tergerus | Pesisir | Garis pantai pelan-pelan bergeser. | Jaga Pesisir |
| Stetoskop dengan cahaya keemasan berdenyut (`bab3-03d-sehat`) | Sehat | Layanan kesehatan perlu lebih dekat. | Cekatan |
| Keranjang hasil laut | Usaha | Hasil laut bisa jadi produk kampung. | Ragam Rasa Bahari |

Objek dan kata bisa diketuk. Di bawah kalimat fokus ada teks kecil "Ketuk untuk cerita lengkap". Kartu masalah berisi kata, dua sampai tiga kalimat, program terkait, dan tautan "Lihat program". Isi di bawah ditulis netral dan wajib dicek klaster sebelum terbit `[cek klaster]`.

| Kata | Isi kartu | Program terkait |
|---|---|---|
| Air | Sebagian besar rumah menampung air hujan untuk kebutuhan sehari-hari. Saat kemarau, tampungan cepat habis dan kualitas airnya belum terjaga. | Airlindung Maratua |
| Sampah | Sampah dari laut dan dari kampung bertemu di pantai. Tempat memilah dan mengolahnya belum cukup. | Pilah Bahari |
| Pesisir | Ombak dan arus mengikis pantai sedikit demi sedikit. Perlu peta zona yang rawan dan tanaman pantai yang menahan pasir. | Jaga Pesisir |
| Sehat | Pemeriksaan kesehatan rutin belum selalu dekat dengan warga. Pemeriksaan sederhana di kampung membantu mengenali masalah lebih awal. | Cekatan |
| Usaha | Hasil laut melimpah, tetapi sebagian besar dijual mentah. Olahan dan kemasan yang baik bisa menambah penghasilan kampung. | Ragam Rasa Bahari |

Kalimat penutup bab: Semua ini kami kerjakan bersama warga, bukan untuk warga.

## Bab 4: Siapa kami

- Judul: `[jumlah anggota]` mahasiswa UGM, satu tim (angka dihitung otomatis dari data Anggota)
- Isi: Empat klaster dan satu tim lintas klaster: Saintek, Soshum, Agro, Medika, Multidisipliner.
- Cahaya klaster: lima, termasuk Multidisipliner (lebih kecil, warna netral). Ketuk cahaya membuka profil singkat dan tautan "Lihat anggota" ke halaman Tim di bagian klaster itu. Program tidak diulang di sini karena dibahas di Bab 5.

| Klaster | Bidang ilmu | Anggota | Fokus kerja (1 kalimat) |
|---|---|---|---|
| Saintek | Teknik dan MIPA | [jumlah] anggota (otomatis) | Air bersih, sampah, pesisir, dan penerangan kampung. |
| Soshum | Sosial, humaniora, dan ekonomi | [jumlah] anggota | Literasi anak, wisata, dan usaha warga. |
| Agro | Pertanian, kehutanan, dan perikanan | [jumlah] anggota | Penyu, terumbu karang, dan kebun warga. |
| Medika | Kesehatan dan gizi | [jumlah] anggota | Pemeriksaan kesehatan, gizi, dan pertolongan pertama. |
| Multidisipliner | Gabungan semua klaster | [jumlah] anggota | Kegiatan bersama warga dua kampung, dari olahraga sampai seni. |
- Tautan teks: "Kenalan dengan tim" (ke halaman Tim)

## Bab 5: Yang kami kerjakan

- Judul: Program yang kami siapkan
- Isi: `[jumlah program]` program, dirancang bersama warga Teluk Harapan dan Payung-Payung. Angka dihitung otomatis dari data Program (saat ini 24).
- Kartu program geser (pakai kartu notched): Airlindung Maratua, Sahabat Laut Maratua, Ragam Rasa Bahari, Cekatan, Manguyung Cup.
- Panel samping saat kartu diketuk: nama, subjudul, klaster, status, "Lihat detail program".
- Tautan: "Lihat semua program"

## Bab 6: Perjalanan

- Judul: Jejak kami
- Garis waktu (jejak penyu di pasir):
  - Persiapan: Desember 2026 sampai Juni 2027
  - Penerjunan: 18 Juni 2027
  - Pelaksanaan: 18 Juni sampai sekitar 7 Agustus 2027 (tanggal penerjunan dan penarikan diambil dari Pengaturan di admin, jadi cukup diubah di satu tempat)
- Penanda: "Sekarang di sini" (diisi dari admin)
- Jurnal terbaru (2 kartu, ditandai "Contoh isi"). Saat V1 belum ada jurnal: "Jurnal dimulai saat KKN, 18 Juni 2027."

## Bab 7: Bersama kami (penutup + footer)

- Wordmark besar: **Manguyung Maratua**
- Kalimat: Ingin ikut menjaga Maratua? Dukung program kami.
- Tombol: Unduh proposal (utama) · Jadi mitra (teks, ke halaman Mitra & Sponsor)
- Slot logo mitra (placeholder, 4–6 slot)
- Sosial: Instagram @manguyungmaratua · TikTok @manguyungmaratua
- Lalu footer standar (pil status KKN).

## Fallback tanpa 3D

Teks sama persis, setiap bab menjadi poster statis (gambar gabungan lapisan) bertumpuk vertikal. Tanpa indikator bab; tombol "Unduh proposal" tetap di bawah.
