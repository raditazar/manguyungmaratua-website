# Delivery Gate 011: Landing 3D Bab 4 sampai 7, 6.5c dan 6.5d (14 Desember 2026)

Lingkup: kode yang dibangun pemilik proyek di `c618e62` (transisi dan Bab 4–7) dan `e6b5281` (uji kamera dan pantai), digabung di `main` lewat `ded1850`. Gate ini hanya audit; kode landing tidak diubah.
- `web/src/scenes/`: `mesin.ts`, `config.ts` (timeline `ALUR`), `camera/path.ts`, `penyu.ts`, `bab1.ts` sampai `bab7.ts`, `lapisan.ts`, `loader/assets.ts`, `effects/` (`selam`, `pulang`, `jejak`, `ikan`, `airDermaga`, `objek`, `partikel`, `riak`). `effects/kata.ts` dan `effects/penutup.ts` dihapus.
- `web/src/components/landing/`: `interaksi.ts` (baru), `Panggung.tsx`, `Landing.tsx`, dan CSS-nya.
- `web/public/landing/transisi/`: delapan gambar transisi, 960 dan 1920.
- `web/tests/landing/kamera.test.ts` dan `pantai.test.ts`.

Desain mesin berubah dari 6.5b. Segmen scroll yang diukur dari DOM (`data-segmen` diam dan `.sela` pindah) di gate-010 diganti satu timeline `ALUR` dalam tinggi layar, dengan panggung setinggi `(1 + ALUR.akhir) × 100svh` untuk ketujuh bab. gate-010 tidak diubah karena gate adalah catatan sejarah. Uraian desain baru ada di DEV-PLAN bagian 6.5 ("Keputusan 6.5c/d") dan TECH-SPEC 9.

Mode: POST (audit setelah merge).

**Block 1: Hard Gate**
- **R-02 PASS:** 0 em dash di baris tambahan `git diff af5f022 ded1850 -- web/src`.
- **R-03 PASS:** build produksi lokal, Chromium dengan GPU, `/` mode 3D di 1440 × 900 dan 375 × 812 (DPR 2).
  - Di ketujuh bab, `scrollWidth - innerWidth` adalah -15 (lebar scrollbar) di 1440 dan 0 di 375.
  - Uji e2e `tautan.spec.ts` mengecek overflow `/`, `/maratua`, `/program`, `/tim`, dan `/mitra` di 375 dan 1440: lulus.
- **R-24 PASS:** navbar tidak berubah.
- **R-25 WARN (kontras):** perkiraan dari tangkapan layar 3D, putih terhadap lukisan di bawahnya, tanpa menghitung bayangan teks:
  - Bab 4 isi: median 7,20, terburuk 5,89 (desktop); 8,15 dan 7,39 (HP).
  - Bab 7 kalimat: median 5,83, terburuk 5,45 (desktop); **4,50 dan 4,21 (HP)**.
  - Label klaster Bab 4 (misalnya "Pertanian, kehutanan, dan perikanan"): **median 3,66, terburuk 3,37**, di atas cahaya klaster yang terang.
  - Label "Mitra dan sponsor" Bab 7: di atas 10.
  - Teks yang di bawah 4,5 memakai bayangan gelap, yang membantu keterbacaan tetapi tidak dihitung WCAG. Dicatat untuk keputusan pemilik proyek; tidak diubah di gate ini.
- **R-26, R-35 PASS:** Playwright mode headed, build produksi, data seed contoh.
  - Scroll ke tengah setiap bab: hanya bab itu yang terlihat (opacity 1, yang lain 0 dan `inert`), `data-bab` dan indikator `aria-current="step"` sesuai (01 Maratua sampai 07 Bersama), di desktop dan HP.
  - Kartu klaster Bab 4: tautan cahaya difokus lalu Enter membuka profil (`data-detail="saintek"`, `aria-expanded="true"`), fokus pindah ke "Tutup profil". Escape menutup dan fokus kembali ke tautan cahaya.
  - Pratinjau program Bab 5: Enter pada kartu membuka `<dialog>` modal (`:modal`); Escape menutup dan fokus kembali ke kartu.
  - Tombol "Jeda gerak" dengan Space berubah menjadi "Lanjutkan gerak".
  - "Lewati cerita" menuju `/program` (PRD B8) dan tersembunyi (`display: none`) di Bab 7.
  - Console: 0 galat di kedua ukuran.
- **R-27 PASS:** pemuat, batas 8 detik, dan fallback FPS tidak berubah dari gate-010. Versi poster (`reducedMotion: reduce`) menampilkan ketujuh judul bab tanpa kanvas, dan daftar kartu kampung, masalah, dan klaster tampil (uji e2e `beranda.spec.ts`).
- **R-32 PASS:** pin, kata, cahaya klaster, kartu program, Jeda gerak, dan Lewati cerita bisa dipakai dengan keyboard (lihat R-26).
- **R-33 PASS:** semua perubahan di sumber.

**Block 2: Purpose-Gate**
- **R-19 PASS:** gerak baru punya alasan cerita: penyu menemani pembaca dari laut sampai pulang, bekas sirip di pasir menandai jejak tim (Bab 6), ombak dan perahu di dermaga menutup cerita (Bab 7). Transisi menyambung bab lewat benda penghubung, tanpa fade.
- **R-10, R-13 PASS:** tidak ada kaca atau glow baru di antarmuka. Cahaya klaster Bab 4 adalah bagian adegan (penanda klaster), bukan hiasan tombol.

**Block 3: Liveliness**
- Dial MOTION 3 kini terpenuhi untuk ketujuh bab.
- Motif identitas: satu penyu yang sama di setiap bab.

**Block 4: Craftsmanship**
- **Ukuran:** chunk Three.js dan kode bab 159 KB gzip (anggaran TECH-SPEC 9: 250 KB), dimuat lewat `import()` saat peramban senggang. JS awal `/` 200 KB gzip, tanpa Three.js. `grep theatre .next/static` kosong.
- **FPS laptop** (rata-rata `requestAnimationFrame` 2 detik di tengah setiap bab, GPU terintegrasi):
  - desktop 1440: 111, 48, 81, 97, 108, 120, dan 86 untuk Bab 1 sampai 7;
  - HP 375 (DPR 2): 144, 55, 103, 133, 144, 143, dan 126.
  - Bab 2 (atol) paling berat, tetapi masih di atas ambang 30.
- **Lighthouse:** mode 3D tidak diukur di CI (DEV-PLAN bagian 6.6). Di lab lokal tanpa GPU, mode 3D mendapat performa 0,55–0,59 (TBT 1,6–2,8 detik selama tekstur dan adegan disiapkan).

**Uji dan build**
- `pnpm test`: 101/101 lulus (sebelum 6.6a).
- `pnpm lint`, `pnpm typecheck`, dan prettier lulus.
- `pnpm build` lulus.
- Audit jejak AI bersih untuk `af5f022..ded1850`: tidak ada trailer dan tidak ada komentar yang menyebut AI.

**Catatan terbuka**
- Uji di HP asli (kelas menengah, data seluler) belum dilakukan. Ini tugas pemilik proyek di URL pratinjau dan wajib sebelum 6.6b. Batas jalur kritis DEV-PLAN: 31 Januari 2027.
- Kontras label klaster Bab 4 dan kalimat Bab 7 di HP (R-25).
- Di desktop, "Teluk Harapan dan Payung-Payung" pada isi Bab 5 terpotong di tanda hubung ("Payung-" lalu "Payung.") di lebar 1440.
- Logo mitra Bab 7 masih "Logo contoh" dari seed; logo asli masuk di 6.6b.
