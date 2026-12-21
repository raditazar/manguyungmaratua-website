import {
  DirectionalLight,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
  ShadowMaterial,
  Vector2,
  Vector3,
  type Scene,
} from 'three'
import { IDLE, PETA, PIN_KAMPUNG, TR } from './config'
import { gelombangGLSL, type buatRiak } from './effects/riak'
import type { JejakPenyu } from './penyu'
import { langkah } from './camera/path'
import { proyeksi, type Bingkai, type Tekstur } from './lapisan'

// Cahaya dibiaskan ke bawah saat masuk air. Bayangan jatuh di pasir di bawah penyu.
function bayanganLaguna(scene: Scene) {
  const pagi = new DirectionalLight(0xffedc5, 1)
  pagi.castShadow = true
  pagi.shadow.mapSize.set(512, 512)
  Object.assign(pagi.shadow.camera, {
    left: -2.7,
    right: 2.7,
    top: 2.7,
    bottom: -2.7,
    near: 0.1,
    far: 16,
  })
  pagi.shadow.camera.updateProjectionMatrix()
  pagi.shadow.bias = -0.0004
  pagi.shadow.radius = 7
  const dasar = new Mesh(
    new PlaneGeometry(7, 7, 22, 22).rotateX(-Math.PI / 2),
    new ShadowMaterial({ color: 0x023d49, depthWrite: false }),
  )
  dasar.receiveShadow = true
  dasar.renderOrder = -79
  scene.add(pagi, pagi.target, dasar)
  return ({ terbang, matahari, waktu }: Bingkai, penyu: JejakPenyu) => {
    const kekuatan = 1 - langkah(terbang, 0.16, 0.62)
    dasar.visible = pagi.visible = kekuatan > 0
    if (!dasar.visible) return
    const { x, z } = penyu.posisi
    dasar.position.set(x, -0.41 * penyu.r, z)
    pagi.target.position.copy(dasar.position)
    pagi.position.copy(dasar.position).addScaledVector(matahari, 5)
    pagi.position.y = dasar.position.y + 5.6
    dasar.material.opacity = kekuatan * TR.bayang
    const titik = dasar.geometry.attributes.position
    for (let i = 0; i < titik.count; i++) {
      const a = titik.getX(i) + x,
        b = titik.getZ(i) + z
      titik.setY(
        i,
        0.024 * Math.sin(a * 7 + b * 4 + waktu * 2) + 0.016 * Math.sin(b * 11 - waktu * 2.4),
      )
    }
    titik.needsUpdate = true
  }
}

// Relief dikodekan dari sepertiga tengah lukisan 2688 px. Nilai 0.5 menandai pantai.
const bentukAtol = `
  uniform sampler2D relief;
  vec2 koordinatRelief(vec2 uv){return vec2(3.*uv.x-1.,uv.y);}
`

