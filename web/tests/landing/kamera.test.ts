import { describe, expect, it } from 'vitest'
import { PerspectiveCamera, Scene, Texture, Vector3 } from 'three'
import { posisiObjek } from '@/scenes/bab3'
import { buatJalur } from '@/scenes/camera/path'
import { ADEGAN, ALUR, FOV, IDLE, OBJEK_MASALAH, PETA, PIN_KAMPUNG } from '@/scenes/config'
import { buatRiak } from '@/scenes/effects/riak'
import { buatPenyu } from '@/scenes/penyu'
import { bersihkan } from '@/scenes/lapisan'
import { tinggiPandang } from '@/scenes/tata'
import { URUTAN_MASALAH } from '@/types/contract'

function kamera(aspek: number, s: number) {
  const cam = new PerspectiveCamera(FOV, aspek, 0.025, 1500)
  const pose = buatJalur(aspek).baca(s)
  cam.position.copy(pose.p)
  cam.quaternion.copy(pose.r)
  cam.updateMatrixWorld()
  return cam
}

it('mempertahankan durasi terbang dan mendekati laguna selama jeda', () => {
  expect(ALUR.atol - ALUR.terbang).toBeCloseTo(1.8)
  expect(ALUR.selam - ALUR.atol).toBeCloseTo(0.55)
  expect(ALUR.akhir - ALUR.selam).toBeCloseTo(10.5)
  const jalur = buatJalur(1366 / 768)
  const awal = jalur.baca(ALUR.atol).p.length()
  expect(jalur.baca(ALUR.selam).p.length() / awal).toBeCloseTo(0.95)
})
describe.each([1849 / 957, 1366 / 768, 375 / 667, 1440 / 900, 390 / 844, 375 / 812, 1024 / 768])(
  'Kamera landing, aspek %s',
  (aspek) => {
    it('menempatkan matahari di kiri atas dan mengikuti penyu hingga laguna terlihat', () => {
      const jalur = buatJalur(aspek)
      const cam = kamera(aspek, 0)
      const surya = jalur.baca(0).matahari.clone().add(cam.position).project(cam)
      expect(surya.x).toBeGreaterThan(-0.9)
      expect(surya.x).toBeLessThan(-0.52)
      expect(surya.y).toBeGreaterThan(0.5)
      expect(surya.y).toBeLessThan(0.73)
      const scene = new Scene(),
        t = new Texture()
      const berenang = buatPenyu(scene, () => t, 0)
      const tinggi = aspek < 0.95 ? 812 : 900
      let y = 0
      let ukuran = Infinity
      const titik = new Vector3()
      for (let i = 0; i <= 120; i++) {
        const s = ALUR.terbang + ((ALUR.atol - ALUR.terbang) * i) / 120
        const pose = jalur.baca(s)
        cam.position.copy(pose.p)
        cam.quaternion.copy(pose.r)
        cam.updateMatrixWorld()
        const penyu = berenang({ ...pose, cam, aspek, s, waktu: 0 }, undefined, tinggi)
        expect(cam.position.y).toBeGreaterThanOrEqual(y)
        expect(cam.rotation.z).toBeCloseTo(0)
        y = cam.position.y
        titik.copy(penyu.posisi).project(cam)
        expect(Math.abs(titik.x)).toBeLessThan(0.4)
        expect(Math.abs(titik.y)).toBeLessThan(0.5)
        const jarak = -titik.copy(penyu.posisi).applyMatrix4(cam.matrixWorldInverse).z
        const panjang = (2.7 * penyu.r * tinggi) / tinggiPandang(jarak)
        expect(panjang).toBeLessThanOrEqual(ukuran + 0.01)
        ukuran = panjang
      }
      expect(ukuran).toBeGreaterThanOrEqual(12)
      expect(ukuran).toBeLessThan(22)
      bersihkan(scene)
      t.dispose()
    })
    it('menyambung posisi dan orientasi pada setiap batas, maju dan mundur', () => {
      const jalur = buatJalur(aspek)
      for (const batas of Object.values(ALUR)) {
        const sebelum = jalur.baca(batas - 0.00001)
        const p = sebelum.p.clone(),
          r = sebelum.r.clone()
        const sesudah = jalur.baca(Math.min(ALUR.akhir, batas + 0.00001))
        expect(p.distanceTo(sesudah.p)).toBeLessThan(0.001)
        expect(r.angleTo(sesudah.r)).toBeLessThan(0.001)
        const balik = jalur.baca(batas - 0.00001)
        expect(balik.p.distanceTo(p)).toBeCloseTo(0)
        expect(balik.r.angleTo(r)).toBeCloseTo(0)
      }
    })
    it('menembus air tepat satu kali di dalam laguna', () => {
      const jalur = buatJalur(aspek)
      let lintasan = 0
      let tinggi = jalur.baca(0).p.y
      for (let i = 1; i <= 1000; i++) {
        const { p } = jalur.baca((i * ALUR.naik) / 1000)
        if (Math.sign(p.y) !== Math.sign(tinggi)) {
          lintasan++
          expect(p.x / PETA.lebar + 0.5).toBeCloseTo(0.5, 1)
          expect(p.z / PETA.tinggi + 0.5).toBeCloseTo(0.5, 1)
        }
        tinggi = p.y
      }
      expect(lintasan).toBe(1)
    })
    it('melewati permukaan sekali saat naik dan mengikuti pantai ke kanan', () => {
      const jalur = buatJalur(aspek)
      let tinggi = jalur.baca(ALUR.naik).p.y
      let x = jalur.baca(ALUR.naik).p.x
      let lintasan = 0
      for (let i = 1; i <= 500; i++) {
        const s = ALUR.naik + ((ALUR.akhir - ALUR.naik) * i) / 500
        const { p } = jalur.baca(s)
        expect(p.x).toBeGreaterThanOrEqual(x)
        if (tinggi < 0 !== p.y < 0) {
          expect(s).toBeCloseTo((ALUR.muncul + ALUR.pantai) / 2, 1)
          lintasan++
        }
        tinggi = p.y
        x = p.x
      }
      expect(lintasan).toBe(1)
      expect(tinggi).toBeGreaterThan(0)
    })
    it('mempertahankan kelima objek dalam bingkai saat menyusuri terumbu', () => {
      for (const s of [ALUR.laut, (ALUR.laut + ALUR.naik) / 2, ALUR.naik]) {
        const cam = kamera(aspek, s)
        for (const id of URUTAN_MASALAH) {
          const [w, h] = ADEGAN[3].lapisan.find((l) => l.nama === OBJEK_MASALAH[id])!.ukuran
          const { x, y, tinggi } = posisiObjek(id, aspek, w / h)
          const z = tinggiPandang(19)
          for (const tepi of [-1, 1]) {
            const dy = tepi * tinggi * 0.54
            const sudut = new Vector3(
              (x - 0.5) * z * aspek + (dy * z * w) / h,
              -15 + (0.5 - y + dy) * z,
              -25,
            ).project(cam)
            expect(Math.abs(sudut.x)).toBeLessThan(1)
            expect(Math.abs(sudut.y)).toBeLessThan(1)
          }
        }
      }
    })
    it('menyisakan ruang kartu di samping atau di bawah pin', () => {
      const cam = kamera(aspek, ALUR.atol)
      for (const [x, y] of Object.values(PIN_KAMPUNG)) {
        const titik = new Vector3(
          (x / 100 - 0.5) * PETA.lebar,
          0,
          (y / 100 - 0.5) * PETA.tinggi,
        ).project(cam)
        if (aspek < 0.95) expect((1 - titik.y) / 2).toBeLessThan(0.5)
        else expect((1 + titik.x) / 2).toBeGreaterThan(0.3)
      }
    })
    it('menempatkan riak di air, mengabaikan langit dan memudarkannya', () => {
      const cam = kamera(aspek, 0)
      const riak = buatRiak()
      riak.tambah(cam, 0.5, 0.8, 1)
      expect(riak.gelombang.every((g) => !g.w)).toBe(true)
      riak.tambah(cam, 0.3, 0.16, 1)
      riak.tambah(cam, 0.3, 0.39, 1)
      const [dekat, jauh] = riak.gelombang
      expect(dekat.w).toBeGreaterThan(0)
      expect(jauh.y).toBeLessThan(dekat.y)
      const titik = new Vector3(dekat.x, 0, dekat.y).project(cam)
      expect((1 + titik.x) / 2).toBeCloseTo(0.3)
      expect((1 + titik.y) / 2).toBeCloseTo(0.16)
      riak.jalan(IDLE.riak.umur)
      expect(riak.gelombang.every((g) => !g.w)).toBe(true)
    })
  },
)
