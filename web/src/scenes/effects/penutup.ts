import { Color, Mesh, PlaneGeometry, Scene, ShaderMaterial } from 'three'

import type { Seragam } from './partikel'

/** Warna dalam ruang linear, sama dengan angka shader prototipe. */
type Rgb = [number, number, number]

/**
 * Penutup layar dari noise fbm (DESIGN.md 7.3): menutup dari tepi ke tengah, membuka dari tengah.
 * Dipakai untuk awan Bab 1 ke 2; warnanya bisa diganti untuk buih Bab 5 ke 6 (6.5c).
 */
export function buatPenutup(uWaktu: Seragam, gelap: Rgb, terang: Rgb) {
  const bahan = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTutup: { value: 0 },
      uZoom: { value: 0 },
      uWaktu,
      uAspek: { value: 1 },
      uTepi: { value: 0.14 },
      uSkala: { value: 2.2 },
      uGelap: { value: new Color(...gelap) },
      uTerang: { value: new Color(...terang) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTutup, uZoom, uWaktu, uAspek, uTepi, uSkala;
      uniform vec3 uGelap, uTerang;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
        return v;
      }
      void main() {
        vec2 c = (vUv - 0.5) * vec2(uAspek, 1.0);
        vec2 p = c / (1.0 + uZoom) * uSkala + vec2(0.0, uWaktu * 0.02);
        float n = fbm(p + 4.0) - 0.22 * length(c);
        float a = smoothstep(n - uTepi, n + uTepi, mix(-uTepi - 0.05, 0.72 + uTepi, uTutup));
        float terang = fbm(p * 1.6 + 11.0);
        gl_FragColor = vec4(mix(uGelap, uTerang, smoothstep(0.32, 0.72, terang)), a);
        #include <colorspace_fragment>
      }`,
  })
  const adegan = new Scene()
  const bidang = new Mesh(new PlaneGeometry(2, 2), bahan)
  bidang.frustumCulled = false
  adegan.add(bidang)

  return {
    adegan,
    bahan,
    buang() {
      bidang.geometry.dispose()
      bahan.dispose()
    },
  }
}
