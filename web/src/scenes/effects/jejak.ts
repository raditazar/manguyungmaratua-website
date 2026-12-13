import {
  InstancedMesh,
  MathUtils,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  type Scene,
} from 'three'
import { langkahPantai, PAN_PASIR } from '../camera/path'
import { tinggiPandang } from '../tata'
import type { Bingkai } from '../lapisan'
import { ARAH_PASIR, belokanPenyu, KETUKAN_BELOK } from './pulang'

// Kamera pantai melihat ke bawah 16 derajat. Bidang pasir tepat di bawah perut penyu.
const sudut = MathUtils.degToRad(16)
const jarak = 5.15
const turun = tinggiPandang(jarak) * 0.255
const z = -27 - jarak * Math.cos(sudut) + turun * Math.sin(sudut)
const y = 3 - jarak * Math.sin(sudut) - turun * Math.cos(sudut)
export const TINGGI_PASIR = y - 0.115
export const SIRIP = {
  bahu: 0.59,
  pangkal: 0.53,
  pusat: 0.55,
  panjang: 0.76,
  lebar: 0.264,
  tekuk: 1.75,
  miring: 0.87,
  lancip: 0.32,
  offset: -0.066,
}
const MAKS_TAPAK = 64
// Hanya tiga tekanan awal belokan yang menyentuh pasir sebelum buih.
const TAPAK_BELOK = 3

export function lintasanPasir(aspek: number, tahap: number) {
  const potret = aspek < 0.95
  const mulai = potret ? 0.22 : 0.135
  const akhir = potret ? 0.48 + tahap * 0.12 : 0.255 + tahap * 0.306
  const lebar = tinggiPandang(jarak) * aspek
  const r = Math.min(0.367, aspek * 0.72)
  const panjang = PAN_PASIR + lebar * (akhir - mulai)
  // Satu ketukan per sirip. Selesaikan satu pasangan sebelum berhenti.
  const ketukan = Math.min(MAKS_TAPAK, 2 * Math.max(1, Math.round(panjang / (2.1 * r))))
  return {
    mulai,
    akhir,
    x: 12 + (mulai - 0.5) * lebar,
    y: TINGGI_PASIR + 0.31 * r,
    z,
    r,
    panjang,
    ketukan,
  }
}

export function kontakSirip(lintasan: ReturnType<typeof lintasanPasir>, i: number) {
  const sisi = i % 2 === 0 ? 1 : -1
  const { r, x, z, panjang, ketukan } = lintasan
  const tekan = i + 0.44
  const pusat =
    i < ketukan
      ? { x: x + (panjang * tekan) / ketukan, z, arah: ARAH_PASIR }
      : belokanPenyu(lintasan, (tekan - ketukan) / KETUKAN_BELOK)
  const { arah } = pusat
  const bahu = SIRIP.bahu * r
  const pangkal = SIRIP.pangkal * r * sisi
  return {
    x: pusat.x + bahu * Math.cos(arah) + pangkal * Math.sin(arah),
    z: pusat.z + pangkal * Math.cos(arah) - bahu * Math.sin(arah),
    putar: arah - 0.2 * sisi,
  }
}

/** Cetakan tinggal di koordinat pantai. Scroll hanya mengubah jumlah dan kedalaman bekasnya. */
export function buatJejak(scene: Scene, tahap: number) {
  const u = { gerak: { value: 0 }, surut: { value: 0 } }
  const bahan = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: u,
    vertexShader: `
      varying vec2 p;
      varying float giliran;
      void main(){
        giliran=float(gl_InstanceID);
        float sisi=mod(giliran,2.)<.5?1.:-1.;
        p=vec2(position.x,-position.y*sisi);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      varying float giliran;
      uniform float gerak,surut;
      void main(){
        // Kontur mengikuti profil melengkung dan ujung runcing geometri dayung.
        float z=(p.y-${SIRIP.pusat})/${SIRIP.panjang};
        float x=((p.x-(${SIRIP.offset}))/${SIRIP.lebar}+${SIRIP.tekuk}*z*z+${SIRIP.miring}*z)/(1.-${SIRIP.lancip}*z);
        float kontur=length(vec2(x,z))+.025*sin(p.y*37.+giliran);
        float ujung=smoothstep(-.49,-.09,z)*(1.-smoothstep(.92,1.06,z));
        float tekan=smoothstep(.27,.86,gerak-giliran);
        float lekuk=1.-smoothstep(.6,1.08,kontur);
        float tepi=1.-smoothstep(.02,.28,abs(kontur-1.06));
        float terang=tepi*smoothstep(-.35,.4,-x);
        float dalam=.38*lekuk+.2*tepi*(1.-terang);
        vec3 c=mix(vec3(.22,.098,.031),vec3(1.,.93,.68),terang);
        gl_FragColor=vec4(c,(dalam+.56*terang)*ujung*tekan*surut);
        #include <colorspace_fragment>
      }`,
  })
  const cetak = new InstancedMesh(new PlaneGeometry(1.95, 3.1), bahan, MAKS_TAPAK + TAPAK_BELOK)
  cetak.renderOrder = -20
  cetak.frustumCulled = false
  scene.add(cetak)
  const lokasi = new Object3D()
  let aspekLalu = 0
  let ketukan = 0
  return ({ jalan, menujuAir, senja, aspek }: Bingkai) => {
    cetak.visible = jalan > 0 && senja < 0.41
    if (!cetak.visible) return
    if (aspek !== aspekLalu) {
      const lintasan = lintasanPasir(aspek, tahap)
      ketukan = lintasan.ketukan
      for (let i = 0; i < ketukan + TAPAK_BELOK; i++) {
        const kontak = kontakSirip(lintasan, i)
        lokasi.position.set(kontak.x, TINGGI_PASIR, kontak.z)
        lokasi.rotation.set(-Math.PI / 2, kontak.putar, 0, 'YXZ')
        lokasi.scale.setScalar(lintasan.r)
        lokasi.updateMatrix()
        cetak.setMatrixAt(i, lokasi.matrix)
      }
      cetak.instanceMatrix.needsUpdate = true
      aspekLalu = aspek
    }
    const belok = menujuAir * KETUKAN_BELOK
    cetak.count = ketukan + Math.min(TAPAK_BELOK, Math.ceil(belok))
    u.gerak.value = langkahPantai(jalan) * ketukan + belok
    u.surut.value = 1 - MathUtils.smoothstep(senja, 0.21, 0.41)
  }
}
