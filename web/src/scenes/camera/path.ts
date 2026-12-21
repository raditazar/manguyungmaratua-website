import { CatmullRomCurve3, Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { ALUR, PETA, PIN_KAMPUNG, TR } from '../config'
import { tinggiPandang } from '../tata'

export const langkah = (s: number, a: number, b: number) => MathUtils.smoothstep(s, a, b)
const rad = MathUtils.degToRad
const titik = (x: number, y: number, z: number) => new Vector3(x, y, z)
export const PAN_PASIR = 1.45
export const langkahPantai = (jalan: number) => langkah(jalan, 0, 0.9)
export const ujungPantai = (aspek: number) => 12 + PAN_PASIR + 13 * Math.max(1, aspek)
// Ikuti belokan pendek di atas pasir sebelum menyusuri pantai ke dermaga.
export const PAN_BELOK = 0.56
export function susurPantai(aspek: number, senja: number) {
  return (ujungPantai(aspek) - 12 - PAN_PASIR - PAN_BELOK) * senja * langkah(senja, 0, 0.47)
}

/** Sumbu Y = ketinggian dari permukaan laut. Titik (0,0,0) berada di air laguna. */
export function buatJalur(aspek: number) {
  const tegak = aspek < 0.95
  // Satu arah dunia untuk cakram matahari, pantulan air, dan cahaya pada tempurung.
  const matahari = new Vector3(
    (tegak ? -0.38 : -0.33) * aspek * tinggiPandang(1),
    0.232,
    -1,
  ).normalize()
  const tinggi = tegak ? Math.max(74, 25.5 / aspek) : 42
  // Sisakan tempat untuk kartu kampung di kiri pin dan panel atol di kanan.
  const teluk = (PIN_KAMPUNG.telukHarapan[0] / 100 - 0.5) * PETA.lebar
  const sisi = teluk + tinggiPandang(tinggi) * aspek * (tegak ? 0.21 : 0.18)
  const depan = tegak ? tinggiPandang(tinggi) * 0.14 : 0.5
  // Busur dimulai tepat di atas lintasan renang dan berakhir tegak lurus di atas atol.
  const jarakAwal = Math.hypot(3, 11 - 1.5)
  const sudutAwal = MathUtils.radToDeg(Math.atan2(3, 11 - 1.5))
  const turun = new CatmullRomCurve3([
    titik(sisi, tinggi, depan),
    titik(sisi * 0.48, tinggi * 0.72, depan * 0.55),
    titik(0.7, tinggi * 0.4, 1.6),
    titik(0, 7, 0.4),
    titik(0, 1, 0.2),
    titik(0, -4, -0.1),
    titik(-0.35, -11, -1.5),
    titik(0, -15, -6),
  ])
  const p = new Vector3()
  const r = new Quaternion()
  const putar = new Euler()
  return {
    baca(s: number) {
      const terbang = langkah(s, ALUR.terbang, ALUR.atol)
      const selam = langkah(s, ALUR.selam, ALUR.laut)
      const renang = langkah(s, ALUR.laut, ALUR.naik)
      const karang = langkah(s, ALUR.naik, ALUR.terumbu)
      const tim = langkah(s, ALUR.terumbu, ALUR.dangkal)
      const dangkal = langkah(s, ALUR.dangkal, ALUR.program)
      const kartu = langkah(s, ALUR.program, ALUR.muncul)
      const muncul = langkah(s, ALUR.muncul, ALUR.pantai)
      const jalan = langkah(s, ALUR.pantai, ALUR.pulang)
      const menujuAir = langkah(s, ALUR.pulang, ALUR.lepas)
      const senja = langkah(s, ALUR.lepas - 0.1, ALUR.dermaga)
      let pitch = -90
      let bank = 0
      if (s < ALUR.terbang) {
        const u = langkah(s, 0, ALUR.terbang)
        p.set(0, 2.5 + 0.5 * u, 13 - 2 * u)
        pitch = -3.1 - 3.9 * u
      } else if (s < ALUR.atol) {
        const u = terbang
        const jarak = MathUtils.lerp(jarakAwal, tinggi, u * MathUtils.lerp(TR.angkat, 1, u))
        const miring = 7 + 83 * u + TR.tunduk * Math.sin(Math.PI * u)
        const sudut = rad(miring + (sudutAwal - 7) * (1 - u) ** 2)
        const geser = langkah(u, 0.3, 1)
        p.set(
          sisi * geser,
          jarak * Math.sin(sudut),
          MathUtils.lerp(1.5, depan, geser) + jarak * Math.cos(sudut),
        )
        pitch = -miring
      } else if (s < ALUR.laut) {
        turun
          .getPoint(selam, p)
          .multiplyScalar(1 - 0.05 * langkah(s, ALUR.atol, ALUR.selam) * (1 - selam))
        pitch = -90 + 90 * langkah(selam, 0.54, 1)
        bank = -TR.bank * 0.65 * Math.sin(selam * Math.PI) ** 2
      } else if (s < ALUR.naik) {
        p.set(0.21 * renang * aspek, -15 + 0.12 * Math.sin(renang * Math.PI), -6 - renang * 0.7)
        pitch = 0
      } else {
        // Leher terumbu, air dangkal, lalu bergerak sejajar pantai.
        const belok = Math.sin(karang * Math.PI)
        p.set(
          MathUtils.lerp(0.21 * aspek, 1.5, karang) +
            0.7 * tim +
            1.8 * dangkal +
            5 * kartu +
            3 * muncul +
            PAN_PASIR * langkahPantai(jalan) +
            PAN_BELOK * menujuAir +
            susurPantai(aspek, senja),
          -15 + 6 * karang + 0.6 * tim + 4.7 * dangkal + 0.7 * kartu + 6 * muncul - 0.9 * senja,
          -6.7 - 7.3 * karang - 1.7 * tim - 5.3 * dangkal - 3 * kartu - 3 * muncul - 2 * senja,
        )
        pitch = 9 * belok + 5 * Math.sin(dangkal * Math.PI) - 16 * muncul + 17.8 * senja
        bank = -2 * belok + 1.2 * Math.sin(muncul * 2 * Math.PI)
      }
      r.setFromEuler(putar.set(rad(pitch), 0, rad(bank), 'YXZ'))
      return {
        p,
        r,
        matahari,
        terbang,
        udara: langkah(terbang, 0, 0.74),
        selam,
        renang,
        pitch,
        karang,
        tim,
        dangkal,
        kartu,
        muncul,
        jalan,
        menujuAir,
        senja,
      }
    },
  }
}
export type Pose = ReturnType<ReturnType<typeof buatJalur>['baca']>
