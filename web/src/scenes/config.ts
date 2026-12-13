import type { Klaster, KunciKampung, KunciMasalah } from '@/types/contract'

/*
 * Data adegan landing yang dipakai poster sekarang dan mesin Three.js nanti.
 * Kotak = [x, y, lebar, tinggi] dalam persen layar, diukur dari frame "Landing N Desktop" (1440 × 900)
 * dan "Landing N HP" (390 × 844) di page 08 design/manguyung.pen; posisi asalnya di catatan-landing bagian 1 dan 6.
 */
export type Kotak = [number, number, number, number]

export interface Lapisan {
  nama: string
  /** Lebar dan tinggi berkas 960 dan 1920 di public/landing. */
  ukuran: [number, number, number, number]
  d: Kotak
  /** Posisi HP; `null` berarti tidak tampil di HP. Tanpa nilai: sama dengan desktop. */
  m?: Kotak | null
  /** Latar dan strip selebar layar menutup kotaknya; objek transparan selalu utuh. */
  tutup?: boolean
  /** Derajat searah jarum jam. */
  putar?: number
  /** Lapisan yang memuat pin kampung Bab 2. */
  peta?: boolean
}

export interface AdeganBab {
  /** Warna rata-rata latar, tampil selama gambar dimuat. */
  warna: string
  lapisan: Lapisan[]
}

const PENUH: Kotak = [0, 0, 100, 100]

