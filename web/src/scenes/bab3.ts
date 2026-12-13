import { Mesh, Object3D, type CanvasTexture, type MeshBasicMaterial } from 'three'

import { KATA_MASALAH, OBJEK_MASALAH, PARTIKEL } from './config'
import { kataTekstur } from './effects/kata'
import { awanPartikel } from './effects/partikel'
import { susunLapisan, type Bab, type Konteks } from './lapisan'
import { tinggiPandang } from './tata'
import { URUTAN_MASALAH } from '@/types/contract'

/** Kata selalu sedikit di depan objeknya dan di atas lapisan mana pun. */
const DEPAN = 0.5

/** Bab 3: air dalam (latar layar), terumbu, lima objek melayang dengan katanya, penyu bersirip, plankton, gelembung. */
export function buildBab(ctx: Konteks): Bab {
  const bab = susunLapisan(3, ctx)
  const n = ctx.hp ? 1 : 0
  bab.grup.add(
    awanPartikel(
      {
        jumlah: PARTIKEL.plankton[n],
        z: [12, 44],
        ukuran: [1.5, 3.5],
        cepat: [0.004, 0.012],
        warna: '#CFF6F0',
        opasitas: 0.45,
        urutan: -13,
      },
      ctx.p.aspek,
      ctx.uWaktu,
      ctx.px,
    ),
    awanPartikel(
      {
        jumlah: PARTIKEL.gelembung[n],
        z: [10, 40],
        ukuran: [4, 11],
        cepat: [0.03, 0.07],
        warna: '#FFFFFF',
        opasitas: 0.7,
        urutan: -11,
        cincin: true,
      },
      ctx.p.aspek,
      ctx.uWaktu,
      ctx.px,
    ),
  )

  const tekstur: CanvasTexture[] = []
  for (const k of URUTAN_MASALAH) {
    const objek = bab.lapisan.get(OBJEK_MASALAH[k])
    const el = ctx.panggung.querySelector<HTMLElement>(`[data-kata="${k}"]`)
    if (!objek || !el) continue
    const z = objek.z - DEPAN
    const vh = tinggiPandang(z)
    const vw = vh * ctx.p.aspek
    // Di layar potret kata berada di bawah gradasi gelap judul, jadi tautan HTML tetap tampil sendiri
    // di atasnya dan mesin hanya menggeser letaknya; teksturnya tidak dibuat.
    const { bidang, lebarPx, tinggiPx } = ctx.p.potret
      ? { bidang: new Object3D(), lebarPx: el.offsetWidth, tinggiPx: el.offsetHeight }
      : kataTekstur(el, Math.min(devicePixelRatio, 2) * 2)
    const w = (lebarPx / ctx.p.lebar) * vw
    const h = (tinggiPx / ctx.p.tinggi) * vh
    const [x, y] = ctx.p.potret ? KATA_MASALAH[k].m : KATA_MASALAH[k].d
    if (bidang instanceof Mesh) bidang.scale.setScalar(w)
    // Kata menempel pada objek, jadi ikut melayang; posisinya dihitung relatif terhadap posisi diam objek.
    bidang.position.set(
      -vw / 2 + (x / 100) * vw + w / 2 - objek.obj.position.x,
      vh / 2 - (y / 100) * vh - h / 2 - objek.obj.position.y,
      DEPAN,
    )
    bidang.renderOrder = 10
    objek.obj.add(bidang)
    if (bidang instanceof Mesh)
      tekstur.push((bidang.material as MeshBasicMaterial).map as CanvasTexture)
    bab.jangkar.push({ el, titik: bidang, pusat: true })
  }

  const buangLapisan = bab.buang
  bab.buang = () => {
    buangLapisan()
    for (const t of tekstur) t.dispose()
  }
  return bab
}
