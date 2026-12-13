import {
  SRGBColorSpace,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Camera,
  type WebGLRenderer,
} from 'three'
import { TR } from '../config'

/** Pembiasan seluruh lensa hanya ketika kamera menembus permukaan air. */
export function buatLensa(renderer: WebGLRenderer) {
  const target = new WebGLRenderTarget(1, 1, { colorSpace: SRGBColorSpace })
  const bahan = new ShaderMaterial({
    uniforms: {
      tAdegan: { value: target.texture },
      uAspek: { value: 1 },
      uBias: { value: 0 },
      uFase: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tAdegan;
      uniform float uAspek, uBias, uFase;
      varying vec2 vUv;
      void main() {
        vec2 p=(vUv-.5)*vec2(uAspek,1.);
        float r=length(p);
        float q=sin(p.y*25.+p.x*13.+uFase)+sin(p.x*17.-uFase*.57);
        vec2 bias=p*(sin(r*32.-uFase*2.+q)*.045-.06)+vec2(q*.004,cos(p.x*24.+uFase)*.006);
        gl_FragColor=texture2D(tAdegan,vUv+bias*uBias/vec2(uAspek,1.));
        #include <colorspace_fragment>
      }`,
  })
  const adegan = new Scene()
  const bidang = new Mesh(new PlaneGeometry(2, 2), bahan)
  bidang.frustumCulled = false
  adegan.add(bidang)
  const kamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const ukuran = new Vector2()

  return {
    render(scene: Scene, cam: Camera, aspek: number, bias: number, fase: number) {
      renderer.getDrawingBufferSize(ukuran)
      if (target.width !== ukuran.x || target.height !== ukuran.y)
        target.setSize(ukuran.x, ukuran.y)
      bahan.uniforms.uAspek.value = aspek
      bahan.uniforms.uBias.value = bias * TR.bias
      bahan.uniforms.uFase.value = fase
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