export const ADEGAN: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, AdeganBab> = {
  1: {
    warna: '#A5C9E0',
    lapisan: [
      { nama: 'bab1-01-langit', ukuran: [960, 540, 1920, 1080], d: PENUH, tutup: true },
      {
        nama: 'bab1-02-awan',
        ukuran: [960, 252, 1920, 504],
        d: [0, 15.6, 100, 42],
        m: [-142.3, 11.7, 384.6, 46.7],
        tutup: true,
      },
      {
        nama: 'bab1-03-pulau-jauh',
        ukuran: [854, 55, 1707, 110],
        d: [25, 43.7, 50, 5.1],
        m: [-121.3, 53.2, 342.1, 10.2],
      },
      { nama: 'bab1-04-laut', ukuran: [960, 540, 1920, 1080], d: [0, 45, 100, 55], tutup: true },
      {
        nama: 'bab1-06-penyu',
        ukuran: [554, 323, 1108, 646],
        d: [55, 66.2, 16, 14.9],
        m: [25.1, 66, 55.1, 14.8],
      },
    ],
  },
  2: {
    warna: '#35788C',
    lapisan: [
      {
        nama: 'bab2-02-pulau',
        ukuran: [960, 540, 1920, 1080],
        d: PENUH,
        m: [-150.5, -30.8, 455.9, 118.5],
        tutup: true,
        peta: true,
      },
      {
        nama: 'bab2-06-penyu-atas',
        ukuran: [489, 443, 978, 886],
        d: [62, 54.6, 10, 14.4],
        m: [73.3, 29.6, 23.1, 9.7],
      },
      {
        nama: 'bab2-05-awan-dekat',
        ukuran: [960, 540, 1920, 1080],
        d: [0, 5, 100, 90],
        m: [-123.1, 0, 384.6, 100],
        tutup: true,
      },
    ],
  },
  3: {
    warna: '#32798F',
    lapisan: [
      { nama: 'bab3-01-air-dalam', ukuran: [960, 540, 1920, 1080], d: PENUH, tutup: true },
      {
        nama: 'bab3-02-terumbu-jauh',
        ukuran: [960, 116, 1920, 231],
        d: [0, 75.7, 100, 19.3],
        m: [-142.3, 78.6, 384.6, 21.4],
        tutup: true,
      },
      {
        nama: 'bab3-03a-air',
        ukuran: [306, 428, 612, 856],
        d: [4, 27.6, 13, 29.1],
        m: [5.1, 30, 35.9, 23.2],
      },
      {
        nama: 'bab3-03b-sampah',
        ukuran: [512, 359, 1025, 718],
        d: [22, 42.8, 15, 16.8],
        m: [50, 31, 44.1, 14.2],
      },
      {
        nama: 'bab3-03c-pesisir',
        ukuran: [355, 458, 710, 916],
        d: [42, 24.8, 12, 24.8],
        m: [62.1, 47, 30, 17.9],
      },
      {
        nama: 'bab3-03d-sehat',
        ukuran: [628, 379, 1256, 758],
        d: [60, 45.6, 16, 15.4],
        m: [4.1, 50, 47.9, 13.4],
      },
      {
        nama: 'bab3-03e-usaha',
        ukuran: [440, 345, 879, 689],
        d: [80, 24.8, 15, 18.8],
        m: [55.1, 61, 37.9, 13.7],
      },
      {
        nama: 'bab3-05-penyu-samping',
        ukuran: [591, 345, 1181, 691],
        d: [28, 60.8, 21.7, 23.9],
        m: [-0.8, 72, 52.1, 16.6],
        putar: 10,
      },
    ],
  },
  4: {
    warna: '#3E8E9E',
    lapisan: [
      { nama: 'bab4-01-air', ukuran: [960, 540, 1920, 1080], d: PENUH, tutup: true },
      {
        nama: 'bab4-02-terumbu',
        ukuran: [960, 375, 1920, 749],
        d: [0, 32.6, 100, 62.4],
        m: [-142.3, 30.6, 384.6, 69.4],
        tutup: true,
      },
      {
        nama: 'bab4-04-ikan',
        ukuran: [770, 270, 1540, 539],
        d: [8, 21.2, 40, 22.4],
        m: [-20, 36, 100, 16.2],
      },
      {
        nama: 'bab4-05-penyu-naik',
        ukuran: [585, 404, 1169, 807],
        d: [60, 32, 22, 24.3],
        m: [35.1, 50, 60, 19.2],
      },
    ],
  },
  5: {
    warna: '#4AA2AE',
    lapisan: [
      { nama: 'bab5-01-air-dangkal', ukuran: [960, 540, 1920, 1080], d: PENUH, tutup: true },
      {
        nama: 'bab5-02-dasar-pasir',
        ukuran: [960, 229, 1920, 457],
        d: [0, 56.9, 100, 38.1],
        m: [-142.3, 57.7, 384.6, 42.3],
        tutup: true,
      },
      // Penyu Bab 5 memakai berkas Bab 4 (catatan-landing bagian 2).
      {
        nama: 'bab4-05-penyu-naik',
        ukuran: [585, 404, 1169, 807],
        d: [60, 27.6, 20, 22.1],
        m: [35.1, 45, 60, 19.2],
      },
    ],
  },
  6: {
    warna: '#C7DBE2',
    lapisan: [
      { nama: 'bab6-01-langit-pagi', ukuran: [960, 540, 1920, 1080], d: PENUH, tutup: true },
      {
        nama: 'bab6-02-laut-tepi',
        ukuran: [960, 317, 1920, 634],
        d: [0, 15.8, 100, 52.8],
        m: [-142.3, 12, 384.6, 58.6],
        tutup: true,
      },
      {
        nama: 'bab6-03-pantai',
        ukuran: [960, 291, 1920, 581],
        d: [0, 57.3, 100, 48.4],
        m: [-142.3, 58.2, 384.6, 53.8],
        tutup: true,
      },
      {
        nama: 'bab6-05-penyu-pasir',
        ukuran: [623, 350, 1246, 701],
        d: [50, 68, 15, 13.4],
        m: [30, 72, 50, 13],
      },
    ],
  },
  7: {
    warna: '#61637F',
    lapisan: [
      // Langit setinggi 60% layar supaya matahari tepat di cakrawala (catatan-landing bagian 2).
      {
        nama: 'bab7-01-langit-senja',
        ukuran: [960, 540, 1920, 1080],
        d: [0, 0, 100, 60],
        tutup: true,
      },
      {
        nama: 'bab7-02-laut-senja',
        ukuran: [960, 270, 1920, 541],
        d: [0, 54.5, 100, 45.5],
        m: [-142.3, 54.9, 384.6, 50.2],
        tutup: true,
      },
      {
        nama: 'bab7-03-dermaga',
        ukuran: [808, 261, 1615, 523],
        d: [0, 53.2, 84.1, 43.6],
        m: [-142.3, 53.5, 323.6, 48.4],
      },
      // Perahu bertumpuk dengan dermaga di layar potret, jadi tidak tampil di HP.
      { nama: 'bab7-04-perahu', ukuran: [730, 214, 1459, 428], d: [66, 79.7, 24, 11.2], m: null },
      {
        nama: 'bab7-05-penyu-pulang',
        ukuran: [528, 144, 1055, 287],
        d: [86, 59, 6, 2.7],
        m: [65.9, 55.4, 25.9, 3.3],
      },
    ],
  },
}

