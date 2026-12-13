import { MathUtils } from 'three'
import { langkah, PAN_BELOK, PAN_PASIR, susurPantai } from '../camera/path'
import { tinggiPandang } from '../tata'
import type { lintasanPasir } from './jejak'

type Pantai = ReturnType<typeof lintasanPasir>
export const ARAH_PASIR = 0.09
export const KETUKAN_BELOK = 5

// Lengkungan berangkat dari arah jalan terakhir. Ujung kurva menghadap ke laut (-Z).
export function belokanPenyu(pantai: Pantai, u: number) {
  const geser = 0.68 * (1 - (1 - u) ** 3) + 0.27 * u
  const maju = 0.21 * u + 2.34 * u * u
  const arah = Math.atan2(0.21 + 4.68 * u, 0.27 + 2.04 * (1 - u) ** 2)
  return {
    x: pantai.x + pantai.panjang + geser,
    z: pantai.z - maju,
    arah: MathUtils.lerp(ARAH_PASIR, arah, langkah(u, 0, 0.12)),
    basah: langkah(maju, 0.93, 2.36),
  }
}

/** Posisi dihitung dalam meter, termasuk saat kamera menoleh ke dermaga. */
export function jalurPulang(
  pantai: Pantai,
  aspek: number,
  menujuAir: number,
  senja: number,
  waktu: number,
) {
  const tepi = belokanPenyu(pantai, menujuAir)
  if (tepi.basah === 0) return { ...tepi, y: pantai.y }
  const jarak = 60 + pantai.z - 2.55
  const xAkhir =
    12 + PAN_PASIR + PAN_BELOK + (aspek < 0.95 ? 0.25 : 0.365) * aspek * tinggiPandang(31)
  const lintang = (t: number) => susurPantai(aspek, t) + (xAkhir - tepi.x) * t * t
  const keLaut = (t: number) => jarak * t * (0.29 + 0.71 * t)
  const dx = lintang(senja),
    dz = keLaut(senja)
  const arahRenang = Math.atan2(keLaut(senja + 0.005) - dz, lintang(senja + 0.005) - dx)
  const permukaan = 0.034 + 0.021 * Math.sin(waktu * 1.62) + 0.009 * Math.sin(waktu * 2.65)
  return {
    x: tepi.x + dx,
    y: MathUtils.lerp(pantai.y, permukaan, tepi.basah),
    z: tepi.z - dz,
    arah: MathUtils.lerp(tepi.arah, arahRenang, langkah(senja, 0, 0.16)),
    basah: tepi.basah,
  }
}
