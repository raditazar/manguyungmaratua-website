import {
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MirroredRepeatWrapping,
  PlaneGeometry,
  type Object3D,
  type Texture,
  Vector3,
} from 'three'

import { ADEGAN, IDLE, RUANG, type Kotak, type Lapisan, type Ruang } from './config'
import type { Pemuat } from './loader/assets'
import { acakTetap, type Seragam } from './effects/partikel'
import {
  bingkaiPeta,
  kotakDunia,
  kotakLapisan,
  muatTutup,
  muatUtuh,
  tinggiPandang,
  type Pandang,
  type Persegi,
} from './tata'

const DUA_PI = Math.PI * 2

/** Bahan bersama yang dibutuhkan setiap bab saat disusun. */
export interface Konteks {
  p: Pandang
  pemuat: Pemuat
  uWaktu: Seragam
  /** Rasio piksel renderer, untuk ukuran partikel. */
  px: number
  hp: boolean
  panggung: HTMLElement
}

/** Benda yang bergerak sendiri (gerak idle) beserta posisi diamnya. */
export interface Benda {
  obj: Object3D
  ruang: Ruang
  dasar: Vector3
  rot: number
  fase: number
  siklus: number
  tinggi: number
  vw: number
  vh: number
  dekat?: Object3D
  jauh?: Object3D
}

/** Elemen HTML yang ditempelkan ke titik di adegan setiap frame (pin Bab 2, kata Bab 3). */
export interface Jangkar {
  el: HTMLElement
  titik: Object3D
  /** `true`: pusat elemen di titik. `false`: titik jangkar CSS elemen (left/top) di titik. */
  pusat: boolean
}

export interface Bab {
  nomor: 1 | 2 | 3
  grup: Group
  /** Nama lapisan latar layar penuh (scene.background), bila ada. */
  latar?: string
  benda: Benda[]
  jangkar: Jangkar[]
  /** Lapisan per nama, untuk efek yang menempel pada lapisan tertentu. */
  lapisan: Map<string, { obj: Object3D; persegi: Persegi; z: number }>
  buang(): void
}

/** Pasang potongan UV dan cermin di tepi untuk lapisan yang menutup kotaknya. */
function pasangTekstur(bahan: MeshBasicMaterial, t: Texture, uv?: Persegi['uv']) {
  if (uv) {
    t.wrapS = t.wrapT = MirroredRepeatWrapping
    t.offset.set(uv[0], uv[1])
    t.repeat.set(uv[2], uv[3])
    t.needsUpdate = true
  }
  bahan.map = t
  bahan.opacity = 1
  bahan.needsUpdate = true
}

function bidang(
  pemuat: Pemuat,
  nama: string,
  w: number,
  h: number,
  urutan: number,
  uv?: Persegi['uv'],
) {
  const bahan = new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 })
  const mesh = new Mesh(new PlaneGeometry(w, h), bahan)
  mesh.renderOrder = urutan
  pemuat.muat(nama).then(
    (t) => pasangTekstur(bahan, t, uv),
    () => undefined,
  )
  return mesh
}

/** Bagian penyu bersirip dari pecahan gambar penyu utuh. */
function bagianPenyu(
  ctx: Konteks,
  nama: string,
  gambar: Persegi,
  kotak: Kotak,
  urutan: number,
  titik?: [number, number],
) {
  const [fx, fy, fw, fh] = kotak
  const x = -gambar.w / 2 + (fx + fw / 2) * gambar.w
  const y = gambar.h / 2 - (fy + fh / 2) * gambar.h
  const mesh = bidang(ctx.pemuat, nama, fw * gambar.w, fh * gambar.h, urutan)
  if (!titik) {
    mesh.position.set(x, y, 0)
    return mesh
  }
  const sendi = new Group()
  sendi.position.set(-gambar.w / 2 + titik[0] * gambar.w, gambar.h / 2 - titik[1] * gambar.h, 0)
  mesh.position.set(x - sendi.position.x, y - sendi.position.y, 0)
  sendi.add(mesh)
  return sendi
}

