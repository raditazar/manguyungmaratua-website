# PRD: Website Tim Manguyung Maratua 2027

Status: final v1 (Fase 2), 8 Desember 2026
Tanggal: 8 Desember 2026
Rujukan: [00-PELAJARAN.md](00-PELAJARAN.md)

## 1. Ringkasan

Website tim KKN-PPM UGM Manguyung Maratua 2027 untuk khalayak umum. Isinya profil Maratua, program kerja dan progresnya, jurnal dan galeri kegiatan, profil tim ringkas, serta mitra dan sponsor. Konten diisi tim lewat panel admin (headless CMS), lalu website diserahkan ke tim berikutnya.

Website tim KKN sering berhenti berguna bukan karena teknologi, tapi karena tiga hal:

1. Tidak ada pemilik dan alur update konten.
2. Tidak ada QA sebelum launch.
3. Fokus ke tim, bukan ke dampak.

Setiap bagian PRD ini harus menjawab salah satu dari tiga masalah itu.

## 2. Tujuan dan ukuran berhasil

| Tujuan | Ukuran berhasil |
|---|---|
| Kredibilitas tim di mata publik dan calon sponsor | V1 live sekitar Februari 2027, dengan halaman Mitra & Sponsor dan Program yang lengkap |
| Website terasa hidup | Minimal 1 jurnal per minggu selama KKN; progress tiap program diupdate minimal tiap 2 minggu |
| Kualitas teknis | Skor Lighthouse ≥ 90 (performa, aksesibilitas, SEO) di mobile; 0 link rusak; preview share (OG) benar di WhatsApp dan Instagram |
| Bisa diwariskan | Anggota non-coder bisa membuat 1 jurnal lewat admin tanpa bantuan |

## 3. Pembaca

Prioritas utama: **publik umum**.

| Persona | Datang dari | Yang dicari | Aksi yang diharapkan |
|---|---|---|---|
| Netizen umum | Link di bio IG/TikTok | Apa itu Maratua, apa yang dikerjakan tim | Baca jurnal, follow sosmed |
| Calon sponsor/mitra | Proposal, pesan dari divisi sponsorship | Program, dampak, kredibilitas tim | Menghubungi tim via WA/email |
| Keluarga dan teman anggota | Dibagikan anggota | Kabar kegiatan, foto | Baca jurnal, bagikan |
| Warga dan pemda Maratua | Dibagikan tim | Program di kampungnya | Melihat progress, menghubungi tim |
| Tim KKN berikutnya | Serah terima | Cara mengelola website | Melanjutkan pengelolaan |

## 4. Sitemap

V1 rilis sebelum KKN. V2 rilis saat KKN berjalan.

```mermaid
flowchart TD
    H[Beranda] --> M[Maratua]
    H --> P[Program]
    H --> J[Jurnal]
    H --> G[Galeri]
    H --> T[Tim]
    H --> S[Mitra & Sponsor]
    M --> MP[Peta interaktif]
    P --> PK[Program per klaster]
    PK --> PD[Detail program]
    PD --> PU[Riwayat progress]
    J --> JD[Detail jurnal]
    H -.-> F[Footer: CTA sosmed, WA, email]

    classDef v1 fill:#E8F1FF,stroke:#000084,color:#000084
    classDef v2 fill:#FFF4D6,stroke:#F5580B,color:#7A2E00
    class H,M,MP,P,PK,PD,T,S,F v1
    class J,JD,G,PU v2
```

Biru = V1 (sebelum KKN). Oranye = V2 (saat KKN).

## 5. Kebutuhan fungsional

Prioritas MoSCoW: **M** = wajib, **S** = sebaiknya, **C** = boleh kalau sempat.

### Beranda: storytelling 3D

