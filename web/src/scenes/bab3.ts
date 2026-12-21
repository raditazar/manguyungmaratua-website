import {
  Group,
  MathUtils,
  MirroredRepeatWrapping,
  Vector3,
  type PerspectiveCamera,
  type Scene,
} from 'three'
import { URUTAN_MASALAH, type KunciMasalah } from '@/types/contract'
import { ADEGAN, OBJEK_MASALAH, TR } from './config'
import { langkah } from './camera/path'
import { kawanan } from './effects/ikan'
import { awanPartikel, acakTetap, type Seragam } from './effects/partikel'
import { objekLaut } from './effects/objek'
import { biasTerumbu, panorama, proyeksi, type Bingkai, type Tekstur } from './lapisan'
import { tinggiPandang } from './tata'

// Titik tengah dan tinggi maksimum dalam pecahan layar. Ada ruang di atas untuk kata.
type Susunan = Record<KunciMasalah, [number, number, number]>
const lebar: Susunan = {
  air: [0.135, 0.41, 0.275],
  sampah: [0.315, 0.49, 0.17],
  pesisir: [0.505, 0.373, 0.24],
  sehat: [0.691, 0.49, 0.153],
  usaha: [0.873, 0.38, 0.19],
}
const tegak: Susunan = {
  air: [0.18, 0.38, 0.125],
  sampah: [0.52, 0.38, 0.098],
  pesisir: [0.835, 0.38, 0.12],
  sehat: [0.27, 0.56, 0.101],
  usaha: [0.724, 0.56, 0.11],
}

export function posisiObjek(id: KunciMasalah, aspek: number, rasio: number) {
  const potret = aspek < 0.95
  const [x, y, h] = (potret ? tegak : lebar)[id]
  return { x, y, tinggi: Math.min(h, (aspek * (potret ? 0.254 : 0.148)) / rasio) }
}

