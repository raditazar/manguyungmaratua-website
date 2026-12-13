import { describe, expect, it } from 'vitest'
import {
  DirectionalLight,
  InstancedMesh,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Texture,
  Vector3,
  Frustum,
  Matrix4,
} from 'three'
import { buatPantai } from '@/scenes/bab6'
import { buatDermaga } from '@/scenes/bab7'
import { buatJalur } from '@/scenes/camera/path'
import { ALUR, FOV } from '@/scenes/config'
import { buatJejak, kontakSirip, lintasanPasir, TINGGI_PASIR } from '@/scenes/effects/jejak'
import { tinggiAir } from '@/scenes/effects/airDermaga'
import { bersihkan } from '@/scenes/lapisan'
import { buatPenyu } from '@/scenes/penyu'

const aspekLebar = 1849 / 957
function kamera(aspek: number) {
  const jalur = buatJalur(aspek)
  const cam = new PerspectiveCamera(FOV, aspek, 0.025, 1500)
  return (s: number, waktu = 0) => {
    const pose = jalur.baca(s)
    cam.position.copy(pose.p)
    cam.quaternion.copy(pose.r)
    cam.updateMatrixWorld()
    return { ...pose, cam, s, waktu, aspek }
  }
}
describe.each([aspekLebar, 1024 / 768, 390 / 844])('Pantai, aspek %s', (aspek) => {
  it('berbelok sambil menapak lalu masuk air tanpa lonjakan posisi atau ukuran', () => {
    const scene = new Scene(),
      t = new Texture()
    const baca = kamera(aspek)
    const gerak = buatPenyu(scene, () => t, 0)
    const { posisi, r, arah } = gerak(baca(ALUR.pulang))
    const awal = posisi.clone(),
      sebelumnya = posisi.clone()
    expect(arah).toBeLessThan(0.2)
    let basah = 0
    for (let i = 1; i <= 140; i++) {
      const b = baca(ALUR.pulang + ((ALUR.lepas - ALUR.pulang) * i) / 140)
      const p = gerak(b)
      expect(p.r).toBeCloseTo(r)
      expect(p.posisi.distanceTo(sebelumnya)).toBeLessThan(0.06)
      expect(p.posisi.z).toBeLessThanOrEqual(sebelumnya.z)
      expect(p.basah).toBeGreaterThanOrEqual(basah)
      if (p.basah === 0) {
        expect(Math.abs(p.posisi.y - 0.33 * r - TINGGI_PASIR)).toBeLessThan(0.025)
        expect(b.senja).toBe(0)
      } else {
        expect(p.arah).toBeGreaterThan(1.2)
      }
      basah = p.basah
      sebelumnya.copy(p.posisi)
    }
    expect(basah).toBe(1)
    expect(gerak(baca(ALUR.dermaga)).posisi.z).toBeLessThan(sebelumnya.z)
    expect(gerak(baca(ALUR.pulang)).posisi.distanceTo(awal)).toBeLessThan(0.001)
    bersihkan(scene)
    t.dispose()
  })
  it('mencetak hanya selama penyu berjalan dan tidak menyeret jejak ke air', () => {
    const scene = new Scene()
    const baca = kamera(aspek)
    const gerak = buatJejak(scene, 0)
    const jejak = scene.children[0] as InstancedMesh
    gerak(baca(ALUR.pantai))
    expect(jejak.visible).toBe(false)
    gerak(baca(ALUR.pantai + 0.25))
    expect(jejak.visible).toBe(true)
    const tetap = jejak.instanceMatrix.array.slice()
    const lintasan = lintasanPasir(aspek, 0)
    expect(jejak.count).toBe(lintasan.ketukan)
    const kiri = kontakSirip(lintasan, 0),
      kanan = kontakSirip(lintasan, 1)
    expect(kiri.z).toBeGreaterThan(lintasan.z)
    expect(kanan.z).toBeLessThan(lintasan.z)
    expect(kiri.x).toBeLessThan(kanan.x)
    gerak(baca(ALUR.lepas))
    expect(jejak.count).toBe(lintasan.ketukan + 3)
    expect(kontakSirip(lintasan, jejak.count - 1).z).toBeLessThan(kanan.z)
    expect(jejak.instanceMatrix.array).toEqual(tetap)
    for (const s of [ALUR.pulang, ALUR.pulang + 0.19, ALUR.dermaga, ALUR.pulang]) {
      gerak(baca(s))
      expect(jejak.instanceMatrix.array).toEqual(tetap)
      expect(jejak.visible).toBe(s !== ALUR.dermaga)
    }
    gerak(baca(ALUR.pantai - 0.05))
    expect(jejak.visible).toBe(false)
    bersihkan(scene)
  })
  it('menjaga ujung papan sisi daratan di luar bingkai selama pan', () => {
    const scene = new Scene(),
      t = new Texture()
    const baca = kamera(aspek)
    const gerak = buatDermaga(scene, () => t)
    const papan = scene.getObjectByName('Titian') as Mesh
    const batas = new Frustum()
    const titik = new Vector3()
    papan.geometry.computeBoundingBox()
    const dekat = papan.geometry.boundingBox!.max.z
    expect(papan.castShadow).toBe(true)
    for (let i = 0; i <= 70; i++) {
      const b = baca(ALUR.pulang + ((ALUR.dermaga - ALUR.pulang) * i) / 70)
      gerak(b)
      scene.updateMatrixWorld()
      batas.setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(b.cam.projectionMatrix, b.cam.matrixWorldInverse),
      )
      for (const x of [-1.47, 0, 1.47]) {
        titik.set(x, 0.54, dekat).applyMatrix4(papan.matrixWorld)
        expect(batas.containsPoint(titik)).toBe(false)
      }
    }
    bersihkan(scene)
    t.dispose()
  })
})
it('memproyeksikan siluet penyu dari kiri ke pasir dan memudarkannya di air', () => {
  const scene = new Scene(),
    t = new Texture()
  const baca = kamera(aspekLebar)
  const gerak = buatPenyu(scene, () => t, 0)
  const pantai = buatPantai(scene, () => t, 0)
  const sinar = scene.children.find((obj) => obj instanceof DirectionalLight)!
  const pasir = scene.children.find(
    (obj): obj is Mesh<PlaneGeometry, ShadowMaterial> =>
      obj instanceof Mesh && obj.material instanceof ShadowMaterial,
  )!
  const b = baca(ALUR.pulang)
  const penyu = gerak(b)
  pantai(b, penyu)
  expect(sinar.visible && sinar.castShadow).toBe(true)
  expect(sinar.position.x).toBeLessThan(sinar.target.position.x)
  expect(sinar.target.position.x).toBeCloseTo(penyu.posisi.x)
  expect(pasir.visible && pasir.receiveShadow).toBe(true)
  expect(pasir.material.opacity).toBeGreaterThan(0.4)
  expect(scene.getObjectsByProperty('castShadow', true).some((obj) => obj instanceof Mesh)).toBe(
    true,
  )
  const laut = baca(ALUR.lepas)
  pantai(laut, gerak(laut))
  expect(sinar.visible).toBe(false)
  expect(pasir.visible).toBe(false)
  bersihkan(scene)
  t.dispose()
})
it('menjaga lunas di bawah ombak dan bibir perahu di atasnya', () => {
  const scene = new Scene(),
    t = new Texture()
  const baca = kamera(aspekLebar)
  const gerak = buatDermaga(scene, () => t)
  const perahu = scene.getObjectByName('Perahu') as Mesh
  const air = scene.getObjectByName('Air dermaga') as Mesh
  expect(perahu.castShadow && air.receiveShadow).toBe(true)
  const titik = new Vector3()
  let bawah = Infinity,
    atas = -Infinity
  for (let i = 0; i < 96; i++) {
    const waktu = i / 8
    gerak(baca(ALUR.dermaga, waktu))
    scene.updateMatrixWorld()
    titik.set(0, -0.21, 0).applyMatrix4(perahu.matrixWorld)
    expect(titik.y).toBeLessThan(tinggiAir(titik.x, titik.z, waktu))
    bawah = Math.min(bawah, titik.y)
    atas = Math.max(atas, titik.y)
    for (const arah of [-1, 1]) {
      titik.set(0, 0.48, arah * 0.73).applyMatrix4(perahu.matrixWorld)
      expect(titik.y).toBeGreaterThan(tinggiAir(titik.x, titik.z, waktu))
    }
  }
  expect(atas - bawah).toBeGreaterThan(0.04)
  bersihkan(scene)
  t.dispose()
})