Beranda adalah **cerita**, bukan susunan blok informasi. Konsepnya mengikuti referensi [Lettra](https://www.landing.love/sites/lettra/): dunia 3D yang dijelajahi lewat scroll, dibagi per bab, dengan tipografi besar dan teks yang sedikit. Visualnya **campuran**: scene 3D, foto asli dari Drive KKN, dan elemen brand (penyu, ombak, motif) sebagai lapisan. Halaman lain (Maratua, Program, Jurnal, Tim, Mitra) tetap terstruktur supaya mudah dicari dan diisi admin.

| Bab | Isi | Rilis |
|---|---|---|
| 1. Hook | Layar penuh langit dan laut Maratua, penyu sebagai tokoh penuntun, kata "Maratua" besar, satu kalimat pemancing, petunjuk scroll | V1 |
| 2. Kenalan Maratua | Kamera bergerak ke atol di ujung Kalimantan Timur; peta muncul dengan Teluk Harapan dan Payung-Payung (setara) | V1 |
| 3. Tantangan dan potensi | Air bersih, sampah, pesisir, kesehatan, UMKM; dibingkai sebagai peluang | V1 |
| 4. Siapa kami | Sekitar 30 mahasiswa, 4 klaster dengan warnanya; tautan ke halaman Tim | V1 |
| 5. Yang kami kerjakan | Kartu program per klaster (geser ke samping); tautan ke halaman Program | V1 |
| 6. Perjalanan | Persiapan, penerjunan 18 Juni 2027, penarikan Agustus; penanda "sekarang di sini"; jurnal terbaru | V1 (jurnal V2) |
| 7. Bersama kami | Logo mitra dan sponsor, unduh proposal, follow @manguyungmaratua | V1 |

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| B1 | Tujuh bab di atas berganti mengikuti scroll | M | V1 |
| B2 | Teks setiap bab bisa diedit dari admin; urutan dan scene bab tetap di kode | M | V1 |
| B3 | Scene 3D dimuat **setelah** teks dan gambar poster tampil (konten terbaca walau 3D belum selesai dimuat). Pada muat pertama versi 3D, layar pemuat boleh menutupnya paling lama sekitar 6 detik | M | V1 |
| B4 | Versi tanpa 3D (gambar statis + animasi ringan) otomatis untuk HP lemah, koneksi lambat, atau pengaturan "kurangi gerakan" | M | V1 |
| B5 | Semua teks bab tetap ada di HTML (bisa dibaca mesin pencari dan pembaca layar) | M | V1 |
| B6 | Bab 6 menampilkan 3 jurnal terbaru | M | V2 |
| B7 | Angka capaian di bab 5 atau 6 (saat V1 diisi angka rencana) | S | V1 |
| B8 | Tombol lewati cerita: langsung ke Program atau Mitra & Sponsor | S | V1 |

#### Risiko 3D dan mitigasinya

| Risiko | Mitigasi |
|---|---|
| Berat di sinyal pulau dan HP murah | Anggaran: teks + poster < 1 MB tampil dulu; aset 3D dikompres (glTF + Draco/KTX2), target total scene ≤ 3 MB dimuat bertahap; fallback B4 |
| Sulit dirawat tim berikutnya | Pakai **Three.js** langsung. Perawatan jangka panjang menjadi urusan tim berikutnya, tapi kode wajib bisa dirawat: satu folder `scenes/` dengan satu file per bab, konstanta (warna, kamera, durasi) di satu tempat, komentar singkat, dan dokumentasi di TECH-SPEC |
| Aset ilustrasi (langit, laut, pulau, terumbu, penyu) harus dibuat | Ilustrasi lukisan 2.5D dari AI generatif + kurasi Divisi Media Kreatif, satu resep gaya, lisensi dicek (DESIGN.md bagian 7) |
| Pencil.dev tidak bisa mendesain scene 3D | Di Pencil dibuat storyboard per bab (komposisi, teks, posisi kamera); scene 3D dibuktikan lewat prototipe kode kecil sebelum development penuh |
| Lighthouse ≥ 90 sulit dengan WebGL | Skor diukur pada muatan awal (sebelum 3D); 3D tidak menghalangi interaksi pertama |

### Maratua

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| MA1 | Profil singkat Pulau Maratua: lokasi, alam, masyarakat, potensi | M | V1 |
| MA2 | Profil Teluk Harapan dan Payung-Payung dengan porsi dan format setara | M | V1 |
| MA3 | Peta interaktif: lokasi unit dan program. Info muncul saat **diketuk** (bukan hover), bisa dipakai di HP | S | V1 |
| MA4 | Galeri foto Maratua | S | V1 |

### Program

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| P1 | Daftar program, filter per klaster (Saintek, Soshum, Agro, Medika, Multidisipliner) dan lokasi | M | V1 |
| P2 | Detail program: nama, klaster, lokasi, latar masalah, tujuan, kegiatan, mitra terkait | M | V1 |
| P3 | Status program: Rencana, Persiapan, Berjalan, Selesai. **Tanpa persentase** (persentase subjektif dan sulit diisi konsisten) | M | V1 |
| P4 | Riwayat progress: catatan bertanggal + foto, ditulis klaster | M | V2 |
| P5 | Hasil dan dampak di akhir program (angka, testimoni warga) | S | V2 |
| P6 | Tautan ke jurnal yang membahas program itu | S | V2 |

Contoh isi dari RAB proker (bukan daftar final):
- Saintek: AIRLINDUNG MARATUA, PILAH BAHARI, ARAH MARATUA, JAGA PESISIR, CAHAYA MARATUA, RESAPAN BERSERI.
- Soshum: CERITUA, SAPA MARATUA, PELITA MARATUA, RAGAM RASA BAHARI, MARATUA GUIDE BATTLE.
- Agro: SAHABAT LAUT MARATUA, BIOREEFTEK, HIDRO-RAWAT MARATUA, COCOGROW MARATUA, SURYA BAHARI MARATUA.
- Medika: CEKATAN, GEMAS, GIZI BAHARI, Maratua SIGAP.
- Multidisipliner: MANGUYUNG CUP, Pentas Seni Budaya Bahari, dan lainnya.

### Jurnal

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| J1 | Daftar jurnal terbaru, filter per kategori atau klaster | M | V2 |
| J2 | Detail jurnal dengan **URL sendiri** (bisa dibagikan dan diindeks Google) | M | V2 |
| J3 | Tanggal, penulis, foto sampul, gambar di dalam isi | M | V2 |
| J4 | Tombol bagikan (WA, salin link) | S | V2 |
| J5 | Kategori yang kosong tidak ditampilkan | M | V2 |

### Galeri

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| G1 | Album per kegiatan atau minggu, foto dimuat bertahap (lazy load) | M | V2 |
| G2 | Lightbox (foto diperbesar, geser kiri-kanan) | S | V2 |

### Tim

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| T1 | Siapa kami, dalam satu paragraf | M | V1 |
| T2 | Anggota per klaster: foto, nama, prodi | M | V1 |
| T3 | DPL | M | V1 |
| T4 | Struktur divisi | C | V1 |

### Mitra & Sponsor

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| S1 | Logo mitra dan sponsor, dikelompokkan per tingkat atau jenis | M | V1 |
| S2 | Ajakan kerja sama: alasan mendukung, kontak divisi sponsorship, tautan unduh proposal (boleh diunduh siapa saja) | M | V1 |
| S3 | Laporan singkat dampak untuk sponsor setelah KKN | C | V2 |

### Global

| ID | Kebutuhan | Prioritas | Rilis |
|---|---|---|---|
| X1 | Footer: Instagram dan TikTok **@manguyungmaratua**, WA (menunggu izin Divisi Humas dan Publikasi), email. Tanpa form kontak | M | V1 |
| X2 | Navigasi mobile-first (menu bawah atau hamburger) | M | V1 |
| X3 | Halaman 404 yang mengarah kembali ke beranda | M | V1 |
| X4 | Status KKN (contoh: "Persiapan KKN", "Sedang di Maratua", "KKN selesai") sebagai pil kecil di footer setiap halaman, diatur dari admin. Tidak di navbar agar navbar tetap minimal | S | V1 |

## 6. Kebutuhan admin

### Peran

| Peran | Siapa | Hak |
|---|---|---|
| Admin | Tim IT website (anggota dari divisi mana pun yang memegang website) | Semua, termasuk kelola akun dan pengaturan website |
| Editor | Divisi Humas dan Publikasi (subdivisi Publikasi) dan Divisi Media Kreatif | Menulis, mereview, dan mempublikasikan semua konten |
| Kontributor klaster | 1–2 orang per klaster | Menulis draft progress program dan jurnal klasternya; tidak bisa publish |

### Alur konten

```mermaid
flowchart LR
    A[Kontributor klaster / editor<br/>menulis draft] --> B[Kirim untuk review]
    B --> C{Editor Humas-Publikasi /<br/>Media Kreatif<br/>cek isi, foto, izin}
    C -- Perlu revisi --> D[Catatan revisi<br/>ke penulis]
    D --> A
    C -- OK --> E[Publish]
    E --> F[Tampil di website<br/>+ dibagikan ke sosmed]
```

Target waktu review: maksimal 2 hari setelah draft dikirim.

### User story

- Sebagai **kontributor klaster**, saya ingin menambah catatan progress program (teks singkat + foto) dari HP, supaya progress terupdate tanpa harus membuka laptop.
- Sebagai **kontributor klaster**, saya ingin mengubah status program (contoh: Persiapan → Berjalan).
- Sebagai **editor**, saya ingin melihat daftar draft yang menunggu review, supaya tidak ada konten yang tertahan.
- Sebagai **editor**, saya ingin menjadwalkan publikasi jurnal, supaya ritme 1 jurnal per minggu terjaga walau sinyal di lapangan buruk.
- Sebagai **admin**, saya ingin menambah atau mencabut akun anggota, supaya serah terima ke tim berikutnya aman.
- Sebagai **admin**, saya ingin mengubah banner status, tautan sosmed, dan daftar mitra tanpa coding.

## 7. Kebutuhan non-fungsional

| Area | Kebutuhan |
|---|---|
| Performa | Muatan awal halaman (teks + poster) < 1 MB di mobile; scene 3D Beranda dimuat bertahap (lihat Risiko 3D); gambar otomatis dikompres dan diubah ukurannya; tidak ada video autoplay berat (video ditanam dari Instagram/TikTok atau di-host ringan, baru dimuat saat diklik) |
| Mobile | Desain mobile-first; nyaman dibaca di layar 360 px |
| SEO dan share | Halaman dirender di server; title, description, dan gambar OG per halaman; sitemap.xml dan robots.txt menunjuk domain yang benar |
| Aksesibilitas | Kontras teks WCAG AA; alt text wajib di setiap foto (field wajib di admin); bisa dinavigasi dengan keyboard |
| Keamanan | Akun admin per orang (bukan akun bersama); akun dicabut saat serah terima |
| Biaya | Nol atau minimal: hosting dan CMS di paket gratis; biaya hanya untuk domain |
| Keberlanjutan | Konten bisa diekspor; dokumentasi serah terima tersedia |
| Bahasa | Indonesia saja; struktur kode siap ditambah bahasa lain nanti |

## 8. Aturan konten

- Teluk Harapan dan Payung-Payung ditampilkan **setara**: porsi teks, urutan bergantian, dan foto yang seimbang.
- Tidak ada konten tentang dinamika internal atau hubungan antartim dari tahun sebelumnya.
- Foto warga, terutama anak, hanya dipublikasikan dengan izin; wajah anak sebaiknya tidak menjadi fokus.
- Aset dari internet hanya yang lisensinya bebas, dicatat di `docs/LICENSES.md`.
- Gaya bahasa: Indonesia santai-sopan, kalimat pendek, tanpa campur bahasa Inggris yang tidak perlu.

## 9. Di luar cakupan

- Form kontak (diganti tautan WA dan email).
- Versi bahasa Inggris.
- Arsip tim tahun-tahun sebelumnya.
- Fitur donasi atau pembayaran online.
- Komentar pembaca dan akun pengunjung.
- Web game CERITUA (program Soshum, proyek terpisah; cukup ditautkan dari detail program).
- Profil desa (proker terpisah).

## 10. Checklist QA sebelum launch

- [ ] Semua tautan sosmed membuka akun tim yang benar.
- [ ] Domain, sitemap.xml, robots.txt, dan URL OG memakai domain yang sama dan aktif.
- [ ] Preview share dicek di WhatsApp, Instagram DM, dan LinkedIn.
- [ ] Lighthouse mobile ≥ 90 di Beranda, Program, dan satu detail jurnal.
- [ ] Tidak ada teks placeholder, kategori kosong, atau halaman kosong.
- [ ] Banner status sesuai fase.
- [ ] Dicoba di minimal 2 HP Android dan 1 iPhone dengan data seluler.
- [ ] Anggota non-coder berhasil membuat draft lewat admin.

## 11. Jadwal kasar

| Tahap | Isi | Waktu |
|---|---|---|
| Perencanaan | PRD, DESIGN.md, UI/UX, TECH-SPEC | Desember 2026 – Januari 2027 |
| Development V1 | Beranda, Maratua, Program, Tim, Mitra & Sponsor, admin | Menyesuaikan |
| Launch V1 | V1 penuh termasuk Beranda 3D | Sekitar **Februari 2027**. Sponsor tetap dihubungi awal Januari tanpa link website; link dikirim menyusul setelah launch |
| V2 | Jurnal, galeri, riwayat progress | Siap sebelum penerjunan **Jumat, 18 Juni 2027**; aktif selama KKN |
| Pasca-KKN | Hasil dan dampak, banner "KKN selesai", serah terima | Setelah penarikan (sekitar 7 Agustus 2027, 50 hari setelah penerjunan) |

Tanggal penerjunan dan penarikan bisa bergeser sedikit; jadwal sponsorship menyusul.

## 12. Keputusan dan pertanyaan terbuka

### Keputusan

- Launch bertahap: V1 sebelum KKN, V2 saat KKN.
- Pemilik konten: Divisi Humas dan Publikasi (subdivisi Publikasi) dan Divisi Media Kreatif (jurnal, galeri, editor); klaster (progress program). Admin teknis: tim IT website dari divisi mana pun. Tidak mencantumkan nama orang.
- Progress program: status + catatan bertanggal, tanpa persentase.
- Proposal sponsorship boleh diunduh publik.
- Sponsor mulai dihubungi awal Januari 2027. V1 penuh (dengan 3D) launch sekitar Februari 2027, tidak dibuat versi lite.
- Teknologi 3D: Three.js langsung (bukan React Three Fiber), modular dan terdokumentasi.
- Stack (Fase 5, detail di [TECH-SPEC.md](TECH-SPEC.md)): Next.js dan Payload 3 dalam satu aplikasi di Vercel Hobby, database Neon, foto Vercel Blob.
- Domain: ditunda, tidak dibahas dulu.
- Landing: ilustrasi lukisan 2.5D + shader (Three.js), tokoh penuntun penyu; ilustrasi AI generatif + kurasi Medkre (lihat DESIGN.md bagian 7).
- Beranda: storytelling 3D ala Lettra, 7 bab, visual campuran (3D + foto asli + elemen brand), dengan fallback tanpa 3D. Storytelling hanya di Beranda.
- Sosmed: Instagram dan TikTok @manguyungmaratua. Tidak ada YouTube.
- Jadwal KKN: penerjunan Jumat, 18 Juni 2027; penarikan sekitar 50 hari kemudian (sekitar 7 Agustus 2027).
- Fitur tambahan: Mitra & Sponsor, peta interaktif ramah HP, CTA sosmed tanpa form.
- Bahasa Indonesia saja.
- Diagram ditulis dengan Mermaid di dalam dokumen.

### Pertanyaan terbuka

1. Nomor WA kontak publik: menunggu izin Divisi Humas dan Publikasi.
