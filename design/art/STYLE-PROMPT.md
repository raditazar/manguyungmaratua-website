# Panduan membuat gambar landing Manguyung Maratua

Untuk Divisi Media Kreatif. Dokumen ini menjelaskan gambar apa saja yang perlu dibuat untuk halaman Beranda, dan cara membuatnya dengan image generator (AI) supaya semua gambar terlihat satu gaya.

Contoh tata letak tiap bab ada di pen.dev, file `design/manguyung.pen`, page "08 Landing Storyboard". Kotak warna berlabel di sana ("01 Langit", "03 Pulau jauh", dst.) adalah gambar yang perlu dibuat dari daftar ini.

## 1. Gambaran singkat

Beranda adalah cerita yang bergerak saat di-scroll. Setiap layar (bab) tersusun dari beberapa **lapisan** gambar yang ditumpuk, seperti panggung boneka kertas: langit paling belakang, lalu awan, pulau, laut, dan penyu paling depan. Saat di-scroll, lapisan belakang bergerak lebih lambat daripada lapisan depan, jadi terasa ada kedalaman.

Karena itu setiap lapisan dibuat sebagai **gambar terpisah**, bukan satu gambar utuh.

## 2. Cara pakai (langkah demi langkah)

1. **Pilih satu alat** image generator dan pakai alat yang sama untuk semua gambar. Catat nama alat dan paketnya di `docs/LICENSES.md`, dan pastikan hasilnya boleh dipakai untuk publikasi.
2. **Buka daftar gambar** di bagian 4. Kerjakan per bab, dari atas ke bawah.
3. **Susun prompt:** salin **prompt dasar** (bagian 3), lalu tempel **tambahan prompt** dari baris gambar yang sedang dibuat di bagian 4. Contoh untuk langit bab 1:

   ```
   soft painterly illustration, gentle visible brush strokes, warm daylight from the top left,
   tropical atoll in East Kalimantan Indonesia, calm and hopeful mood, bright natural colors,
   no text, no logo, no watermark, no recognizable faces,
   wide clear blue sky fading to white near the horizon, small soft sun in the upper left, nothing else
   ```

4. **Buat 3–4 variasi**, pilih yang paling cocok dengan gambar lain di bab yang sama.
5. **Hapus latar belakang** untuk gambar bertanda "Latar: transparan". Kebanyakan generator tidak bisa langsung membuat latar transparan, jadi gambar dibuat di atas latar satu warna yang kontras (prompt sudah memintanya), lalu latarnya dihapus dengan alat hapus latar (Canva, Photoshop, atau sejenisnya). Latar magenta untuk sebagian besar gambar; latar hijau terang untuk benda putih, perak, merah muda, atau ungu (awan, ikan perak, karang, warna senja). Jangan pakai latar putih untuk benda putih, karena tidak bisa dipisahkan. Gambar bertanda "Latar: penuh" tidak perlu dihapus latarnya.

   Cara membersihkan pinggiran (Photopea atau Photoshop): hapus latar dengan Select → Color Range, lalu sisa warna latar di tepi dihilangkan dengan Hue/Saturation pada kanal **Magentas** (untuk latar magenta) atau **Greens** (untuk latar hijau), Saturation diturunkan penuh. Jangan pakai penghapus latar otomatis untuk benda tipis (awan, akar, buih), karena hasilnya kasar. Cahaya, debu, dan percikan di sekitar benda sebaiknya dihapus dan dibuat lewat kode.
6. **Rapikan:** samakan warna dengan gambar lain di bab itu, dan hapus detail aneh (tangan, tulisan, bentuk rusak).
7. **Simpan** dengan nama file di kolom "Nama file", format PNG.
8. **Cek checklist** di bagian 6, lalu kumpulkan semua file di folder Drive yang disepakati dengan tim web, lalu kabari mereka. Tim web yang mengecilkan ukuran file dan memasangnya.

Gambar bertanda **"Dibuat kode"** tidak perlu digambar. Tim web membuatnya langsung di kode (riak air, gelembung, kilau, cahaya).

### Cara yang disarankan: satu gambar induk per bab

Lapisan yang dibuat satu per satu sering beda gaya. Cara yang lebih konsisten:

