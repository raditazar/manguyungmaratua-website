# Alat gambar landing

Dua skrip Python (perlu `pillow` dan `numpy`) yang dipakai untuk menyiapkan `design/art/lapisan/`.

## key.py: hapus latar magenta/hijau jadi transparan

```
python key.py masukan.png keluaran.png [band] [lo] [proj] [choke] [spill]
```

- Warna latar (magenta atau hijau) dideteksi otomatis dari tepi gambar.
- Hanya piksel di tepi objek yang diubah. Bagian dalam objek tidak disentuh.
- `band` 0 = periksa seluruh gambar (bawaan untuk sebagian besar gambar). Isi 8 bila objek punya warna mirip latar di dalamnya.
- `lo` lebih kecil (10) untuk awan dan objek tipis yang tercampur warna latar.
- `proj` 0 untuk cahaya lembut (misalnya cahaya stetoskop).
- `choke` 1–2 untuk mengikis garis warna latar setipis 1–2 px di tepi.

## grade.py: samakan warna dan pencahayaan

```
python grade.py masukan.png keluaran.png R,G,B filter kabut kejenuhan [terang]
```

Nilai yang dipakai (Desember 2026):

| Bab | Objek | Warna | filter | kabut | kejenuhan | terang |
|---|---|---|---|---|---|---|
| 3 | 5 objek | 39,124,149 | 0.30 | 0.10 | 0.88 | 1 |
| 3 | penyu | 39,124,149 | 0.15 | 0.06 | 0.95 | 1 |
| 3 | terumbu jauh | 39,124,149 | 0.30 | 0.20 | 0.85 | 1 |
| 4 | terumbu | 50,146,166 | 0.35 | 0.12 | 0.85 | 1 |
| 4 | ikan | 50,146,166 | 0.30 | 0.12 | 0.90 | 1 |
| 4 | penyu | 50,146,166 | 0.15 | 0.06 | 0.95 | 1 |
| 7 | dermaga | 255,140,90 lalu kabut 70,62,105 | 0.35 | 0.15 | 0.90 | 0.60 |
| 7 | perahu | 255,140,90 lalu kabut 70,62,105 | 0.35 | 0.15 | 0.85 | 0.55 |
| 7 | penyu | 255,140,90 lalu kabut 70,62,105 | 0.20 | 0.15 | 0.90 | 0.85 |

`bab4-01-air` diterangkan per baris (atas, tengah, bawah) ke rata-rata `bab3-01` dan `bab5-01`, supaya Bab 3 → 4 → 5 makin terang bertahap.

Cahaya stetoskop `bab3-03d` diubah dari merah muda (sisa latar magenta) menjadi keemasan sebelum diberi warna Bab 3.

Penyu diberi warna air lebih ringan dari objek lain supaya cangkang cokelat madunya tetap menonjol. Penyu Bab 1, 2, 6 tanpa penyesuaian warna. Penyu Bab 7: 6 px baris paling bawah (garis air) dibuang karena tercampur magenta.

Gambar asli (latar warna) ada di `design/art/mentah/`.