export function buatTerumbu(
  scene: Scene,
  cam: PerspectiveCamera,
  t: Tekstur,
  panggung: HTMLElement,
  waktu: Seragam,
  px: number,
) {
  const grup = new Group()
  const ikan = kawanan(waktu)
  grup.add(ikan)
  scene.add(grup)
  const { acak } = acakTetap(104)
  const jauh = panorama(t('bab3-02-terumbu-jauh'), -40, 0.04, 0.25)
  jauh.material.map!.wrapS = MirroredRepeatWrapping
  jauh.material.map!.repeat.x = 3
  jauh.scale.set(285, 13, 1)
  jauh.position.set(18, -31.8, -48)
  grup.add(jauh)
  const karangDekat = panorama(t('transisi-karang-dekat'), 14, 0.09, 0.16)
  grup.add(karangDekat)
  const bias = biasTerumbu(karangDekat)
  const benda = URUTAN_MASALAH.map((id, i) => {
    const nama = OBJEK_MASALAH[id]
    const [w, h] = ADEGAN[3].lapisan.find((l) => l.nama === nama)!.ukuran
    const obj = objekLaut(t(nama))
    const el = panggung.querySelector<HTMLElement>('[data-kata="' + id + '"]')!
    grup.add(obj)
    const z = 19 + 1.1 * Math.sin(i * 1.84)
    return { id, el, obj, z, rasio: w / h, fase: acak() * 6.28 }
  })
  const titik = new Vector3()
  function partikel(cincin: boolean, jumlah: number, cepat: [number, number]) {
    const obj = awanPartikel(
      {
        jumlah: cam.aspect < 0.95 ? Math.round(jumlah * 0.55) : jumlah,
        z: [4, 24],
        ukuran: cincin ? [4, 15] : [1, 4],
        cepat,
        warna: cincin ? '#c5f6ff' : '#fffeec',
        opasitas: 0,
        urutan: 18,
        cincin,
      },
      2.6,
      waktu,
      px,
    )
    cam.add(obj)
    return obj
  }
  const plankton = partikel(false, 340, [0.004, 0.018])
  const gelembung = partikel(true, 130, [0.03, 0.075])
  const busa = partikel(true, 220, [0.34, 0.86])
  return ({ selam, waktu: t, aspek, pitch, karang, muncul, dangkal }: Bingkai, dt: number) => {
    const bening = langkah(selam, 0.46, 0.76) * (1 - langkah(muncul, 0.23, 0.56))
    for (const obj of [plankton, gelembung]) obj.visible = bening > 0
    plankton.material.uniforms.uOpasitas.value = bening * 0.67
    gelembung.material.uniforms.uOpasitas.value = bening * 0.58
    busa.material.uniforms.uOpasitas.value =
      langkah(selam, 0.39, 0.57) * (1 - langkah(selam, 0.57, 0.89))
    busa.visible = selam > 0.39 && selam < 0.89
    grup.visible = selam > 0.64 && dangkal < 1
    if (!grup.visible) return
    ikan.position.y = karang * 5
    ikan.material.uniforms.tampil.value = 0.52 * langkah(selam, 0.72, 1) * (1 - dangkal)
    if (karang === 1) {
      jauh.visible = false
      karangDekat.visible = false
      for (const { obj } of benda) obj.visible = false
      return
    }
    jauh.visible = karangDekat.visible = true
    const miring = Math.tan(Math.max(-0.72, (pitch * Math.PI) / 180))
    jauh.position.y = cam.position.y - 16.8 + 58 * miring
    jauh.material.opacity = langkah(selam, 0.72, 0.94) * (1 - karang)
    const w = tinggiPandang(9) * Math.max(1.54, aspek * 1.16)
    karangDekat.position.set(
      cam.position.x * 0.92,
      cam.position.y - w * 0.175 + 14 * miring - karang * 7,
      -15,
    )
    bias(t, TR.cahaya)
    karangDekat.scale.set(w, w * 0.5625, 1)
    karangDekat.material.opacity = 0.86 * langkah(selam, 0.76, 1) * (1 - karang)
    const dipilih = panggung.dataset.detail
    const jarakMasuk = 12 * (1 - langkah(selam, 0.68, 1))
    benda.forEach(({ id, el, obj, z, rasio, fase }) => {
      const { x, y, tinggi } = posisiObjek(id, aspek, rasio)
      const u = obj.material.uniforms
      obj.visible = karang < 0.58
      if (!obj.visible) return
      const aktif = dipilih ? dipilih === id : el.hasAttribute('data-sorot')
      const target = aktif ? 1 : 0
      u.sorot.value = dt ? MathUtils.damp(u.sorot.value, target, 10, dt) : target
      u.jarak.value = (z - 17) / 4
      u.cahaya.value = TR.cahaya
      u.waktu.value = t + fase
      u.muncul.value =
        langkah(selam, 0.74, 1) *
        (dipilih ? 0.8 + 0.2 * u.sorot.value : 1) *
        (1 - langkah(karang, 0.06, 0.58))
      const besar = tinggiPandang(z) * tinggi * (1 + 0.1 * u.sorot.value)
      obj.position.set(
        (x - 0.5) * aspek * tinggiPandang(z) + Math.sin(t * 0.66 + fase) * 0.068,
        -15 -
          karang * 8 +
          (0.5 - y) * tinggiPandang(z) +
          0.098 * Math.sin(t * (0.72 + fase * 0.05) + fase) +
          (cam.position.z + 6 + z + jarakMasuk) * Math.min(0, miring),
        -6 - z - jarakMasuk - karang * 13,
      )
      obj.rotation.z = 0.055 * Math.sin(t * 0.64 + fase)
      obj.scale.set(besar * rasio, besar, 1)
      if (selam < 0.88) return
      titik.copy(obj.position)
      titik.y += besar * 0.5
      proyeksi(el, titik, cam)
      const bidang = (100 * besar) / tinggiPandang(cam.position.z - obj.position.z)
      el.style.setProperty('--bidang', bidang + 'svh')
      el.style.setProperty('--lebar-benda', bidang * rasio + 'svh')
    })
  }
}