1. **Buat gambar induk** satu bab utuh (semua isi bab dalam satu gambar), misalnya "langit cerah, laut toska, pulau di cakrawala, penyu di bawah permukaan". Pilih yang terbaik dan perbesar ke 2560 px (fitur upscale).
2. **Gambar induk Bab 1 jadi acuan gaya resmi.** Untuk bab lain, lampirkan gambar induk Bab 1 dan tulis di awal prompt: `Use the attached image as the style reference: same painterly brush strokes, same colors, same light.`
3. **Potong lapisan dari gambar induk:** pisahkan penyu, pulau, dan awan ke file masing-masing (alat hapus latar atau seleksi objek). Bagian yang jadi bolong (misalnya langit di belakang pulau) diisi dengan fitur isi otomatis (Generative Fill di Photoshop, Magic Eraser di Canva, atau sejenisnya).
4. **Buat baru hanya bila perlu**, misalnya lapisan yang tidak bisa dipotong dengan rapi. Lampirkan gambar induk sebagai acuan, lalu pakai tambahan prompt dari tabel dengan kalimat `Create ONLY this element as a separate layer. No sky, no sea, no other objects.`
5. **Gambar induk juga jadi poster** bab itu (bagian 5).

Yang tidak perlu dan sebaiknya tidak dilampirkan ke generator:
- Screenshot storyboard pen.dev: berisi tombol dan teks, generator bisa ikut menggambarnya.
- Screenshot situs atau video referensi milik orang lain: kita tidak meniru gaya karya orang lain.
- Kalimat "untuk website" atau "lanjutkan gambar sebelumnya": tidak membantu dan bisa membuat generator menambah tampilan situs. Lebih jelas melampirkan gambar induk.

## 3. Prompt dasar (sama untuk semua gambar)

Salin apa adanya, jangan diubah, supaya semua gambar satu gaya:

```
soft painterly illustration, gentle visible brush strokes, warm daylight from the top left,
tropical atoll in East Kalimantan Indonesia, calm and hopeful mood, bright natural colors,
no text, no logo, no watermark, no recognizable faces,
```

Aturan gaya:
- **Penyu (tokoh penuntun):** satu karakter yang sama di semua bab, lihat bagian "Karakter penyu" di bawah. Semua pose dibuat dari `acuan/penyu-karakter.png`, bukan dari penyu lain.
- Lukisan lembut, bukan foto, bukan kartun tebal, bukan 3D mengilap.
- Warna mengikuti palet website: biru langit, toska laut, pasir krem, hijau hutan, dan jingga senja di bab 7. Hindari ungu atau biru neon.
- Jangan menulis nama seniman atau studio di prompt.
- Bentuk atol, rumah panggung, dan dermaga dicocokkan dengan foto Maratua di Drive.

### Karakter penyu

Desain final (Desember 2026), dipilih karena paling menonjol di semua latar (ukur beda warna terhadap latar tiap bab: cokelat madu tertinggi, toska tenggelam di laut):
- Cangkang cokelat madu keemasan, tepi cokelat tua, garis tepi lembut cokelat tua di seluruh badan.
- Lempeng besar sederhana (lima di tengah), dipisahkan garis krem terang.
- Kepala dan sirip krem pasir dengan bercak sisik toska sebagai aksen; perut krem.
- Mata agak besar, gelap, satu titik cahaya; wajah tenang, tanpa senyum atau alis.
- Lukisan sederhana dengan sapuan kuas, bukan realistis, bukan kartun datar.
- Dibuat dengan cahaya siang netral. Warna air atau senja tiap bab ditambahkan setelah latar dihapus dengan `alat/grade.py` (takaran di `alat/README.md`).

**Lembar karakter** (`acuan/penyu-karakter.png`). Lampirkan `bab4-01-air.png` sebagai acuan kuas saja, jangan lampirkan penyu lain:

```
Use the attached image only as reference for the painterly brush style.
Bold stylized painterly illustration: simple strong shapes, clear graphic silhouette, gentle visible brush strokes, a soft dark brown outline around the whole turtle, not realistic, not a flat cartoon, no fine scales, no small plates, no skin texture details.
no text, no logo, no watermark, no labels,
Create ONLY a character design sheet of one sea turtle character, shown three times side by side with clear empty space between them: view from directly above, view from the side, and front three-quarter view.
Turtle design: rounded heart-shaped shell in warm golden honey brown with a darker chocolate brown rim around the edge; the shell has only a few large simple plates: five big plates in a row down the center and four big plates on each side, separated by thick bright cream lines, high contrast between the honey brown plates and the cream lines.
Head and flippers warm sandy cream with a few large simple bright teal patches as an accent color; light warm cream belly.
Slightly large friendly dark eyes with one small white highlight, calm gentle face, no smile, no eyebrows, no human expression; natural turtle proportions, slightly rounded and soft.
Even soft daylight from the upper left, natural colors, not tinted by water.
All three views are exactly the same turtle with exactly the same shell pattern.
No water, no shadow, no ground, no bubbles, no other animals, no people.
Plain solid magenta background, wide 16:9.
```

