import {
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Scene,
} from 'three'
import { IDLE, PETA, PIN_KAMPUNG, TR } from './config'
import { gelombangGLSL, type buatRiak } from './effects/riak'
import type { JejakPenyu } from './penyu'
import { langkah } from './camera/path'
import { proyeksi, type Bingkai, type Tekstur } from './lapisan'

/** Satu permukaan untuk ombak dekat, laut lepas dan atol. Pin memakai koordinat UV yang sama. */
export function buatLaut(
  scene: Scene,
  t: Tekstur,
  panggung: HTMLElement,
  riak: ReturnType<typeof buatRiak>,
) {
  const lepas = t('transisi-laut-atas')
  lepas.wrapS = lepas.wrapT = RepeatWrapping
  const u = {
    peta: { value: t('bab2-02-pulau') },
    lepas: { value: lepas },
    dangkal: { value: t('bab1-04-laut') },
    waktu: { value: 0 },
    udara: { value: 0 },
    horizon: { value: 0 },
    selam: { value: 0 },
    skala: { value: new Vector2(PETA.lebar, PETA.tinggi) },
    posisi: { value: new Vector2() },
    arah: { value: new Vector2() },
    riak: { value: riak.gelombang },
    kuatRiak: { value: IDLE.riak.kuat },
    ukuran: { value: 1 },
    gelombang: { value: 1 },
    bias: { value: 1 },
  }
  const bidang = new PlaneGeometry(2, 2, 112, 112)
  bidang.rotateX(-Math.PI / 2)
  // Jaring rapat di sekitar penyu dan jarang di cakrawala.
  const pos = bidang.attributes.position
  const tepi = (x: number) => x * (19 + 24 * x * x + 720 * x ** 16)
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, tepi(pos.getX(i)), 0, tepi(pos.getZ(i)))
  const laut = new Mesh(
    bidang,
    new ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
      uniform float waktu, udara, gelombang;
      ${gelombangGLSL}
      varying vec3 dunia;
      varying vec4 clip;
      void main(){
        dunia=position;
        if(udara<1.) dunia.y+=usap(position.xz).z*(1.-udara)*2.;
        dunia.y+=gelombang*(1.-udara)*.023*(sin(position.x*2.+position.z*3.-waktu*1.7)+sin(position.z*4.+waktu));
        clip=projectionMatrix*modelViewMatrix*vec4(dunia,1.);
        gl_Position=clip;
      }
    `,
      fragmentShader: /* glsl */ `
      uniform sampler2D peta, lepas, dangkal;
      uniform float waktu, udara, horizon, selam, ukuran, gelombang, bias;
      uniform vec2 skala, posisi, arah;
      ${gelombangGLSL}
      varying vec3 dunia;
      varying vec4 clip;
      void main(){
        vec2 layar=clip.xy/clip.w*.5+.5;
        vec2 p=dunia.xz;
        float t=waktu*.74;
        float a=sin(p.x*2.6+p.y*5.+t)+sin(p.y*7.-p.x*1.4-t*1.51);
        float b=sin(p.y*3.2-t+sin(p.x*1.9+t))+sin(5.*p.x-t*1.2);
        vec2 ombak=vec2(b,a)*gelombang;
        vec2 uv=vec2(.5)+vec2(p.x,-p.y)/skala;
        vec2 sisi=min(uv,1.-uv);
        float sambung=smoothstep(.002,.104,min(sisi.x,sisi.y));
        vec3 dalam=texture2D(lepas,p*vec2(.021,-.037)+ombak*.00085).rgb;
        vec3 atol=texture2D(peta,uv+ombak*.00024).rgb;
        vec3 c=mix(dalam,atol,sambung);
        if(udara<1.){
          vec2 q=vec2(layar.x,layar.y/max(horizon,.59));
          q.y=q.y*.77+.23;
          vec3 gerak=usap(p);
          vec2 belok=gerak.xy*vec2(.82,.48);
          vec3 pasir=texture2D(dangkal,q+ombak*vec2(.002,.004)+belok).rgb;
          float kilap=pow(max(a*.5,0.),9.)*pow(max(.0,1.-abs(layar.x-.26)),6.);
          float lereng=dot(gerak.xy,vec2(-.45,.89));
          pasir*=1.+clamp(lereng*21.,-.46,.46);
          pasir+=vec3(.72,.95,1.)*max(0.,gerak.z*6.+lereng*4.)*(.8+.2*b);
          c=mix(pasir+vec3(.83,.74,.5)*kilap,c,udara);
          c=mix(c,vec3(.86,.91,.93),smoothstep(47.,240.,length(p))*(1.-udara));
        }
        float menyelam=smoothstep(.17,.56,selam);
        if(menyelam>0.){
          vec3 riak=texture2D(lepas,p*vec2(.14,-.26)+ombak*.015*bias).rgb;
          vec3 laguna=vec3(.006,.31,.37)+riak*vec3(.24,.98,1.08);
          float sinar=1.-smoothstep(.0,.24,abs(a*.72+b*.38));
          laguna+=vec3(.16,.42,.38)*sinar*.45;
          c=mix(c,laguna,menyelam);
        }
        vec2 d=(p-posisi)/max(.1,ukuran);
        float radius=length(d);
        float jejak=sin(17.*radius-waktu*3.1+b*.8+a*.4)*.5+.5;
        float lingkar=smoothstep(.62,1.03,radius)*(1.-smoothstep(1.03,2.5,radius));
        vec2 pusat=d-vec2(.21,.29)-ombak*.035;
        vec2 lokal=vec2(dot(pusat,arah),dot(pusat,vec2(-arah.y,arah.x)));
        float badan=exp(-dot(lokal*lokal,vec2(1.1,1.8)));
        vec2 leher=lokal-vec2(1.26,0.);
        float kepala=exp(-dot(leher,leher)*5.);
        vec2 sirip=vec2(lokal.x-.25,abs(lokal.y)-.97);
        float dayung=exp(-dot(sirip*sirip,vec2(6.,2.8)));
        c*=1.-(.66*badan+.31*kepala+.24*dayung)*(1.-menyelam);
        c+=vec3(.29,.59,.64)*lingkar*pow(jejak,4.)*.3*(.56+.22*a)*(1.-menyelam);
        float tembus=smoothstep(.43,.60,selam+.032*a+.04*(layar.y-.5));
        gl_FragColor=vec4(c,1.-tembus);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
  laut.renderOrder = -80
  scene.add(laut)
  const pin = Object.entries(PIN_KAMPUNG).map(([id, [x, y]]) => ({
    el: panggung.querySelector<HTMLElement>('[data-pin="' + id + '"]')!,
    titik: new Vector3((x / 100 - 0.5) * PETA.lebar, 0, (y / 100 - 0.5) * PETA.tinggi),
  }))
  const v = new Vector3()
  return ({ cam, terbang, selam, waktu }: Bingkai, h: number, penyu: JejakPenyu) => {
    laut.visible = selam < 0.7 && cam.position.y > 0.06
    u.waktu.value = waktu
    u.udara.value = langkah(terbang, 0.135, 0.38)
    u.selam.value = selam
    u.horizon.value = h
    u.posisi.value.set(penyu.posisi.x, penyu.posisi.z)
    u.arah.value.set(Math.cos(penyu.arah), -Math.sin(penyu.arah))
    u.ukuran.value = penyu.r
    u.kuatRiak.value = IDLE.riak.kuat
    u.gelombang.value = TR.gelombang
    u.bias.value = TR.bias
    if (terbang > 0.7 && selam < 0.4)
      for (const { el, titik } of pin) {
        proyeksi(el, v.copy(titik), cam)
        if (el.getAttribute('aria-expanded') === 'true') {
          panggung.style.setProperty('--pin-x', el.style.left)
          panggung.style.setProperty('--pin-y', el.style.top)
        }
      }
  }
}
