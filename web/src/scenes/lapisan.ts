import {
  Float32BufferAttribute,
  DirectionalLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Scene,
  Texture,
  type PerspectiveCamera,
  type Vector3,
  type Material,
  type BufferGeometry,
} from 'three'
import type { Pose } from './camera/path'

export type Tekstur = (nama: string) => Texture
export interface Bingkai extends Pose {
  s: number
  waktu: number
  cam: PerspectiveCamera
  aspek: number
}

/** Bidang transparan dekoratif, dengan kedalaman untuk parallax. */
export function lukisan(t: Texture, urutan: number) {
  const bahan = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
  const obj = new Mesh(new PlaneGeometry(), bahan)
  obj.renderOrder = urutan
  return obj
}

export function biasTerumbu(obj: ReturnType<typeof panorama>) {
  const waktu = { value: 0 },
    cahaya = { value: 1 }
  obj.material.onBeforeCompile = (shader) => {
    shader.uniforms.jamAir = waktu
    shader.uniforms.sinarAir = cahaya
    shader.fragmentShader =
      'uniform float jamAir,sinarAir;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
#include <map_fragment>
vec2 p=vMapUv*vec2(74.,28.);
float caustic=sin(p.x+sin(p.y+jamAir)+jamAir*.73)+sin(p.y*1.6+sin(p.x-jamAir*.6));
diffuseColor.rgb*=.95+.34*sinarAir*pow(max(0.,caustic*.5),4.);
`,
      )
  }
  return (t: number, daya: number) => {
    waktu.value = t
    cahaya.value = daya
  }
}

/** Tepi transparan mengikuti UV, termasuk ketika bidang sedang miring atau melintasi lensa. */
export function panorama(t: Texture, urutan: number, tepi: number, dasar = tepi) {
  const bentuk = new PlaneGeometry(1, 1, 30, 22)
  const uv = bentuk.attributes.uv
  const warna = []
  for (let i = 0; i < uv.count; i++) {
    const x = uv.getX(i),
      y = uv.getY(i)
    const jarak = Math.min(x, 1 - x, 1 - y)
    const a = Math.min(1, jarak / tepi, y / dasar)
    warna.push(1, 1, 1, a * a * (3 - 2 * a))
  }
  bentuk.setAttribute('color', new Float32BufferAttribute(warna, 4))
  const obj = new Mesh(
    bentuk,
    new MeshBasicMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false }),
  )
  obj.renderOrder = urutan
  return obj
}

export function proyeksi(el: HTMLElement, titik: Vector3, kamera: PerspectiveCamera) {
  titik.project(kamera)
  el.style.left = (1 + titik.x) * 50 + '%'
  el.style.top = (1 - titik.y) * 50 + '%'
}

export function bersihkan(scene: Scene) {
  const bahan = new Set<Material>()
  const bentuk = new Set<BufferGeometry>()
  scene.traverse((obj) => {
    if (obj instanceof DirectionalLight) obj.shadow.dispose()
    if (obj instanceof InstancedMesh) obj.dispose()
    if ('geometry' in obj && 'material' in obj) {
      bentuk.add(obj.geometry as BufferGeometry)
      bahan.add(obj.material as Material)
    }
  })
  bentuk.forEach((g) => g.dispose())
  bahan.forEach((m) => m.dispose())
  scene.clear()
}