**Pose per bab.** Lampirkan `acuan/penyu-karakter.png` (wajib) dan latar bab itu sebagai acuan kuas. Awali setiap prompt pose dengan blok ini, lalu tambahkan bagian pose dari tabel bab:

```
Use the attached character sheet: exactly the same turtle character, same warm honey brown shell with darker chocolate brown rim and soft brown outline, same large plates separated by cream lines, same sandy cream head and flippers with teal scale patches, same slightly large friendly dark eyes. Use the other attached image only for the brush style.
Bold stylized painterly illustration, simple strong shapes, gentle visible brush strokes, not realistic, not a flat cartoon, no dark black outlines.
no text, no logo, no watermark,
Even soft daylight from the upper left, natural colors, not tinted by water.
```

Tolak hasil yang warna cangkangnya bergeser (hijau atau oranye), garis tepinya hilang, atau siripnya kembali realistis. Jajarkan keenam pose sebelum dipakai.

## 4. Daftar gambar per bab

Kolom **Gerak** untuk tim web (kecepatan lapisan saat di-scroll). Media Kreatif boleh mengabaikannya.
Ukuran: lapisan "penuh layar" lebar 2560 px; objek kecil (penyu, botol) cukup 1024 px.

### Bab 1: Hook (langit di atas laut, biru langit)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab1-01-langit.png | Langit biru muda ke putih, matahari kecil kiri atas | Penuh | `wide clear blue sky fading to white near the horizon, small soft sun in the upper left, nothing else` | 0.1 |
| bab1-02-awan.png | Awan tipis memanjang | Transparan | `a few thin long soft white clouds, on plain solid bright green background` | 0.2 |
| bab1-03-pulau-jauh.png | Siluet atol tipis di cakrawala | Transparan | `thin distant green island silhouette on the horizon, very small, on plain solid magenta background` | 0.3 |
| bab1-04-laut.png | Permukaan laut biru-toska, tampak dari samping | Penuh | `calm turquoise to deep blue sea surface seen from the side, gentle waves, sunlight sparkles` | 0.5 |
| bab1-06-penyu.png | Penyu dekat permukaan, tampak serong dari atas | Transparan | Blok awal penyu + `Create ONLY the turtle swimming calmly, seen from above at an angle, head facing left, front flippers spread in a slow stroke. The turtle is complete and centered with empty space around it. No water, no splash, no shadow, no bubbles. Plain solid magenta background, wide 16:9.` Acuan kuas: `bab1-04-laut.png`. Bayangan dan riak dibuat kode. | 0.7 |
| (kilau air) | Kilau matahari di laut | Dibuat kode | – | – |

### Bab 2: Kenalan Maratua (atol dari udara, toska)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab2-02-pulau.png | Maratua tampak atas, lengkap dengan laut di sekelilingnya dan dua kampung di posisi sebenarnya | Penuh | Lampirkan `design/art/acuan/maratua-sketsa-kampung.png` (garis pantai dari OpenStreetMap, dua titik merah = kampung). `Create ONLY an aerial view of this island exactly following the attached outline sketch: a thin boomerang shaped island, white sand edge, green forest, bright turquoise lagoon inside the curve, deep blue ocean around it. At each red dot, paint a small cluster of wooden stilt houses by the water, both clusters the same size and detail. No labels, no dots, no text.` | 0.3 |
| bab2-05-awan-dekat.png | Awan tipis dekat kamera | Transparan | `thin wispy white clouds seen from above, semi transparent, on plain solid bright green background` | 0.8 |
| bab2-06-penyu-atas.png | Penyu tampak lurus dari atas | Transparan | Blok awal penyu + `Create ONLY the turtle swimming, seen from directly above, head facing up-left, all four flippers spread, the whole shell pattern clearly visible. The turtle is complete and centered with empty space around it. No water, no shadow, no bubbles. Plain solid magenta background, wide 16:9.` Acuan kuas: `bab2-02-pulau.png`. | 0.6 |

