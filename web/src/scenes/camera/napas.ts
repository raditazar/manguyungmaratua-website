import { MathUtils, Vector2, Vector3, type PerspectiveCamera } from 'three'

import { IDLE } from '../config'
import { tinggiPandang } from '../tata'

const DUA_PI = Math.PI * 2
const KANAN = new Vector3()
const ATAS = new Vector3()

/**
 * Kamera bernapas dan parallax kursor (DESIGN.md 7.3 lapisan A), di atas pose dari scroll.
 * Peredaman berbasis waktu, jadi terasa sama di 60 dan 144 fps. `kuat` 0..1 menaikkan napas pelan setelah
 * kanvas menggantikan poster, supaya pergantiannya tidak terlihat.
 */
export function buatNapas() {
  const kursor = new Vector2()
  const halus = new Vector2()

  return {
    kursor,
    terapkan(cam: PerspectiveCamera, t: number, dt: number, kuat: number) {
      halus.lerp(kursor, 1 - Math.exp(-dt * 3))
      const lebar = tinggiPandang(20) * cam.aspect * kuat
      const geser = IDLE.napas.geser * lebar
      const [s1, s2, s3] = IDLE.napas.siklus
      KANAN.set(1, 0, 0).applyQuaternion(cam.quaternion)
      ATAS.set(0, 1, 0).applyQuaternion(cam.quaternion)
      cam.position.addScaledVector(
        KANAN,
        Math.sin((t * DUA_PI) / s1) * geser + halus.x * IDLE.parallax * lebar,
      )
      cam.position.addScaledVector(
        ATAS,
        Math.sin((t * DUA_PI) / s2 + 1) * geser * 0.6 + halus.y * IDLE.parallax * lebar * 0.6,
      )
      cam.rotateZ(MathUtils.degToRad(IDLE.napas.putar) * kuat * Math.sin((t * DUA_PI) / s3 + 2))
    },
  }
}