/** Pin kampung dalam persen gambar bab2-02-pulau (catatan-landing bagian 7). */
export const PIN_KAMPUNG: Record<KunciKampung, [number, number]> = {
  telukHarapan: [38.5, 44.4],
  payungPayung: [47.2, 71.3],
}

/** Kata Bab 3 di dekat objeknya: [x, y] persen layar desktop dan HP. */
export const KATA_MASALAH: Record<KunciMasalah, { d: [number, number]; m: [number, number] }> = {
  air: { d: [17.7, 48.9], m: [5, 26.5] },
  sampah: { d: [37.5, 47], m: [56, 27.5] },
  pesisir: { d: [45.1, 50.2], m: [64, 43.5] },
  sehat: { d: [76.7, 51.3], m: [6, 46.5] },
  usaha: { d: [84.7, 44.2], m: [64, 57.5] },
}

/** Cahaya klaster Bab 4: [x, y, diameter] persen lebar dan tinggi layar, diameter dari lebar layar. */
export const CAHAYA_KLASTER: Record<
  Klaster,
  { d: [number, number, number]; m: [number, number, number] }
> = {
  saintek: { d: [52.8, 18.9, 20.8], m: [6.2, 49.8, 43.6] },
  soshum: { d: [72.9, 27.8, 19.4], m: [50.3, 52.1, 41] },
  agro: { d: [54.9, 52.2, 20.8], m: [10.3, 68.7, 41] },
  medika: { d: [75.7, 60, 17.4], m: [52.6, 71.1, 38.5] },
  multidisipliner: { d: [66.7, 48.9, 12.5], m: [35.9, 64.6, 28.2] },
}

/* ---------- Adegan 3D (6.5b): angka dari prototype/landing/kamera.html ---------- */

export type Gerak = 'awan' | 'melayang' | 'penyu' | 'putar'

/** Potongan penyu bersirip (catatan-landing bagian 10): kotak dan titik putar dalam pecahan gambar penyu utuh. */
export interface Sirip {
  badan: Kotak
  dekat: { kotak: Kotak; titik: [number, number] }
  jauh: { kotak: Kotak; titik: [number, number] }
  /** 1 menghadap ke kiri, -1 menghadap ke kanan. */
  arah: 1 | -1
}

export interface Ruang {
  /** Jarak dari kamera bab dalam satuan dunia; makin kecil makin dekat. */
  z: number
  gerak?: Gerak
  sirip?: Sirip
  /** Latar layar penuh: dipasang sebagai scene.background supaya tepinya tidak pernah terlihat. */
  latar?: boolean
}

/** Kedalaman dan gerak per lapisan Bab 1 sampai 3. Posisi diam tetap dari ADEGAN, jadi sama dengan poster. */
export const RUANG: Record<string, Ruang> = {
  'bab1-01-langit': { z: 0, latar: true },
  'bab1-02-awan': { z: 70, gerak: 'awan' },
  'bab1-03-pulau-jauh': { z: 45 },
  'bab1-04-laut': { z: 30 },
  'bab1-06-penyu': {
    z: 14,
    gerak: 'penyu',
    sirip: {
      badan: [0, 0, 1, 0.7392],
      dekat: { kotak: [0.2734, 0.4133, 0.2921, 0.5867], titik: [0.3488, 0.4729] },
      jauh: { kotak: [0.1631, 0.3757, 0.1077, 0.4387], titik: [0.2244, 0.3934] },
      arah: 1,
    },
  },
  'bab2-02-pulau': { z: 40 },
  'bab2-06-penyu-atas': { z: 39, gerak: 'putar' },
  'bab2-05-awan-dekat': { z: 16, gerak: 'awan' },
  'bab3-01-air-dalam': { z: 0, latar: true },
  'bab3-02-terumbu-jauh': { z: 45 },
  'bab3-03a-air': { z: 26, gerak: 'melayang' },
  'bab3-03b-sampah': { z: 22, gerak: 'melayang' },
  'bab3-03c-pesisir': { z: 30, gerak: 'melayang' },
  'bab3-03d-sehat': { z: 24, gerak: 'melayang' },
  'bab3-03e-usaha': { z: 28, gerak: 'melayang' },
  'bab3-05-penyu-samping': {
    z: 18,
    gerak: 'penyu',
    sirip: {
      badan: [0, 0, 1, 0.7394],
      dekat: { kotak: [0.4347, 0.425, 0.286, 0.5667], titik: [0.6445, 0.5088] },
      jauh: { kotak: [0.731, 0.393, 0.101, 0.4219], titik: [0.7896, 0.4261] },
      arah: -1,
    },
  },
}