/** Satu permukaan untuk ombak dekat, laut lepas dan atol. Pin memakai koordinat UV yang sama. */
export function buatLaut(
  scene: Scene,
  t: Tekstur,
  panggung: HTMLElement,
  riak: ReturnType<typeof buatRiak>,
  surya: Vector2,
) {
  const bayang = bayanganLaguna(scene)
  const lepas = t('transisi-laut-atas')
  lepas.wrapS = lepas.wrapT = RepeatWrapping
  const u = {
    peta: { value: t('bab2-02-pulau') },
    relief: { value: t('bab2-relief') },
    jauh: { value: t('bab1-03-pulau-jauh') },
    aspek: { value: 1 },
    angin: { value: 0 },
    tutup: { value: 0 },
    awan: { value: t('bab2-05-awan-dekat') },
    surya: { value: surya },
    proyeksiAir: { value: new Vector2() },
    lepas: { value: lepas },
    dangkal: { value: t('bab1-04-laut') },
    waktu: { value: 0 },
    udara: { value: 0 },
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
  const bidang = new PlaneGeometry(2, 2, 176, 176)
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
      uniform vec2 skala;
      ${bentukAtol}
      ${gelombangGLSL}
      varying vec3 dunia;
      varying vec4 clip;
      void main(){
        dunia=position;
        if(udara<1.) dunia.y=permukaanPagi(position.xz,waktu,gelombang,udara,usap(position.xz));
        if(udara>0. && abs(position.x)<skala.x*.19 && abs(position.z)<skala.y*.45){
          vec2 uvPeta=.5+vec2(position.x,-position.z)/skala;
          float h=textureLod(relief,koordinatRelief(uvPeta),2.).r;
          dunia.y+=udara*max(0.,h-.42)*.63;
        }
        clip=projectionMatrix*modelViewMatrix*vec4(dunia,1.);
        gl_Position=clip;
      }
    `,
      fragmentShader: /* glsl */ `
      uniform sampler2D peta, lepas, dangkal, awan, jauh;
      uniform float angin,tutup,waktu, udara, selam, ukuran, gelombang, bias,aspek;
      uniform vec2 skala, posisi, arah,surya,proyeksiAir;
      ${bentukAtol}
      ${gelombangGLSL}
      varying vec3 dunia;
      varying vec4 clip;
      float tepiAwan(vec2 p){return 1.-smoothstep(.40,.5,max(abs(p.x),abs(p.y)));}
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
        vec3 atol=texture2D(peta,uv).rgb;
        vec2 tanah=koordinatRelief(uv);
        float mask=1.-smoothstep(.47,.5,abs(tanah.x-.5));
        float h=texture2D(relief,tanah).r*mask;
        float darat=smoothstep(.39,.53,h);
        vec2 offset=vec2(-proyeksiAir.x*3.,1.)*.0028;
        float depan=texture2D(relief,tanah+offset).r;
        float belakang=texture2D(relief,tanah-offset).r;
        float lerengPulau=clamp((belakang-depan)*1.5,-.36,.36)*mask;
        float tekstur=h-.5*(depan+belakang);
        atol*=1.+lerengPulau+.62*darat*tekstur;
        atol+=vec3(.105,.095,.05)*max(lerengPulau,0.);
        float buih=(1.-smoothstep(.025,.095,abs(h-.407)))*(.5+.25*a);
        atol+=vec3(.19,.23,.19)*buih;
        vec3 c=mix(dalam,atol,sambung);
        if(udara<1.){
          // Proyeksi tetap dari permukaan awal. Pola pasir tidak mengikuti layar saat kamera naik.
          float jarak=max(3.,13.-p.y);
          vec2 q=vec2(.245+(p.x/jarak+proyeksiAir.x)*proyeksiAir.y,1.-3.83/jarak);
          vec3 gerak=usap(p);
          vec2 belok=gerak.xy*vec2(.82,.48);
          vec3 pasir=texture2D(dangkal,q+ombak*vec2(.0014,.0026)+belok).rgb;
          float jalur=layar.x-surya.x+.012*b;
          float kilap=pow(max(a*.5,0.),9.)*exp(-jalur*jalur*74.)*(1.-smoothstep(11.,36.,jarak));
          float caustic=sin(p.x*6.+1.7*b+t)+sin(p.y*7.+a-t*.87);
          pasir+=vec3(.17,.23,.14)*pow(max(0.,.5*caustic),6.)*smoothstep(.25,.8,2.7/jarak);
          pasir*=1.+.033*a+.022*b;
          float lereng=dot(gerak.xy,vec2(-.45,.89));
          pasir*=1.+clamp(lereng*21.,-.46,.46);
          pasir+=vec3(.72,.95,1.)*max(0.,gerak.z*6.+lereng*4.)*(.8+.2*b);
          // Air dekat berakhir sebelum garis pantai. Daratan selalu berasal dari satu peta.
          float batas=smoothstep(.008,.32,min(min(q.x,1.-q.x),q.y)+a*.024);
          float dekat=(1.-smoothstep(.008,.083,length(uv-.5)))*(1.-smoothstep(.008,.63,udara));
          float kilau=texture2D(lepas,p*vec2(.042,-.061)+ombak*.002).g;
          c*=1.+(kilau-.24)*.35*(1.-darat)*(1.-udara);
          c=mix(c,pasir+vec3(.94,.76,.41)*kilap,batas*dekat*(1.-darat));
          float kabut=smoothstep(24.,155.,length(p))*(1.-udara);
          c=mix(c,vec3(.36,.67,.78),kabut);
          // Batasi frekuensi pantulan di cakrawala agar tidak berkedip saat kamera naik.
          float riakJauh=sin(layar.y*420.+sin(layar.x*51.+t)+t*2.)+.43*sin(layar.x*140.-layar.y*240.+t);
          vec2 uf=vec2((layar.x-.5)*min(1.85,aspek*1.15)+.5+.004*riakJauh,
            .28+14.*cameraPosition.y/max(1.,cameraPosition.z-p.y)+.035*riakJauh);
          vec4 pantul=texture2D(jauh,uf);
          c=mix(c,pantul.rgb*vec3(.7,.91,1.),pantul.a*kabut*(1.-smoothstep(.35,.95,uf.y))*.62);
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
        if(dot(d,d)<28.){
          float buritan=-dot(d,arah);
          float sisiPenyu=dot(d,vec2(-arah.y,arah.x));
          float jarakV=abs(sisiPenyu)-.74-.33*buritan+.06*a+.04*b;
          float pecah=.5+.5*sin(buritan*5.2-waktu*4.5+sisiPenyu*3.+b);
          float jejak=(1.-smoothstep(.015,.19,abs(jarakV)))*smoothstep(-.6,.44,buritan)*(1.-smoothstep(.32,4.6,buritan));
          float busa=1.-smoothstep(.02,.36,length(vec2(buritan+.3,abs(sisiPenyu)-1.25))+.05*a);
          c*=1.-.42*exp(-dot(d,d)*1.25)*(1.-menyelam);
          c+=vec3(.45,.76,.7)*(jejak*(.22+.64*pecah)+busa*pecah*.54)*(1.-menyelam);
        }
        if(tutup>0.){
          vec2 q=(layar-.5)*vec2(aspek,1.);
          vec2 arahBayang=normalize(vec2(proyeksiAir.x,-1.));
          for(int i=0;i<2;i++){
            float j=float(i);
            vec2 ukuranAwan=vec2(1.,1.7778)/(max(aspek,1.3)*(1.04+j*.22)*(1.+selam));
            vec2 sampel=(q-vec2(.13*sin(angin*(.065+.061*j)+j*2.),.032*cos(angin*.12+j)))*ukuranAwan;
            if(i==0)sampel.x=-sampel.x;
            vec2 jarak=arahBayang*(.036+j*.034);
            vec4 cat=texture2D(awan,.5+sampel);
            vec2 jejakAwan=sampel-jarak*ukuranAwan*vec2(2.*j-1.,1.);
            float bayang=texture2D(awan,.5+jejakAwan,1.5).a*tepiAwan(jejakAwan);
            float kabut=tutup*(.64+j*.36);
            c*=1.-bayang*kabut*.46*smoothstep(.17,.42,length(q-jarak));
            c=mix(c,cat.rgb,cat.a*tepiAwan(sampel)*kabut*smoothstep(.17,.42,length(q)));
          }
        }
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
  return (bingkai: Bingkai, penyu: JejakPenyu) => {
    const { cam, terbang, selam, waktu, aspek } = bingkai
    bayang(bingkai, penyu)
    laut.visible = selam < 0.7 && cam.position.y > 0.06
    if (!laut.visible) return
    u.waktu.value = waktu
    u.aspek.value = aspek
    u.angin.value = waktu * TR.angin
    u.tutup.value = TR.awan * langkah(terbang, 0.22, 0.76) * (1 - langkah(selam, 0, 0.34))
    u.udara.value = bingkai.udara
    u.selam.value = selam
    u.proyeksiAir.value.set(bingkai.matahari.x / bingkai.matahari.z, 0.88 / Math.max(0.82, aspek))
    // Di ketinggian rendah satu satuan laut hanya mencakup sebagian kecil laguna.
    const zoom = 1 / (0.024 + 0.976 * langkah(terbang, 0, 0.84) ** 1.65)
    u.skala.value.set(PETA.lebar * zoom, PETA.tinggi * zoom)
    u.posisi.value.set(penyu.posisi.x, penyu.posisi.z)
    u.arah.value.set(Math.cos(penyu.arah), -Math.sin(penyu.arah))
    u.ukuran.value = penyu.r
    u.kuatRiak.value = IDLE.riak.kuat
    u.gelombang.value = TR.gelombang
    u.bias.value = TR.bias
    if (terbang > 0.7 && selam < 0.4)
      for (const { el, titik } of pin) proyeksi(el, v.copy(titik).multiplyScalar(zoom), cam)
  }
}