Lapisan laut terpisah dan kampung terpisah tidak dipakai lagi: kampung yang ditempel terpisah terlihat seperti stiker dan posisinya mudah salah. Kampung digambar langsung di pulau. Teluk Harapan di pesisir barat bagian tengah, Payung-Payung di barat daya dekat teluk kecil (sumber posisi: OpenStreetMap). Penyu disembunyikan saat kamera masih tinggi dan muncul saat kamera turun.

### Bab 3: Laut kami (bawah laut, biru dalam)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab3-01-air-dalam.png | Bawah laut biru tua, cahaya samar dari atas | Penuh | `underwater view, deep blue water, soft light rays from the surface above, nothing else` | 0.1 |
| bab3-02-terumbu-jauh.png | Siluet karang di bawah | Transparan | `distant coral reef silhouettes, dark blue green, on plain solid magenta background` | 0.3 |
| bab3-03a-air.png | Tandon air hujan melayang (Air, Airlindung) | Transparan | `one object floating underwater as a symbol of clean water: a simple plastic rainwater tank with a small tap, on plain solid magenta background`. Tetesan air dibuat kode. | 0.5 |
| bab3-03b-sampah.png | Botol plastik terbungkus kantong plastik (Sampah, Pilah Bahari) | Transparan | `a crushed plastic water bottle with a blue cap, wrapped loosely in a crumpled plastic shopping bag. The bottle and the bag are frosted and opaque, milky white with a soft blue tint, not transparent, not see-through, no dark outlines, on plain solid bright green background` | 0.5 |
| bab3-03c-pesisir.png | Gumpalan tanah dengan bibit pohon pantai dan akar (Pesisir, Jaga Pesisir) | Transparan | `a clump of coastal soil held together by roots with a young coastal tree sapling growing on top, on plain solid magenta background`. Tanpa debu pasir (sulit dihapus latarnya). | 0.5 |
| bab3-03d-sehat.png | Stetoskop dengan cahaya hangat (Sehat, Cekatan) | Transparan | `a simple stethoscope gently coiled in a loose curve, no red cross symbol, no medical cross of any kind, no hands, on plain solid magenta background`. Cahaya berdenyut dibuat kode. Lambang palang merah dilindungi UU No. 1 Tahun 2018, jangan dipakai. | 0.5 |
| bab3-03e-usaha.png | Keranjang anyaman berisi ikan asin, rumput laut kering, kemasan kertas polos (Usaha, Ragam Rasa Bahari) | Transparan | `a small round woven rattan basket holding a few dried salted fish, a bundle of dried seaweed, and two or three small plain kraft paper pouches tied with string, no labels, no money, on plain solid magenta background` | 0.5 |
| bab3-05-penyu-samping.png | Penyu berenang, tampak samping | Transparan | Blok awal penyu + `Create ONLY the turtle swimming underwater, seen from the side, gently diving downward to the right at a slight angle, front flippers stretched in a slow calm stroke, back flippers relaxed. The turtle is complete and centered with empty space around it. No water, no bubbles, no light rays. Plain solid magenta background, wide 16:9.` Acuan kuas: `bab3-01-air-dalam.png`. Hasil yang dipakai berenang datar; kesan menyelam dari kode (miring sekitar 10°). | 0.6 |
| (gelembung, cahaya air, tetesan, cahaya stetoskop) | Partikel gelembung, kaustik, efek cahaya | Dibuat kode | – | – |

Semua prompt objek Bab 3 diawali `Create ONLY one object floating underwater as a symbol of ...` dan diakhiri `colors gently tinted by the deep blue water. The object is complete and centered with empty space around it. No sea, no water background, no bubbles, no fish, no turtle, no people.` Lampirkan `bab3-01-air-dalam.png` dan objek Bab 3 yang sudah jadi.

**Warna bawah air:** objek hasil generator biasanya masih berwarna "darat". Setelah latar dihapus, beri kelima objek warna air Bab 3 dengan `alat/grade.py` (takaran di `alat/README.md`). Penyu diberi takaran lebih ringan supaya cangkangnya tetap menonjol. Tanpa Python, pakai Photopea: Image → Adjustments → Photo Filter biru `#1E5A80` sekitar 30%, Saturation -12; nilai sama untuk semua objek.

