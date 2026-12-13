import {
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type Camera,
  type WebGLRenderer,
} from 'three'

import { IDLE } from '../config'

/**
 * Riak kursor dan sentuhan (DESIGN.md 7.3 lapisan C): adegan dirender ke tekstur,
 * lalu piksel di sekitar titik riak digeser. Hanya bekerja selama ada riak yang hidup.
 */
export function buatRiak(renderer: WebGLRenderer) {
  const maks = IDLE.riak.maks
  // samples 4 karena antialias kanvas tidak berlaku di render target.
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  const riak = Array.from({ length: maks }, () => new Vector4())
  const umur = new Array<number>(maks).fill(99)
  const kekuatan = new Array<number>(maks).fill(0)
  const bahan = new ShaderMaterial({
    uniforms: {
      tAdegan: { value: target.texture },
      uRiak: { value: riak },
      uAspek: { value: 1 },
      uCakrawala: { value: 0 },
      uMasker: { value: 0 },
      uKuat: { value: IDLE.riak.kuat },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tAdegan;
      uniform vec4 uRiak[${maks}];
      uniform float uAspek, uCakrawala, uMasker, uKuat;
      varying vec2 vUv;
      void main() {
        vec2 g = vec2(0.0);
        for (int i = 0; i < ${maks}; i++) {
          vec4 r = uRiak[i];
          if (r.w <= 0.0) continue;
          vec2 d = vUv - r.xy;
          d.x *= uAspek;
          float jarak = length(d);
          float cincin = exp(-pow((jarak - r.z) * 16.0, 2.0));
          g += normalize(d + 1e-5) * sin((jarak - r.z) * 95.0) * cincin * r.w;
        }
        g.x /= uAspek;
        float m = uMasker > 0.5 ? smoothstep(uCakrawala + 0.004, uCakrawala - 0.03, vUv.y) : 1.0;
        gl_FragColor = texture2D(tAdegan, vUv + g * uKuat * m);
        #include <colorspace_fragment>
      }`,
  })
  const adegan = new Scene()
  const bidang = new Mesh(new PlaneGeometry(2, 2), bahan)
  bidang.frustumCulled = false
  adegan.add(bidang)
  const kamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const ukuran = new Vector2()
  let berikut = 0

  return {
    /** Titik dalam pecahan layar (0..1, y ke atas). */
    tambah(x: number, y: number, kuat: number) {
      const i = berikut++ % maks
      riak[i].set(x, y, 0, kuat)
      umur[i] = 0
      kekuatan[i] = kuat
    },
    /** Majukan umur riak; `true` bila masih ada riak yang terlihat. */
    jalan(dt: number) {
      let ada = false
      for (let i = 0; i < maks; i++) {
        umur[i] += dt
        const sisa = 1 - umur[i] / IDLE.riak.umur
        riak[i].z = umur[i] * IDLE.riak.cepat
        riak[i].w = sisa > 0 ? kekuatan[i] * sisa * sisa : 0
        if (riak[i].w > 0) ada = true
      }
      return ada
    },
    /** Render adegan lewat riak. `cakrawala` (0..1 dari bawah) membatasi riak ke laut Bab 1. */
    render(scene: Scene, cam: Camera, aspek: number, cakrawala: number | null) {
      renderer.getDrawingBufferSize(ukuran)
      if (target.width !== ukuran.x || target.height !== ukuran.y)
        target.setSize(ukuran.x, ukuran.y)
      bahan.uniforms.uAspek.value = aspek
      bahan.uniforms.uMasker.value = cakrawala === null ? 0 : 1
      bahan.uniforms.uCakrawala.value = cakrawala ?? 0
      bahan.uniforms.uKuat.value = IDLE.riak.kuat
      renderer.setRenderTarget(target)
      renderer.render(scene, cam)
      renderer.setRenderTarget(null)
      renderer.render(adegan, kamera)
    },
    buang() {
      target.dispose()
      bidang.geometry.dispose()
      bahan.dispose()
    },
  }
}