/** Susun semua lapisan satu bab di posisi diam yang sama dengan poster. */
export function susunLapisan(nomor: 1 | 2 | 3, ctx: Konteks): Bab {
  const grup = new Group()
  const benda: Benda[] = []
  const lapisan: Bab['lapisan'] = new Map()
  const { acak, antara } = acakTetap(nomor * 31)
  let latar: string | undefined

  for (const l of ADEGAN[nomor].lapisan as Lapisan[]) {
    const ruang = RUANG[l.nama]
    if (!ruang) continue
    if (ruang.latar) {
      latar = l.nama
      continue
    }
    const kotak = kotakLapisan(l, ctx.p)
    if (!kotak) continue
    const k = kotakDunia(kotak, ruang.z, ctx.p)
    const aspek = l.ukuran[0] / l.ukuran[1]
    const persegi = l.peta
      ? bingkaiPeta(k)
      : l.tutup
        ? muatTutup(k, aspek, ruang.gerak === 'awan' ? 0.05 : 0.03)
        : muatUtuh(k, aspek)

    let obj: Object3D
    let dekat: Object3D | undefined
    let jauh: Object3D | undefined
    if (ruang.sirip) {
      const s = ruang.sirip
      obj = new Group()
      jauh = bagianPenyu(
        ctx,
        `${l.nama}-sirip-depan-jauh`,
        persegi,
        s.jauh.kotak,
        -ruang.z - 0.02,
        s.jauh.titik,
      )
      dekat = bagianPenyu(
        ctx,
        `${l.nama}-sirip-depan-dekat`,
        persegi,
        s.dekat.kotak,
        -ruang.z + 0.02,
        s.dekat.titik,
      )
      obj.add(jauh, bagianPenyu(ctx, `${l.nama}-badan`, persegi, s.badan, -ruang.z), dekat)
    } else {
      obj = bidang(ctx.pemuat, l.nama, persegi.w, persegi.h, -ruang.z, persegi.uv)
    }
    obj.position.set(persegi.x, persegi.y, -ruang.z)
    obj.rotation.z = -MathUtils.degToRad(l.putar ?? 0)
    grup.add(obj)
    lapisan.set(l.nama, { obj, persegi, z: ruang.z })

    if (ruang.gerak) {
      const vh = tinggiPandang(ruang.z)
      benda.push({
        obj,
        ruang,
        dasar: obj.position.clone(),
        rot: obj.rotation.z,
        fase: acak() * DUA_PI,
        siklus: antara(IDLE.melayang.siklus),
        tinggi: antara(IDLE.melayang.tinggi),
        vw: vh * ctx.p.aspek,
        vh,
        dekat,
        jauh,
      })
    }
  }

  return {
    nomor,
    grup,
    latar,
    benda,
    jangkar: [],
    lapisan,
    buang() {
      // Tekstur lapisan milik pemuat (dipakai lagi saat susun ulang), jadi hanya geometri dan bahan yang dibuang.
      grup.traverse((o) => {
        const m = o as Partial<Mesh>
        m.geometry?.dispose()
        if (m.material) for (const b of [m.material].flat()) b.dispose()
      })
    },
  }
}

/** Gerak idle per benda: hanya dari waktu, tidak pernah dari scroll (DESIGN.md 7.3). */
export function gerakBenda(daftar: Benda[], t: number) {
  for (const b of daftar) {
    const { obj, ruang } = b
    if (ruang.gerak === 'awan') {
      obj.position.x =
        b.dasar.x + Math.sin((t * DUA_PI) / IDLE.awan.siklus + b.fase) * IDLE.awan.geser * b.vw
    } else if (ruang.gerak === 'putar') {
      const f = (t * DUA_PI) / (b.siklus * 3) + b.fase
      obj.position.x = b.dasar.x + Math.cos(f) * 0.004 * b.vw
      obj.position.y = b.dasar.y + Math.sin(f) * 0.004 * b.vh
      obj.rotation.z = b.rot + MathUtils.degToRad(3) * Math.sin(f)
    } else {
      obj.position.y = b.dasar.y + Math.sin((t * DUA_PI) / b.siklus + b.fase) * b.tinggi * b.vh
      obj.rotation.z =
        b.rot +
        MathUtils.degToRad(IDLE.melayang.miring) *
          Math.sin((t * DUA_PI) / (b.siklus * 1.3) + b.fase * 2)
    }
    if (b.dekat && b.jauh && ruang.sirip) {
      // Kayuhan turun sedikit lebih cepat daripada naik. Positif di CSS searah jarum jam, di Three.js kebalikannya.
      const f = (t / IDLE.sirip.kayuh) * DUA_PI
      const kayuh = Math.sin(f + 0.35 * Math.sin(f))
      const a = -MathUtils.degToRad(kayuh * IDLE.sirip.sudut) * ruang.sirip.arah
      b.dekat.rotation.z = a
      b.jauh.rotation.z = a * IDLE.sirip.jauh
    }
  }
}
