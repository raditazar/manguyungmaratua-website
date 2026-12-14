import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Scene,
  type Texture,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ujungPantai } from './camera/path'
import { buatAirDermaga, nyalaLampu, tinggiAir } from './effects/airDermaga'
import type { Bingkai, Tekstur } from './lapisan'

/** Potongan kayu dari tengah lukisan asli dililitkan ke papan dan tiang. */
function kayu(map: Texture, perahu = false) {
  const bagian: BufferGeometry[] = []
  const warna = new Color()
  function pasang(g: BufferGeometry, x: number, y: number, z: number, k: number, putar = 0) {
    const uv = g.attributes.uv
    const rgb = []
    warna.setRGB(k, k * 0.87, k * 0.8)
    const geser = (bagian.length % 4) * 0.014
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      if (perahu) uv.setXY(i, 0.26 + u * 0.42, 0.36 + v * 0.16 - u * 0.1)
      else uv.setXY(i, 0.06 + 0.29 * u, 0.23 + 0.22 * u + geser + 0.09 * v)
      rgb.push(warna.r, warna.g, warna.b)
    }
    g.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    bagian.push(g.rotateY(putar).translate(x, y, z))
  }
  return {
    pasang,
    papan(x: number, y: number, z: number, w: number, h: number, d: number, k = 1, putar = 0) {
      pasang(new BoxGeometry(w, h, d), x, y, z, k, putar)
    },
    gabung() {
      const g = mergeGeometries(bagian)
      bagian.forEach((b) => b.dispose())
      const obj = new Mesh(
        g,
        new MeshLambertMaterial({ map, vertexColors: true, side: DoubleSide, transparent: true }),
      )
      obj.renderOrder = -10
      obj.castShadow = true
      obj.receiveShadow = true
      return obj
    },
  }
}

function buatPerahu(map: Texture) {
  const badan = kayu(map, true)
  const pos = [],
    uv = [],
    indeks = []
  // Rusuk lambung melengkung dan menyempit ke haluan dan buritan.
  for (let i = 0; i <= 32; i++) {
    const u = i / 32,
      x = 2 * u - 1
    const w = 0.73 * (1 - 0.97 * x ** 4),
      y = 0.13 + 0.24 * x ** 4
    for (let j = 0; j <= 8; j++) {
      const a = (j / 8 - 0.5) * Math.PI
      pos.push(x * 2.16, y + 0.35 - 0.69 * (1 - 0.8 * x ** 4) * Math.cos(a), Math.sin(a) * w)
      uv.push(u, j / 8)
      const n = 9 * i + j
      if (i && j) indeks.push(n - 10, n - 1, n, n - 10, n, n - 9)
    }
  }
  const bentuk = new BufferGeometry()
  bentuk.setAttribute('position', new Float32BufferAttribute(pos, 3))
  bentuk.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  bentuk.setIndex(indeks)
  bentuk.computeVertexNormals()
  badan.pasang(bentuk, 0, 0, 0, 1.4)
  for (const x of [-1.38, -0.5, 0.56, 1.39]) badan.papan(x, 0.39, 0, 0.25, 0.065, 1.32, 2)
  // Bibir lambung dari bilah pendek mengikuti kurva.
  for (const sisi of [-1, 1])
    for (let i = 0; i < 24; i++) {
      const u = (2 * (i + 0.5)) / 24 - 1
      const miring = Math.atan(sisi * 1.31 * u ** 3)
      badan.papan(
        2.16 * u,
        0.48 + 0.24 * u ** 4,
        sisi * 0.73 * (1 - 0.97 * u ** 4),
        0.194 / Math.cos(miring),
        0.075,
        0.065,
        2.4,
        miring,
      )
    }
  return badan.gabung()
}

