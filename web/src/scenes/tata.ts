import { FOV, type Kotak, type Lapisan } from './config'

/** Ukuran layar saat ini. Potret mengikuti media query poster `(max-aspect-ratio: 3/4)`. */
export interface Pandang {
  lebar: number
  tinggi: number
  aspek: number
  potret: boolean
}

export const pandang = (lebar: number, tinggi: number): Pandang => ({
  lebar,
  tinggi,
  aspek: lebar / tinggi,
  potret: lebar / tinggi <= 3 / 4,
})

const TAN = Math.tan((FOV / 2) * (Math.PI / 180))

/** Tinggi pandang dunia pada jarak z dari kamera. */
export const tinggiPandang = (z: number) => 2 * z * TAN

/** Persegi di dunia (pusat dan ukuran) pada jarak z, plus potongan UV untuk lapisan yang menutup kotaknya. */
export interface Persegi {
  x: number
  y: number
  w: number
  h: number
  /** [offset x, offset y, repeat x, repeat y] untuk tekstur. */
  uv?: [number, number, number, number]
}

/** Kotak lapisan untuk layar ini; `null` bila lapisan tidak tampil (perahu Bab 7 di HP). */
export function kotakLapisan(l: Lapisan, p: Pandang): Kotak | null {
  if (!p.potret) return l.d
  return l.m === undefined ? l.d : l.m
}

/** Kotak persen layar ke dunia pada jarak z. */
export function kotakDunia([x, y, w, h]: Kotak, z: number, p: Pandang): Persegi {
  const vh = tinggiPandang(z)
  const vw = vh * p.aspek
  const bw = (w / 100) * vw
  const bh = (h / 100) * vh
  return { x: -vw / 2 + (x / 100) * vw + bw / 2, y: vh / 2 - (y / 100) * vh - bh / 2, w: bw, h: bh }
}

/** Sama dengan `object-fit: contain`: gambar utuh di tengah kotak. */
export function muatUtuh(k: Persegi, aspekGambar: number): Persegi {
  const w = k.w / k.h > aspekGambar ? k.h * aspekGambar : k.w
  return { x: k.x, y: k.y, w, h: w / aspekGambar }
}

/**
 * Sama dengan `object-fit: cover; object-position: top`, lalu bidang dilebarkan `sisa` ke kiri, kanan,
 * dan bawah (tekstur dicerminkan di luar gambar) supaya tepinya tidak terlihat saat kamera bernapas.
 * Tepi atas tidak dilebarkan karena terlihat (cakrawala laut, batas awan).
 */
export function muatTutup(k: Persegi, aspekGambar: number, sisa = 0.03): Persegi {
  let [ox, oy, rx, ry] = [0, 0, 1, 1]
  if (k.w / k.h > aspekGambar) {
    ry = k.h / (k.w / aspekGambar)
    oy = 1 - ry
  } else {
    rx = k.w / (k.h * aspekGambar)
    ox = (1 - rx) / 2
  }
  return {
    x: k.x,
    y: k.y - (k.h * sisa) / 2,
    w: k.w * (1 + 2 * sisa),
    h: k.h * (1 + sisa),
    uv: [ox - rx * sisa, oy - ry * sisa, rx * (1 + 2 * sisa), ry * (1 + sisa)],
  }
}

/** Bingkai 16:9 yang menutup kotak di tengahnya, seperti `.bingkaiPeta` poster Bab 2. */
export function bingkaiPeta(k: Persegi): Persegi {
  const w = k.w / k.h > 16 / 9 ? k.w : (k.h * 16) / 9
  return { x: k.x, y: k.y, w, h: (w * 9) / 16 }
}

/** Potongan tekstur latar layar penuh (cover, rata atas) untuk scene.background. */
export function potongLatar(
  aspekLayar: number,
  aspekGambar: number,
): [number, number, number, number] {
  if (aspekLayar > aspekGambar) {
    const ry = aspekGambar / aspekLayar
    return [0, 1 - ry, 1, ry]
  }
  const rx = aspekLayar / aspekGambar
  return [(1 - rx) / 2, 0, rx, 1]
}
