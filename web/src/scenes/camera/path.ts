import { CatmullRomCurve3, Euler, MathUtils, Quaternion, Vector3 } from 'three'

import { JALUR_MENYELAM, MAJU_DIAM, POSE, TR } from '../config'

/** Garis waktu scroll Bab 1 sampai 3: diam, pindah (awan), diam, pindah (menyelam), diam. */
export const SEGMEN = [
  { jenis: 'diam', bab: 0 },
  { jenis: 'pindah', bab: 0 },
  { jenis: 'diam', bab: 1 },
  { jenis: 'pindah', bab: 1 },
  { jenis: 'diam', bab: 2 },
] as const

const arah = (pitch: number) =>
  new Quaternion().setFromEuler(new Euler(MathUtils.degToRad(pitch), 0, 0, 'YXZ'))
const posisi = ([x, y, z]: number[]) => new Vector3(x, y, z)

export const POSE_BAB = POSE.map((p) => ({ p: posisi(p), r: arah(p[3]) }))
const JALUR = JALUR_MENYELAM.map((p) => ({ p: posisi(p), r: arah(p[3]) }))
const KURVA = new CatmullRomCurve3(JALUR.map((k) => k.p))

const halus = (t: number) => MathUtils.smoothstep(t, 0, 1)
const lentur = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export interface Cerita {
  k: number
  jenis: 'diam' | 'pindah'
  bab: number
  u: number
  p: Vector3
  r: Quaternion
  /** Bab (0, 1, 2) yang perlu digambar. */
  aktif: number[]
  /** Awan penutup 0 (terbuka) sampai 1 (tertutup penuh). */
  tutup: number
  zoom: number
  putar: number
}

const MAJU = new Vector3()

/** Kamera dan bab aktif dari posisi scroll saja (s = indeks segmen + kemajuan di dalamnya). */
export function cerita(s: number): Cerita {
  const k = Math.min(SEGMEN.length - 1, Math.max(0, Math.floor(s)))
  const u = MathUtils.clamp(s - k, 0, 1)
  const { jenis, bab } = SEGMEN[k]
  const c: Cerita = {
    k,
    jenis,
    bab,
    u,
    p: new Vector3(),
    r: new Quaternion(),
    aktif: [bab],
    tutup: 0,
    zoom: 0,
    putar: 0,
  }

  if (jenis === 'diam') {
    c.p.copy(POSE_BAB[bab].p)
    c.r.copy(POSE_BAB[bab].r)
    c.p.add(
      MAJU.set(0, 0, -1)
        .applyQuaternion(c.r)
        .multiplyScalar(u * MAJU_DIAM),
    )
  } else if (bab === 0) {
    // Awan penutup: Bab 1 maju sedikit, layar tertutup, adegan berganti, awan membuka ke Bab 2 yang turun dari atas.
    c.zoom = u * TR.zoom
    if (u < TR.ganti) {
      const e = halus(u / TR.ganti)
      c.p.copy(POSE_BAB[0].p).add(MAJU.set(0, TR.naikA * e, -TR.majuA * e))
      c.r.copy(POSE_BAB[0].r)
      c.tutup = halus((u - TR.tutup) / (TR.ganti - TR.tutup))
    } else {
      const b = (u - TR.ganti) / (1 - TR.ganti)
      const e = 1 - (1 - b) ** 3
      c.p.copy(POSE_BAB[1].p).add(MAJU.set(0, TR.tinggiB * (1 - e), 0))
      c.r.copy(POSE_BAB[1].r)
      c.putar = MathUtils.degToRad(TR.putarB) * (1 - e)
      c.aktif = [1]
      c.tutup = 1 - halus((u - TR.ganti) / (TR.buka - TR.ganti))
    }
  } else {
    // Menyelam menembus permukaan lewat jalur kamera.
    const t = lentur(u)
    const n = JALUR.length - 1
    const f = Math.min(n - 1e-6, t * n)
    const i = Math.floor(f)
    KURVA.getPoint(t, c.p)
    c.r.copy(JALUR[i].r).slerp(JALUR[i + 1].r, halus(f - i))
    c.aktif = [1, 2]
  }
  return c
}