export function buatDermaga(scene: Scene, t: Tekstur) {
  const grup = new Group()
  const jembatan = new Group()
  const cahaya = new DirectionalLight(0xffc28c, 2.55)
  cahaya.castShadow = true
  cahaya.shadow.mapSize.set(1024, 1024)
  Object.assign(cahaya.shadow.camera, {
    left: -17,
    right: 17,
    bottom: -9,
    top: 9,
    near: 1,
    far: 76,
  })
  cahaya.shadow.camera.updateProjectionMatrix()
  cahaya.shadow.bias = -0.00032
  cahaya.shadow.normalBias = 0.016
  cahaya.shadow.radius = 3.2
  grup.add(jembatan, cahaya, cahaya.target, new HemisphereLight(0xffddbe, 0x795270, 1.94))
  scene.add(grup)
  const kayuTitian = kayu(t('bab7-03-dermaga'))
  const padam = new Color(0x705057)
  const menyala = new Color(0xffdf93)
  const buatPijar = () =>
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { daya: { value: 0 } },
      vertexShader: `varying vec2 v;void main(){v=uv-.5; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*1.85;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;uniform float daya;void main(){
      float d=length(v);gl_FragColor=vec4(1.,.55,.2,daya*exp(-d*9.));}`,
    })
  // Satu bahan per pasang lampu, supaya menyala berurutan dari pangkal ke ujung.
  const lampu = Array.from({ length: 5 }, () => ({
    terang: new MeshBasicMaterial({ color: 0xffdf93, transparent: true }),
    pijar: buatPijar(),
  }))
  // Teruskan pangkal melewati kamera, termasuk ketika kamera masih menyamping.
  const pangkal = 9
  const panjang = 24 + pangkal
  for (let i = -pangkal / 0.3; i < 80; i++) {
    kayuTitian.papan(0, 0.47, -0.3 * i, 2.94, 0.14, 0.287, 1.35 + 0.31 * Math.sin(i * 3.6))
  }
  for (const sisi of [-1, 1]) {
    kayuTitian.papan(sisi * 1.15, 0.29, -12 + pangkal / 2, 0.18, 0.25, panjang, 0.71)
    for (let i = -2; i <= 8; i++) {
      const z = -i * 2.94,
        x = sisi * 1.32
      const tiang = i >= 0 && i % 2 === 0
      const h = tiang ? 1.64 : 0.5
      kayuTitian.pasang(
        new CylinderGeometry(0.096, 0.117, h + 0.35, 12),
        x,
        (h - 0.35) / 2,
        z,
        0.91,
      )
      if (!tiang) continue
      kayuTitian.papan(x, 1.62, z, 0.34, 0.08, 0.34, 1.35)
      for (const dx of [-0.132, 0.132]) kayuTitian.papan(x + dx, 1.8, z, 0.023, 0.31, 0.036, 1.1)
      kayuTitian.pasang(new CylinderGeometry(0.04, 0.287, 0.2, 4), x, 2.04, z, 1.18, Math.PI / 4)
      const bola = new Mesh(new SphereGeometry(0.117, 16, 12), lampu[i / 2].terang)
      bola.position.set(x, 1.8, z)
      bola.scale.y = 1.43
      bola.renderOrder = -8
      const halo = new Mesh(new PlaneGeometry(), lampu[i / 2].pijar)
      halo.position.copy(bola.position)
      halo.renderOrder = -7
      jembatan.add(bola, halo)
    }
  }
  const titian = kayuTitian.gabung()
  titian.name = 'Titian'
  jembatan.add(titian)
  const perahu = buatPerahu(t('bab7-04-perahu'))
  perahu.name = 'Perahu'
  const { air, seragam } = buatAirDermaga()
  air.name = 'Air dermaga'
  grup.add(perahu, air)
  const awal = new Vector3()
  return ({ aspek, senja, waktu }: Bingkai) => {
    grup.visible = senja > 0.32
    if (!grup.visible) return
    // Pada akhir lintasan, sisi pangkal mengarah ke kiri bawah dan ujung di kanan horizon.
    const lebar = MathUtils.clamp(aspek, 0.68, 2.1)
    const akhir = ujungPantai(aspek)
    awal.set(akhir - 3.13 * lebar, 0, -33.6)
    jembatan.position.copy(awal)
    jembatan.rotation.y = -Math.atan(0.47 * lebar)
    const urutan = MathUtils.clamp((senja - 0.5) / 0.47, 0, 1)
    seragam.nyala.value = urutan
    lampu.forEach(({ terang, pijar }, i) => {
      const nyala = nyalaLampu(urutan, i)
      terang.color.copy(padam).lerp(menyala, nyala)
      pijar.uniforms.daya.value = nyala * (1.32 + 0.07 * Math.sin(waktu * 3.4 + i * 1.7))
    })
    // Matahari di lukisan berada di kanan cakrawala. Proyeksi sinarnya menuju kiri depan.
    cahaya.target.position.set(akhir, 0, -40)
    cahaya.position.set(akhir + 8.35 * lebar, 7.5, -75)
    air.position.set(akhir, 0, -42)
    seragam.waktu.value = waktu
    perahu.visible = seragam.adaPerahu.value = aspek >= 0.95
    if (perahu.visible) {
      const skala = Math.min(0.83, aspek * 0.39)
      const x = akhir + 2.1 * lebar + 0.045 * Math.sin(waktu * 0.73)
      const z = -36.2 + 0.054 * Math.sin(waktu * 0.97)
      const arah = -0.26 + 0.028 * Math.sin(waktu * 0.64)
      const c = Math.cos(arah) * skala,
        s = Math.sin(arah) * skala
      const sampel = (a: number, b: number) =>
        tinggiAir(x + a * c + b * s, z - a * s + b * c, waktu)
      const depan = sampel(1.4, 0),
        belakang = sampel(-1.4, 0)
      const kanan = sampel(0, 0.53),
        kiri = sampel(0, -0.53)
      const apung = (depan + belakang + kanan + kiri + 2 * sampel(0, 0)) / 6
      perahu.position.set(x, apung - 0.064 * skala, z)
      perahu.rotation.set(
        Math.atan2(kiri - kanan, 1.06 * skala) * 0.62,
        arah,
        Math.atan2(depan - belakang, 2.8 * skala) * 0.83,
        'YXZ',
      )
      perahu.scale.setScalar(skala)
      perahu.updateMatrix()
      seragam.kePerahu.value.copy(perahu.matrix).invert()
    }
    jembatan.updateMatrix()
    seragam.keDermaga.value.copy(jembatan.matrix).invert()
  }
}
