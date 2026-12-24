# Lisensi dan sumber aset

Setiap aset dari luar tim dicatat di sini: sumber, lisensi, dan kewajibannya.

## Data peta

| Aset | Sumber | Lisensi | Kewajiban |
|---|---|---|---|
| `design/art/acuan/maratua-*.png` (garis pantai Maratua dan posisi kampung) | OpenStreetMap (garis pantai lewat Overpass API, koordinat kampung lewat Nominatim) | Open Database License (ODbL) 1.0 | Cantumkan atribusi "© kontributor OpenStreetMap" dengan tautan ke https://www.openstreetmap.org/copyright di website (misalnya footer atau halaman Maratua), selama gambar atau peta turunannya dipakai. |

Ilustrasi `bab2-02-pulau` digambar mengikuti sketsa OSM di atas, jadi atribusi OSM tetap berlaku untuk ilustrasi tersebut.

## Ilustrasi landing (AI)

| Aset | Alat | Paket | Aturan pemakaian |
|---|---|---|---|
| `bab*-*.png` (lapisan landing) | `[nama alat, diisi Media Kreatif]` | `[paket]` | `[ringkasan syarat publikasi dari alat tersebut]` |

## Foto langkah "Cara ke Maratua"

| Aset | Sumber | Lisensi | Kewajiban |
|---|---|---|---|
| `web/src/components/maratua/foto/bandara.jpg` | [Kalimarau Airport Apron View](https://commons.wikimedia.org/wiki/File:Kalimarau_Airport_Apron_View.webp), Direktorat Jenderal Perhubungan Udara, dipotong | Domain publik (karya Pemerintah Indonesia, menurut Wikimedia Commons) | Tidak ada |
| `web/src/components/maratua/foto/dermaga.jpg` | [Dermaga Tanjung Redeb](https://commons.wikimedia.org/wiki/File:Dermaga_Tanjung_Redeb.jpg), Kenhad75 | CC0 | Tidak ada |

Halaman tidak menampilkan kredit foto. Foto pengganti harus domain publik, CC0, atau milik tim; foto CC BY wajib menampilkan kredit.

## Font

| Font | Sumber | Lisensi |
|---|---|---|
| Poppins | Google Fonts | SIL Open Font License 1.1 |
| Fraunces (pengganti sementara font judul) | Google Fonts | SIL Open Font License 1.1 |
| Reikna, Mistical Spring | `[menyusul]` | `[lisensi web belum dikonfirmasi]` |

## Perangkat lunak

Dipakai di aplikasi `web/` (Fase 6). Semua berlisensi open source dan boleh dipakai untuk proyek ini.

| Paket | Lisensi |
|---|---|
| Next.js | MIT |
| Payload | MIT |
| Three.js | MIT |
| React | MIT |
| sharp (pengolah gambar Payload) | Apache 2.0 |
| Lenis (scroll halus) | MIT |
