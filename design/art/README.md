# Aset ilustrasi landing

Gambar lukisan untuk beranda (cerita scroll 7 bab). Resep gaya dan prompt ada di `STYLE-PROMPT.md`.

| Folder | Isi | Di Git |
|---|---|---|
| `lapisan/bab1` … `bab7` | Lapisan final per bab. Objek sudah transparan (PNG dengan alpha), latar penuh apa adanya. Warna Bab 3, 4, 7 sudah diseragamkan. | Ya |
| `acuan/` | Gambar acuan: lembar karakter penyu, sketsa garis pulau dari OpenStreetMap, gambar induk Bab 1. | Ya |
| `alat/` | Skrip Python untuk hapus latar dan menyamakan warna, beserta takaran yang dipakai. | Ya |
| `mentah/` | Hasil generator asli dengan latar magenta atau hijau. Sumber kalau lapisan perlu dibuat ulang. | Tidak, di Drive KKN: [tautan diisi] |
| `uji/` | Gambar uji tumpuk. | Tidak |

## Nama file

`babN-NN-nama.png`, nomor mengikuti tabel di `STYLE-PROMPT.md`. Nomor yang hilang (misalnya `bab1-05`) memang tidak dipakai lagi.

## Mengganti satu lapisan

1. Buat gambar baru dengan prompt di `STYLE-PROMPT.md`, latar magenta (atau hijau untuk objek putih, perak, merah muda, ungu, senja).
2. Simpan aslinya di `mentah/babN/` dengan nama yang sama, unggah juga ke Drive.
3. Hapus latar: `python alat/key.py mentah/babN/file.png lapisan/babN/file.png 0`.
4. Bila objek Bab 3, 4, atau 7: samakan warna dengan `alat/grade.py` memakai takaran di `alat/README.md`.
5. Cek di atas latar gelap dan terang, lalu uji tumpuk dengan bab itu.

## Lisensi

Bentuk pulau Bab 2 mengikuti data OpenStreetMap (ODbL), wajib atribusi. Lihat `docs/LICENSES.md`.