/** Objek Bab 3 tempat kata menempel. */
export const OBJEK_MASALAH: Record<KunciMasalah, string> = {
  air: 'bab3-03a-air',
  sampah: 'bab3-03b-sampah',
  pesisir: 'bab3-03c-pesisir',
  sehat: 'bab3-03d-sehat',
  usaha: 'bab3-03e-usaha',
}

export const FOV = 50

/** Pose kamera per bab di dunia: posisi dan sudut [pitch] dalam derajat. Bab 2 memandang lurus ke bawah. */
export const POSE: [number, number, number, number][] = [
  [0, 0, 0, 0],
  [0, 400, -300, -90],
  [0, 330, -300, 0],
]

/** Permukaan laut Bab 2: kamera Bab 2 di y 400, pulau 40 satuan di bawahnya. */
export const LAUT = 360
export const WARNA_LAUT_LEPAS = '#296282'

/** Lintasan menyelam Bab 2 ke 3: [x, y, z, pitch derajat]. */
export const JALUR_MENYELAM: [number, number, number, number][] = [
  [0, 400, -300, -90],
  [0, LAUT + 6, -300, -90],
  [0, LAUT - 4, -300, -80],
  [0, LAUT - 22, -298, -30],
  [0, 330, -300, 0],
]

/** Panjang segmen pindah dalam persen tinggi layar (svh). Segmen diam diukur dari tinggi bagian bab di DOM. */
export const PANJANG_PINDAH = { awan: 130, menyelam: 150 }

/** Kamera maju pelan selama bab diam (satuan dunia sepanjang segmen). */
export const MAJU_DIAM = 4

/** Transisi Bab 1 ke 2 (DESIGN.md 7.3): pecahan segmen pindah dan bentuk awan. Disetel lewat ?studio. */
export const TR = {
  tutup: 0.2,
  ganti: 0.5,
  buka: 0.86,
  majuA: 8,
  naikA: 2,
  tinggiB: 24,
  putarB: 12,
  zoom: 2.4,
  tepi: 0.14,
  skala: 2.2,
}

/** Gerak idle (DESIGN.md 7.3). Satuan: detik, derajat, atau pecahan lebar/tinggi pandang. Disetel lewat ?studio. */
export const IDLE = {
  susulScroll: 9,
  napas: { geser: 0.006, putar: 0.3, siklus: [9, 11, 10] as [number, number, number] },
  parallax: 0.012,
  melayang: {
    tinggi: [0.006, 0.012] as [number, number],
    siklus: [4, 7] as [number, number],
    miring: 2,
  },
  awan: { geser: 0.02, siklus: 46 },
  sirip: { sudut: 15, jauh: 0.7, kayuh: 2.8 },
  riak: { maks: 8, umur: 1.6, kuat: 0.018, cepat: 0.32 },
}

/** Jumlah partikel [laptop, HP]. */
export const PARTIKEL = {
  kilau: [140, 70],
  plankton: [180, 90],
  gelembung: [45, 22],
  tembus: [60, 30],
}

/** Bila 3D belum siap dalam waktu ini, landing tetap memakai poster. */
export const BATAS_PEMUAT_MS = 8000
/** Fallback ke poster bila rata-rata FPS di bawah ambang selama jendela uji pertama. */
export const UJI_FPS = { ambang: 30, lamaMs: 2000 }
