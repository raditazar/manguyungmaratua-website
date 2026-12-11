# Delivery Gate 003: revisi UI Hari 4 (10 Desember 2026)

Lingkup: `design/manguyung.pen` page 00 sampai 07 (komponen pil, judul seksi, galeri bento, kartu jurnal morph, hero detail, kartu Mengenal Maratua), `docs/DESIGN.md`, `design/copy/judul-seksi.md`.
Mode: DURING. Dial halaman: ENERGY 2 / RHYTHM 3 / MOTION 2.

Design Read: halaman profil tim KKN untuk publik umum dan calon sponsor. Revisi atas permintaan user: foto lebih menonjol (bento, hero detail), judul lebih ringan dengan kata kunci tebal, pil lebih lega, kartu jurnal yang mengundang dibaca.

**Block 1: Hard Gate**
- R-02 PASS: 0 em dash di teks baru (rentang tanggal memakai en dash).
- R-03 PASS:
  - Frame HP 390px.
  - Tombol "Lihat semua foto", "Baca cerita", dan tombol Tutup setinggi 44px.
  - Pil kini tingginya minimal 32px dan tidak dipakai sebagai target sentuh tunggal.
  - Temuan `problems` di judul seksi dan kartu morph adalah positif palsu karena bounds belum diperbarui. Screenshot tiap seksi menunjukkan teks utuh.
- R-17 PASS: "4 menit baca" dan "12 foto" hanya ada di isi contoh yang berlabel "Contoh isi, bukan data asli". Jumlah foto album (24, 18) juga contoh.
- R-23 PASS: foto memakai `design/photos/`, dan isi contoh berlabel.
- R-25 PASS:
  - Teks putih di hero detail berada di atas gradasi navy 90% di bawah dan 60% di atas.
  - Teks di kartu morph diam juga di atas gradasi navy (85 sampai 90%).
  - Teks di tile bento hover di atas gradasi 85%.
- R-27 PASS: hero detail punya varian cadangan tanpa foto (Detail Program V1). Keadaan kosong galeri dan jurnal tidak berubah.
- R-35 dan R-40 (reduced motion, fokus keyboard): ditulis di DESIGN.md. Hover bento dan morph juga berlaku saat fokus, dan langsung berganti tanpa animasi saat reduced motion. Diuji di development.

**Block 2: Purpose-Gate**
- R-01 PASS: gradasi hanya sebagai scrim untuk keterbacaan teks di atas foto, bukan dekorasi.
- R-04 PASS: 0 ikon pustaka dan 0 emoji. Navigasi Bento Terbuka memakai teks (Sebelumnya, Berikutnya, Tutup).
- R-06 PASS: breadcrumb di hero memakai huruf biasa. Referensi The Damai memakai eyebrow kapital, dan itu sengaja tidak diikuti.
- R-08 PASS: kartu morph tanpa bayangan; state hover memakai garis sand-300.
- R-19 PASS: gerak tertulis (zoom 1,03 dalam 300 ms, pegas morph sekitar 400 ms), tanpa crossfade, tanpa carousel, dan tanpa fitur geser-susun dari referensi bento.

**Block 3: Liveliness**
- Halaman Maratua kini berganti ritme: hero foto, bento lebar penuh, panel profil sama tinggi, kartu jaga, angka, peta, lalu kartu morph.
- Judul seksi Poppins (500 dan 700) memberi kontras dengan judul serif halaman dan kartu, sehingga hierarki h1, h2, dan h3 terbaca tanpa ukuran berlebih.

**Belum dikerjakan (sengaja)**
- Detail Hero belum dijadikan komponen reusable. Polanya diterapkan langsung di 5 frame, dan spesifikasinya ada di DESIGN.md dan board "Komponen Revisi Hari 4".
- Kartu jurnal di storyboard landing Bab 6 masih memakai gaya notched; akan diganti di Hari 5.
