import {
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  ShaderMaterial,
  SphereGeometry,
} from 'three'
import { acakTetap, type Seragam } from './partikel'

/** Dua kawanan kecil, satu geometri. Ekor mengibas lebih jauh daripada kepala. */
export function kawanan(waktu: Seragam) {
  // Potongan melintang dari moncong ke ekor. Pangkal ekor ramping dan siripnya bercabang.
  const profil = [
    [1, 0, 0],
    [0.85, 0.18, 0.09],
    [0.56, 0.32, 0.16],
    [0.23, 0.38, 0.19],
    [-0.12, 0.34, 0.15],
    [-0.46, 0.23, 0.11],
    [-0.78, 0.08, 0.06],
    [-0.9, 0.07, 0.04],
    [-1.33, 0.41, 0.02],
    [-1.1, 0, 0],
  ]
  const sisi = 12
  const g = new SphereGeometry(1, sisi, profil.length - 1)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const [x, tinggi, tebal] = profil[Math.floor(i / (sisi + 1))]
    const sudut = ((i % (sisi + 1)) / sisi) * 2 * Math.PI
    const lekuk = x < -1.2 ? 0.26 * Math.abs(Math.sin(sudut)) : 0
    pos.setXYZ(i, x + lekuk, Math.cos(sudut) * tinggi, Math.sin(sudut) * tebal)
  }
  const bahan = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { waktu, tampil: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float waktu;
      attribute float fase;
      varying float cahaya;
      varying vec2 tubuh;
      void main(){
        vec3 p=position;
        tubuh=p.xy;
        float ayun=sin(waktu*5.+fase-p.x*2.);
        p.z+=.17*ayun*pow(max(.0,.5-p.x),1.5);
        vec4 q=instanceMatrix*vec4(p,1.);
        q.y+=.36*sin(waktu*.77+fase)+.52*cos(waktu*.55+q.x*.32);
        q.x=mod(q.x+waktu*1.26+44.,126.)-44.;
        cahaya=clamp(.5-p.y*1.25+ayun*.1,.1,1.);
        gl_Position=projectionMatrix*modelViewMatrix*q;
      }`,
    fragmentShader: /* glsl */ `
      uniform float tampil;
      varying float cahaya;
      varying vec2 tubuh;
      void main(){
        vec3 warna=mix(vec3(.005,.04,.09),vec3(.34,.64,.61),cahaya);
        warna=mix(warna,vec3(.64,.47,.15),1.-smoothstep(-1.15,-.84,tubuh.x));
        float mata=length(tubuh-vec2(.64,.07));
        warna=mix(vec3(.004,.028,.05),warna,smoothstep(.05,.105,mata));
        gl_FragColor=vec4(warna,tampil);
        #include <colorspace_fragment>
      }`,
  })
  const ikan = new InstancedMesh(g, bahan, 28)
  const { acak } = acakTetap(9)
  const fase = []
  for (let i = 0; i < ikan.count; i++) {
    const ukuran = 0.29 + acak() * 0.41
    const kedua = i >= 14
    const x = (kedua ? 37 : -14) + acak() * 12
    const y = (kedua ? -10 : -19) + acak() * 3.3
    ikan.setMatrixAt(
      i,
      new Matrix4().makeScale(ukuran, ukuran, ukuran).setPosition(x, y, -32 - acak() * 3),
    )
    fase.push(acak() * 6.28)
  }
  g.setAttribute('fase', new InstancedBufferAttribute(new Float32Array(fase), 1))
  ikan.frustumCulled = false
  ikan.renderOrder = -22
  return ikan
}
