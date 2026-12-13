import { BufferGeometry, Color, Float32BufferAttribute, Points, ShaderMaterial } from 'three'

import { tinggiPandang } from '../tata'

/** Waktu bersama untuk semua shader yang bergerak sendiri (gerak idle). */
export type Seragam = { value: number }

const VERT = /* glsl */ `
  uniform float uWaktu, uPx, uNaik;
  attribute float aFase, aCepat, aUkuran, aH;
  varying float vA;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + aH + uWaktu * aCepat * uNaik, 2.0 * aH) - aH;
    p.x += sin(uWaktu * 0.6 + aFase * 6.2831) * aH * 0.03;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aUkuran * uPx;
    vA = 0.65 + 0.35 * sin(uWaktu * 1.3 + aFase * 6.2831);
  }`

const FRAG = /* glsl */ `
  uniform float uOpasitas, uCincin;
  uniform vec3 uWarna;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = uCincin > 0.5
      ? (1.-smoothstep(0.42, 0.5, d)) * (0.16 + 0.84 * smoothstep(0.28, 0.44, d))
      : 1.-smoothstep(0.0, 0.5, d);
    if(uCincin>.5) a+=.68*(1.-smoothstep(.01,.13,length(gl_PointCoord-vec2(.28,.25))));
    gl_FragColor = vec4(uWarna, a * vA * uOpasitas);
    #include <colorspace_fragment>
  }`

export interface OpsiPartikel {
  jumlah: number
  z: [number, number]
  ukuran: [number, number]
  cepat: [number, number]
  warna: string
  opasitas: number
  urutan: number
  cincin?: boolean
}

/** Acak tetap supaya susunan partikel sama setiap kali adegan disusun ulang. */
export function acakTetap(benih = 7) {
  let s = benih
  const acak = () => (s = (s * 16807) % 2147483647) / 2147483647
  return { acak, antara: ([a, b]: [number, number]) => a + (b - a) * acak() }
}

/** Plankton dan gelembung: satu draw call per jenis, naik dan bergoyang dari waktu saja. */
export function awanPartikel(o: OpsiPartikel, aspek: number, uWaktu: Seragam, px: number) {
  const { acak, antara } = acakTetap(o.jumlah)
  const pos: number[] = []
  const fase: number[] = []
  const cepat: number[] = []
  const ukuran: number[] = []
  const tinggi: number[] = []
  for (let i = 0; i < o.jumlah; i++) {
    const z = antara(o.z)
    const vh = tinggiPandang(z)
    pos.push((acak() - 0.5) * vh * Math.max(aspek, 1) * 1.15, (acak() - 0.5) * vh * 1.1, -z)
    fase.push(acak())
    cepat.push(antara(o.cepat) * vh)
    ukuran.push(antara(o.ukuran))
    tinggi.push(vh * 0.6)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('aFase', new Float32BufferAttribute(fase, 1))
  g.setAttribute('aCepat', new Float32BufferAttribute(cepat, 1))
  g.setAttribute('aUkuran', new Float32BufferAttribute(ukuran, 1))
  g.setAttribute('aH', new Float32BufferAttribute(tinggi, 1))
  const m = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uWaktu,
      uPx: { value: px },
      uNaik: { value: 1 },
      uOpasitas: { value: o.opasitas },
      uCincin: { value: o.cincin ? 1 : 0 },
      uWarna: { value: new Color(o.warna) },
    },
  })
  const titik = new Points(g, m)
  titik.renderOrder = o.urutan
  titik.frustumCulled = false
  return titik
}
