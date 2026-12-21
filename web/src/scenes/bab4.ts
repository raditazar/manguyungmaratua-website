import {
  Color,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  type Scene,
  type PerspectiveCamera,
} from 'three'
import { URUTAN_KLASTER } from '@/types/contract'
import { CAHAYA_KLASTER, TR } from './config'
import { langkah } from './camera/path'
import { biasTerumbu, panorama, type Bingkai, type Tekstur } from './lapisan'
import { tinggiPandang } from './tata'

const warna = {
  saintek: 0x657dff,
  soshum: 0xffba46,
  agro: 0x64e98b,
  medika: 0xff72ac,
  multidisipliner: 0xffe7ad,
}

export function buatKlaster(
  scene: Scene,
  cam: PerspectiveCamera,
  t: Tekstur,
  panggung: HTMLElement,
) {
  const terumbu = panorama(t('bab4-02-terumbu'), -35, 0.035, 0.07)
  scene.add(terumbu)
  const bias = biasTerumbu(terumbu)
  const cahaya = URUTAN_KLASTER.map((k, i) => {
    const el = panggung.querySelector<HTMLElement>('[data-cahaya="' + k + '"]')!
    const u = {
      warna: { value: new Color(warna[k]) },
      daya: { value: 0 },
      sorot: { value: 0 },
      waktu: { value: 0 },
    }
    const lampu = new Mesh(
      new PlaneGeometry(),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: u,
        vertexShader: `varying vec2 v;
        void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;
        uniform float daya,waktu;
        uniform vec3 warna;
        void main(){
          float r=length(v)*2.;
          float bias=.06*sin(v.x*13.+waktu)+.034*sin(v.y*17.-waktu);
          float halo=1.-smoothstep(.08,.97,r+bias);
          float pijar=pow(max(0.,1.-r),3.);
          vec2 grid=v*9.;
vec2 cell=floor(grid);
float seed=fract(sin(dot(cell,vec2(14.7,57.1)))*437.2);
vec2 dust=fract(grid)-.5-.32*vec2(sin(waktu+seed*31.),cos(.74*waktu+seed*23.));
float motes=(1.-smoothstep(.012,.072,length(dust)))*smoothstep(.3,.95,seed)*(1.-smoothstep(.35,.94,r));
pijar+=motes*2.+exp(-r*r*48.);
vec3 c=warna+vec3(.46,.41,.3)*pijar;
          gl_FragColor=vec4(c,(.74*halo+.26*pijar)*daya);
          #include <colorspace_fragment>
        }`,
      }),
    )
    lampu.renderOrder = -15
    cam.add(lampu)
    return { el, lampu, u, k, i }
  })
  let terbuka = 0
  const pantulan = new Color(0)
  return ({ karang, dangkal, aspek, waktu }: Bingkai, dt: number) => {
    const masuk = langkah(karang, 0.17, 0.93)
    const keluar = langkah(dangkal, 0, 0.9)
    const aktif = masuk * (1 - keluar)
    terumbu.visible = aktif > 0
    pantulan.setRGB(0, 0, 0)
    if (terumbu.visible) {
      const w = tinggiPandang(16) * Math.max(aspek * 1.16, 1.65)
      terumbu.position.set(1.8, -9 - w * 0.088 - 11 * (1 - masuk) - 7 * dangkal, -30)
      terumbu.scale.set(w, w * 0.39, 1)
      terumbu.material.opacity = aktif
      bias(waktu, TR.cahaya)
    }
    const terang = langkah(karang, 0.54, 1) * (1 - langkah(dangkal, 0, 0.49))
    const pilih =
      cahaya.find((l) => l.el.getAttribute('aria-expanded') === 'true') ??
      cahaya.find((l) => l.el.hasAttribute('data-sorot'))
    const target = panggung.dataset.detail ? 1 : 0
    terbuka = dt ? terbuka + (target - terbuka) * (1 - Math.exp(-dt * 12)) : target
    terumbu.material.color.setRGB(0.95, 1, 1)
    for (const { el, lampu, u, k, i } of cahaya) {
      lampu.visible = terang > 0
      if (!lampu.visible) continue
      const [x, y, d] = aspek < 0.95 ? CAHAYA_KLASTER[k].m : CAHAYA_KLASTER[k].d
      const h = tinggiPandang(14 - i * 0.5)
      const fase = waktu * 0.66 - i * Math.PI * 0.4
      const giliran = Math.max(0, Math.cos(fase)) ** 5
      const tujuan = pilih ? (pilih.el === el ? 1 : 0) : giliran
      const kuat = dt ? u.sorot.value + (tujuan - u.sorot.value) * (1 - Math.exp(-dt * 9)) : tujuan
      u.sorot.value = kuat
      u.daya.value = terang * TR.cahaya * (0.67 - 0.24 * terbuka + (0.42 + 0.29 * terbuka) * kuat)
      u.waktu.value = waktu * 0.7 + i
      // Profil desktop memuat dua baris tambahan di bawah nama klaster.
      const potret = aspek < 0.95
      const cx = potret ? x + d / 2 : x + d / 2 - (k === 'agro' ? 5.5 : 0) - terbuka * 21.5
      const cy = potret
        ? y + (d * Math.min(aspek, 0.46)) / 2 - terbuka * 18.5
        : { saintek: 27, soshum: 34, agro: 68, medika: 73, multidisipliner: 54 }[k]
      lampu.position.set((cx * 0.01 - 0.5) * aspek * h, (0.5 - cy * 0.01) * h, -14 + i * 0.5)
      lampu.scale.setScalar(h * d * 0.01 * aspek * (1.36 + 0.18 * kuat))
      el.style.left = cx + '%'
      el.style.top = cy + '%'
      el.style.setProperty('--sorot', kuat.toFixed(2))
      const warna = u.warna.value,
        f = kuat * terang * TR.cahaya * 0.22
      pantulan.r += warna.r * f
      pantulan.g += warna.g * f
      pantulan.b += warna.b * f
    }
    terumbu.material.color.add(pantulan)
    return pantulan
  }
}