### Bab 4: Siapa kami (terumbu, biru dengan cahaya warna klaster)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab4-01-air.png | Bawah laut biru sedang, lebih terang dari Bab 3, tengah tenang | Penuh | `underwater view a little closer to the surface than the reference: medium ocean blue, clearly lighter than the reference, soft light rays at the top fading before the middle, the middle calm and even as quiet empty space, nothing else`. Bila hasilnya masih lebih gelap dari `bab3-01`, terangkan dengan Curves. | 0.1 |
| bab4-02-terumbu.png | Terumbu karang dekat, tinggi di kiri dan kanan, rendah di tengah | Transparan | `coral reef seen up close from the side as a wide band along the bottom, taller on the left and right edges and low in the middle, coral colors warm orange, soft coral pink, lilac purple, soft yellow and teal blue, not neon, no green coral, no green plants, on plain solid bright green background` | 0.3 |
| bab4-04-ikan.png | Kawanan sekitar 20 ikan perak kecil dengan celah, semua ke kanan | Transparan | `a small loose school of about twenty little silver fish, seen from the side, all swimming to the right, small gaps between them, no fine scales, no pink or green reflections, on plain solid bright green background` | 0.6 |
| bab4-05-penyu-naik.png | Penyu berenang naik serong ke kanan atas | Transparan | Blok awal penyu + `Create ONLY the turtle swimming upward to the right at a gentle diagonal angle, seen from the side and slightly from below, front flippers raised in a strong slow stroke, rising toward the surface, hopeful. The turtle is complete and centered with empty space around it. No water, no bubbles, no light rays. Plain solid magenta background, wide 16:9.` Acuan kuas: `bab4-01-air.png`. | 0.6 |
| (cahaya klaster) | Empat cahaya: biru, kuning-oranye, hijau, merah muda | Dibuat kode | – | – |

### Bab 5: Yang kami kerjakan (perairan dangkal, toska terang)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab5-01-air-dangkal.png | Air dangkal toska terang, permukaan terlihat dari bawah, tengah tenang | Penuh | `shallow water just below the surface: bright clear ocean turquoise, much lighter and warmer than the reference, the rippling surface seen from below at the top, the middle calm and even as quiet empty space, nothing else` | 0.1 |
| bab5-02-dasar-pasir.png | Dasar pasir keemasan pucat, naik ke kanan, sedikit rumput laut | Transparan | `shallow sandy sea floor as a wide band along the bottom, pale golden sand with gentle ripples, a few small patches of seagrass, low on the left and rising gently toward the right, on plain solid magenta background`. Kerang merah muda ikut terhapus saat membersihkan magenta: lindungi dengan seleksi. | 0.3 |
| bab5-03-penyu.png | Penyu naik ke arah pantai | Transparan | Pakai ulang `bab4-05-penyu-naik.png` | 0.6 |

Kartu program di bab ini dibuat tim web, bukan gambar.

### Bab 6: Perjalanan (pantai, pasir)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab6-01-langit-pagi.png | Langit pagi biru pucat ke krem-peach | Penuh | `calm early morning sky: pale soft blue at the top, fading to very light warm cream and soft peach near the bottom edge, a little paler and warmer than the reference, no sun disc, no horizon line, nothing else` | 0.1 |
| bab6-02-laut-tepi.png | Pita laut: horizon lurus di atas, buih ombak di bawah | Transparan | `calm shallow sea near the shore as a wide band across the image, deeper blue at the top edge becoming bright turquoise near the shore, ending at the bottom in a soft wavy line of gentle waves with soft white foam, everything above and below empty, on plain solid magenta background` | 0.3 |
| bab6-03-pantai.png | Pantai pasir lebar dan kosong, pasir basah di tepi atas | Transparan | `wide empty sandy beach seen from above at a gentle angle, filling the lower two thirds, smooth pale golden sand, the top edge a soft wavy band of darker wet sand, no footprints, no tracks, no shells, no objects, the upper third empty, on plain solid magenta background` | 0.4 |
| bab6-05-penyu-pasir.png | Penyu merayap di pasir, cangkang terlihat dari atas | Transparan | Blok awal penyu + `Create ONLY the turtle crawling slowly on land, seen from above at a 45 degree angle so the whole top of the shell is visible, heading to the right, belly low and flat on the ground, front flippers pressed flat on the ground and pushing forward, head low and slightly raised. Dry shell. Not swimming, no floating, no raised flippers. The turtle is complete and centered with empty space around it. No sand, no ground, no shadow, no tracks. Plain solid magenta background, wide 16:9.` Acuan kuas: `bab6-03-pantai.png`. | 0.5 |
| (jejak penyu, bayangan penyu) | Jejak yang jadi garis waktu, bayangan kontak | Dibuat kode | – | – |

### Bab 7: Bersama kami (dermaga senja, jingga)

