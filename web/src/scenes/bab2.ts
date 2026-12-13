import { Color, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry } from 'three'

import { PIN_KAMPUNG, WARNA_LAUT_LEPAS } from './config'
import { susunLapisan, type Bab, type Konteks } from './lapisan'
import type { KunciKampung } from '@/types/contract'

/** Bab 2: atol dari udara di atas laut lepas, dua pin kampung yang menempel pada gambar pulau. */
export function buildBab(ctx: Konteks): Bab {
  const bab = susunLapisan(2, ctx)
  const pulau = bab.lapisan.get('bab2-02-pulau')

  // Laut lepas di bawah pulau, supaya tepi gambar tidak terlihat saat kamera miring (catatan-landing bagian 6).
  const laut = new Mesh(
    new PlaneGeometry(3000, 3000),
    new MeshBasicMaterial({ color: new Color(WARNA_LAUT_LEPAS) }),
  )
  laut.position.z = -(pulau?.z ?? 40) - 0.5
  laut.renderOrder = -100
  bab.grup.add(laut)

  if (pulau) {
    const { w, h } = pulau.persegi
    for (const [kunci, [px, py]] of Object.entries(PIN_KAMPUNG) as [
      KunciKampung,
      [number, number],
    ][]) {
      const el = ctx.panggung.querySelector<HTMLElement>(`[data-pin="${kunci}"]`)
      if (!el) continue
      const titik = new Object3D()
      titik.position.set(-w / 2 + (px / 100) * w, h / 2 - (py / 100) * h, 0)
      pulau.obj.add(titik)
      bab.jangkar.push({ el, titik, pusat: false })
    }
  }
  return bab
}