| Nama file | Isi | Latar | Tambahan prompt | Gerak |
|---|---|---|---|---|
| bab7-01-langit-senja.png | Langit biru keunguan di atas, jingga keemasan di dekat horizon, matahari rendah di kanan | Penuh | `calm sunset sky: deep dusky blue-violet at the top, fading through muted rose to warm orange and golden glow near the bottom edge, a low soft sun on the right close to the bottom edge, the upper half calm, even and fairly dark, nothing else`. Ganti "daylight from the top left" di prompt dasar menjadi "sunset light from the right". Bagian atas harus cukup gelap untuk teks putih. | 0.1 |
| bab7-02-laut-senja.png | Laut senja di bawah horizon, jalur pantulan matahari di kanan | Transparan | `calm sea at sunset seen from the shore, filling the lower part below a straight horizon placed a little below the middle, deep blue-violet water, a golden orange path of sun reflection on the right side, darker toward the bottom, everything above the horizon empty, on plain solid bright green background` | 0.2 |
| bab7-03-dermaga.png | Dermaga kayu dari kiri bawah serong ke horizon kanan, lampu tidak menyala | Transparan | `long simple wooden jetty on thin posts, starting large in the lower left corner and stretching diagonally toward the right side of the horizon, three or four wooden lamp posts, lamps unlit, warm dark wood with orange rim light from the right, in the lower half only, no signs, no flags, on plain solid bright green background`. Cahaya lampu dibuat kode. Bila kayunya terlalu terang, gelapkan dengan Curves dan beri Photo Filter jingga. | 0.4 |
| bab7-04-perahu.png | Satu perahu nelayan kayu kecil tertambat | Transparan | Lampirkan foto perahu warga Maratua dari Drive bila ada. `one small narrow traditional wooden fishing boat floating still, faded white and soft blue paint, a loose mooring rope from the bow, empty inside, clean straight waterline, no water, no engine, no flags, no people, no green paint, on plain solid bright green background`. Samakan warnanya dengan dermaga (gelapkan, beri jingga). | 0.5 |
| bab7-05-penyu-pulang.png | Penyu di permukaan air berenang menjauh | Transparan | Blok awal penyu + `Create ONLY the turtle swimming at the sea surface, seen from behind at a three-quarter angle from a low viewpoint, calmly swimming away toward the right into the distance, as if going home to the sea. Only the top of the shell and the head are above a clean straight waterline, everything below the waterline is cut off and empty. The turtle is complete and centered with empty space around it. No water, no ripples, no reflection, no splash. Plain solid magenta background, wide 16:9.` Acuan kuas: `bab7-02-laut-senja.png`. Warna senja ditambahkan dengan `alat/grade.py`; riak dibuat kode. | 0.5 |

## 4b. Gambar transisi (kamera tanpa fade)

Landing tidak berganti bab dengan memudar. Kamera bergerak terus, dan di antara bab ada gambar penghubung yang dilewati kamera. Simpan mentah di `mentah/transisi/`, hasil bersih di `lapisan/transisi/`. Aturan umum sama dengan bagian 4: latar hijau untuk objek putih atau biru muda, magenta untuk objek lain, gambar penuh tanpa latar.

| File | Transisi | Isi dan pemakaian | Latar | Status |
|---|---|---|---|---|
| transisi-awan-tembus.png | 1 ke 2 | Gumpalan awan tebal yang ditembus kamera saat naik | Transparan | Selesai |
| transisi-laut-atas.png | 1 ke 2, 2 ke 3 | Laut lepas dari atas, diulang di sekitar atol supaya tepi gambar pulau tidak terlihat. Sudah dibuat menyambung dan disamakan warnanya (rata-rata #296282) lewat kode | Penuh | Selesai |
| transisi-penyu-menyelam.png | 2 ke 3 | Penyu dilihat dari atas, ikut turun bersama kamera. Kode memiringkan dan mengecilkannya | Transparan | Selesai |
| transisi-permukaan-bawah.png | 2 ke 3 | Permukaan laut dilihat dari bawah, tepat setelah kamera menembus air | Penuh | Selesai |
| transisi-kolom-air.png | 3 ke 4 ke 5 | Satu kolom air dari dalam (bawah) ke dangkal (atas); kamera naik di dalamnya. Resolusi 850 × 1512, sebaiknya dibuat ulang lebih besar bila alat mampu | Penuh | Selesai |
| transisi-karang-dekat.png | 3 ke 4 | Karang di tepi kiri dan kanan yang lewat dekat kamera. Diwarnai seperti terumbu Bab 4 | Transparan | Selesai |
| transisi-garis-air.png | 5 ke 6 | Setengah bawah air, setengah di atas air; kamera naik menembus garis air | Penuh | Selesai |
| transisi-buih-dekat.png | 5 ke 6 | Buih dan cipratan di depan kamera saat keluar dari air | Transparan | Selesai |
| transisi-laut-strip.png | 6 ke 7 | Laut dari pantai, horizon di tepi atas, bisa diulang ke samping. Dibuat 16:9 (2688 × 1512), lalu tepi kanan dan kiri disambung lewat kode (silang 430 px), hasil 2258 × 1512 | Penuh | Selesai |
| transisi-pasir-strip.png | 6 ke 7 | Pasir dan garis buih di depan, bisa diulang ke samping. Dibuat 16:9 di atas latar hijau. Latar dihapus dengan `key.py`, sisa hijau di air tipis dekat buih diubah jadi toska, lalu dicerminkan ke samping supaya garis buih menyambung (5376 × 822) | Transparan | Selesai |

Transisi 6 ke 7 disusun dari lapisan, bukan satu panorama: langit dibuat dari `bab6-01-langit-pagi` yang disambung ke `bab7-01-langit-senja`, laut dan pasir memakai dua strip di atas, dan warna senja ditambahkan bertahap oleh kode saat kamera bergeser ke kanan. Cara ini dipilih karena alat AI tidak bisa memperluas kanvas, dan lapisan memberi parallax yang tidak bisa diberikan panorama tunggal. Kedua strip digambar dalam cahaya siang netral.

Prompt dua strip (alat hanya bisa 16:9, jadi kedua gambar dibuat 16:9 dan dijadikan strip oleh kode):

```
Use the attached image (bab6-02-laut-tepi.png) only as reference for the painting style and the sea colors.
soft painterly illustration, gentle visible brush strokes, even neutral daylight, bright natural colors,
no text, no logo, no watermark,
A long horizontal strip of calm tropical sea seen from a low height on the beach: a perfectly straight horizon line exactly along the top edge, turquoise water becoming deeper blue toward the horizon, gentle rows of small waves running parallel to the horizon, small white wave crests spread evenly across the whole width, no light reflections and no sun glare, evenly lit from left to right.
No sky, no land, no sand, no boats, no people, no turtle.
The left and right edges must continue seamlessly when placed side by side. Full frame painting, wide 21:9 (or 16:9).
```

```
Use the attached image (bab6-03-pantai.png) only as reference for the painting style and the sand colors.
soft painterly illustration, gentle visible brush strokes, even neutral daylight, bright natural colors,
no text, no logo, no watermark,
Create ONLY a long horizontal strip of beach foreground seen from a low height: a wavy line of white sea foam and a thin band of wet shiny sand running horizontally across the whole width in the upper part, and wide cream sand with soft painterly ripples below it filling down to the bottom edge, a few small shells and pebbles spread evenly, evenly lit from left to right, no shadows of objects.
Above the foam line: plain solid bright green background. No sea, no sky, no plants, no footprints, no people, no turtle.
The left and right edges must continue seamlessly when placed side by side. Wide 21:9 (or 16:9).
```

## 4c. Gambar untuk gerak idle (usulan 12 Desember 2026, belum dikerjakan)

Beranda akan tetap bergerak pelan walau tidak di-scroll: penyu mengayun sirip, ikan berenang, burung melintas (`docs/DESIGN.md` 7.3). Satu gambar utuh hanya bisa digoyang sebagai satu kesatuan, jadi terlihat seperti stiker. Untuk itu beberapa gambar perlu dipecah jadi bagian yang bisa digerakkan sendiri. Daftar dan prioritasnya ada di `docs/catatan-landing.md` bagian 9. Kerjakan setelah keputusannya disetujui.

**Aturan pemotongan (penyu dan ikan).** Bagian dipotong dari gambar yang sudah ada di `lapisan/`, bukan dibuat ulang, supaya gaya dan warnanya tetap sama.
1. Buka file asli (2688 × 1512) di Photopea atau Photoshop. Jangan ubah ukuran kanvas, jangan menggeser, memutar, atau mengecilkan apa pun.
2. Duplikat layer sebanyak jumlah bagian. Di setiap salinan, hapus semua kecuali satu bagian.
3. Simpan setiap bagian sebagai PNG transparan **berukuran kanvas penuh 2688 × 1512**, di posisi aslinya. Dengan begitu tim web tinggal menumpuknya dan semua bagian pas.
4. Nama file: nama asli ditambah nama bagian (tabel di bawah). Kiri dan kanan menurut layar, bukan menurut penyu.

**Penyu sirip terpisah.** Bab 1 dan Bab 3 sudah diuji-potong lewat kode pada 12 Desember 2026 (hanya dua sirip depan, lihat `docs/catatan-landing.md` bagian 10). Pemotongan manual di bawah dipakai bila hasil kode kurang rapi, atau untuk bab lain. Sirip belakang boleh tetap menempel di badan.

| File asli | Bagian yang dipisah | Nama file |
|---|---|---|
| `bab1-06-penyu.png` | Badan (kepala, cangkang, ekor), sirip depan kiri, sirip depan kanan, sirip belakang kiri, sirip belakang kanan | `bab1-06-penyu-badan.png`, `bab1-06-penyu-sirip-depan-kiri.png`, `-sirip-depan-kanan.png`, `-sirip-belakang-kiri.png`, `-sirip-belakang-kanan.png` |
| `bab3-05-penyu-samping.png` | Badan, lalu hanya sirip yang terlihat (tampak samping biasanya dua atau tiga) | `bab3-05-penyu-samping-badan.png`, `bab3-05-penyu-samping-sirip-....png` (nama sirip seperti baris di atas) |

Cara memotong sirip:
- Potong di pangkal sirip, sedikit masuk ke bawah tepi cangkang. Pangkal yang agak panjang mencegah celah saat sirip diayun.
- Di file badan, bagian yang tadinya tertutup sirip (pangkal sirip) diisi dengan Generative Fill, Content-Aware Fill, atau clone, supaya tidak bolong saat sirip bergerak.
- Catat dalam pesan saat menyerahkan: sirip mana yang di depan badan (menutupi cangkang) dan mana yang di belakang badan.
- Titik sendi tidak perlu ditandai; tim web mengambilnya dari pangkal potongan.

**Ikan terpisah.** Buka `bab4-04-ikan.png`, pecah kawanan menjadi 4 sampai 6 kelompok kecil (1 sampai 4 ikan per kelompok) tanpa mengubah posisi. Semua ikan harus masuk ke salah satu kelompok. Simpan sebagai `bab4-04-ikan-1.png` sampai `bab4-04-ikan-6.png`, masing-masing kanvas penuh.

**Burung Bab 1 (gambar baru).** Prompt dasar (bagian 3), lalu tambahan prompt di bawah. Lampirkan gambar induk Bab 1 (atau `bab1-01-langit.png`) sebagai acuan kuas.

```
Create ONLY three small seabirds side by side in one row with wide empty space between them: exactly the same bird three times, the same size, in three wing positions from left to right: wings raised up, wings level, wings pushed down.
Simple soft painterly shapes, white body with soft grey wing tips, seen from below and slightly from the side, flying to the right.
No sky, no clouds, no sea, no shadow.
Plain solid bright green background, wide 16:9.
```

Hapus latar seperti gambar lain (latar hijau karena burung putih), simpan sebagai `bab1-07-burung.png` dengan ketiga pose dalam satu file. Tim web yang memotong ketiga pose dan menganimasikannya.

## 5. Gambar poster (versi tanpa animasi)

Untuk HP lemah dan koneksi lambat, setiap bab juga perlu **satu gambar utuh**: tumpuk semua lapisan bab itu di Canva/Photoshop sesuai contoh di pen.dev, lalu simpan.
- HP: 1080×1920 px, nama `poster-bab{n}-hp.png`
- Desktop: 1920×1080 px, nama `poster-bab{n}-desktop.png`

Gambar "dibuat kode" boleh dilewati di poster.

## 6. Checklist sebelum diserahkan

- [ ] Semua gambar satu gaya (warna, sapuan kuas, arah cahaya).
- [ ] Tidak ada tulisan, logo, watermark, atau wajah orang yang dikenali.
- [ ] Gambar bertanda transparan sudah dihapus latarnya.
- [ ] Atol, rumah, dan dermaga mirip Maratua (dibandingkan dengan foto Drive).
- [ ] Kampung Teluk Harapan dan Payung-Payung digambar setara.
- [ ] Nama file sesuai daftar.
- [ ] Nama alat dan aturan lisensinya dicatat di `docs/LICENSES.md`.
