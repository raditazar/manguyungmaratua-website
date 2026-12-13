import {
  DirectionalLight,
  MathUtils,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
  ShadowMaterial,
  Vector2,
  Vector3,
  Matrix3,
  type Scene,
} from 'three'
import type { Bingkai, Tekstur } from './lapisan'
import type { JejakPenyu } from './penyu'
import { tinggiPandang } from './tata'
import { buatJejak, TINGGI_PASIR } from './effects/jejak'

/** Arah cahaya pagi cocok dengan sorot di kiri laut. Bidang penerima mengikuti kontak perut. */
function buatBayangPenyu(scene: Scene) {
  const pagi = new DirectionalLight(0xffefcf, 1)
  pagi.castShadow = true
  pagi.shadow.mapSize.set(512, 512)
  Object.assign(pagi.shadow.camera, {
    left: -1.25,
    right: 1.25,
    top: 1.25,
    bottom: -1.25,
    near: 0.1,
    far: 10,
  })
  pagi.shadow.camera.updateProjectionMatrix()
  pagi.shadow.radius = 5
  pagi.shadow.bias = -0.0003
  const pasir = new Mesh(
    new PlaneGeometry(3, 3).rotateX(-Math.PI / 2),
    new ShadowMaterial({ color: 0x402111, depthWrite: false }),
  )
  pasir.receiveShadow = true
  pasir.renderOrder = -15
  scene.add(pagi, pagi.target, pasir)
  return (muncul: number, aktor: JejakPenyu) => {
    const kuat =
      MathUtils.smoothstep(muncul, 0.82, 0.98) * (1 - MathUtils.smoothstep(aktor.basah, 0.04, 0.86))
    pagi.visible = pasir.visible = kuat > 0
    if (!pasir.visible) return
    const { x, y, z } = aktor.posisi
    pasir.position.set(x, Math.min(TINGGI_PASIR, y - 0.3 * aktor.r), z)
    pagi.target.position.copy(pasir.position)
    pagi.position.set(x - 2.65, y + 2.75, z - 1.36)
    pasir.material.opacity = 0.48 * kuat
  }
}

/** Koordinat vertikal dihitung dari bawah layar. UV pantai mengikuti arah dan jarak kamera. */
export function buatPantai(scene: Scene, t: Tekstur, tahap: number) {
  const jejak = buatJejak(scene, tahap)
  const bayang = buatBayangPenyu(scene)
  const stripAir = t('transisi-laut-strip'),
    stripPasir = t('transisi-pasir-strip')
  stripAir.wrapS = stripPasir.wrapS = RepeatWrapping
  const u = {
    garis: { value: t('transisi-garis-air') },
    busa: { value: t('transisi-buih-dekat') },
    pagi: { value: t('bab6-01-langit-pagi') },
    tepi: { value: t('bab6-02-laut-tepi') },
    pantai: { value: t('bab6-03-pantai') },
    laut: { value: stripAir },
    pasir: { value: stripPasir },
    sore: { value: t('bab7-01-langit-senja') },
    ombak: { value: t('bab7-02-laut-senja') },
    waktu: { value: 0 },
    aspek: { value: 1 },
    naik: { value: 0 },
    menujuAir: { value: 0 },
    basah: { value: 0 },
    senja: { value: 0 },
    x: { value: 0 },
    cakrawala: { value: 0 },
    penyu: { value: new Vector2() },
    arah: { value: new Vector2() },
    r: { value: 0 },
    pandang: { value: new Matrix3() },
  }
  const vert = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`
  const gelombang = `
    uniform float waktu,aspek,naik;
    varying vec2 v;
    float batas(){
      float x=(v.x-.5)*aspek;
      return 1.14-1.28*smoothstep(.22,.78,naik)+.021*sin(x*12.+waktu*2.)+.011*sin(x*27.-waktu*2.4)+.026*sin(x*5.+waktu*.7);
    }`
  const lapis = (fragmentShader: string, order: number) => {
    const obj = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: u,
        depthWrite: false,
        depthTest: false,
        transparent: true,
        vertexShader: vert,
        fragmentShader: gelombang + fragmentShader,
      }),
    )
    obj.frustumCulled = false
    obj.renderOrder = order
    scene.add(obj)
    return obj
  }
  const latar = lapis(
    /*glsl*/ `
    uniform sampler2D garis,pagi,tepi,pantai,laut,pasir,sore,ombak;
    uniform float senja,x,cakrawala,r,menujuAir,basah;
    uniform mat3 pandang;
    uniform vec2 penyu,arah;
    void main(){
      float t=waktu*.78;
      float delta=v.y-batas();
      float ujung=smoothstep(-.009,.01,delta);
      if(ujung==0.) discard;
      float angkat=smoothstep(.49,.82,naik);
      float senjaLaut=smoothstep(.18,.96,senja);
      float langit=mix(.46,cakrawala,angkat);
      float sisi=(v.x-.5)*min(.94,aspek*.58);
      float a=sin(47.*v.y+11.*v.x+t)+.4*sin(87.*v.y-19.*v.x-t);
      float b=sin(69.*v.y-6.*v.x-t)+.6*sin(92.*v.y+15.*v.x+t);
      float k=smoothstep(.0,.33,senja);
      vec2 uv=vec2(sisi+.5,(v.y-langit)/(1.-langit));
      vec3 siang=texture2D(pagi,uv+vec2(.023*k,0.)).rgb;
      vec3 jingga=texture2D(sore,vec2(.5+sisi+.19*(1.-min(1.,aspek*.8))-.045*(1.-senja),uv.y*.91+.09)).rgb;
      vec3 c=mix(siang,jingga,smoothstep(.03,.89,senja));
      if(v.y<langit){
        float d=1.-v.y/langit;
        vec2 goyang=vec2(a*.002,b*.004)*(.2+d);
        float u=.5+sisi;
        float p=u+x*(.025+.042*d);
        float garisPantai=.36-.045*smoothstep(.44,.84,menujuAir)-.435*smoothstep(.09,.78,senja);
        float buih=.017*sin(7.*p+t)+.011*sin(16.*p-t*.7)+.013*sin(t*.88);
        float air=v.y-garisPantai+buih;
        vec2 uvLaut=vec2(p,1.-(langit-v.y)/(langit-garisPantai+.06));
        vec3 jauh=texture2D(laut,uvLaut+goyang).rgb;
        // Sisakan ruang geser pada lukisan tunggal. Strip di kejauhan boleh berulang.
        float uPantai=.5+.72*sisi+.15*tanh(x*.24);
        vec4 asli=texture2D(tepi,vec2(uPantai,uvLaut.y)+goyang);
        vec3 lautPagi=mix(asli.rgb,jauh,max(k,1.-asli.a));
        vec3 lautSenja=texture2D(ombak,vec2(.5+sisi+.19*(1.-min(1.,aspek*.8)),v.y/langit)+goyang).rgb;
        c=mix(lautPagi,lautSenja,senjaLaut);
        c+=vec3(.55,.49,.35)*pow(max(0.,.46*a+.26*b),9.)*(1.-d);
        c=mix(c,vec3(1.,.86,.6),.36*(1.-smoothstep(0.,.009,d)));
        if(air<.05){
          // Proyeksikan sinar kamera ke bidang yang sama dengan bekas sirip.
          vec3 ray=pandang*vec3((v-.5)*vec2(aspek,1.)*${tinggiPandang(1)},-1.);
          vec2 tanah=cameraPosition.xz+ray.xz*(${TINGGI_PASIR}-cameraPosition.y)/min(-.05,ray.y);
          vec2 uvPasir=vec2(.41+(tanah.x-12.)*.065,.435-.34*tanh((tanah.y+31.6)*.82));
          uvPasir=mix(vec2(uPantai,.8*(1.+(v.y-garisPantai)/.41)),uvPasir,smoothstep(.76,1.,naik));
          uvPasir.y=clamp(uvPasir.y,.04,.79);
          vec3 pasirKering=mix(texture2D(pantai,uvPasir).rgb,
                        texture2D(pasir,uvPasir).rgb,max(k,smoothstep(.93,.998,abs(uvPasir.x-.5)*2.)));
          pasirKering*=mix(vec3(1.),vec3(.79,.49,.34),senja);
          pasirKering*=.72+.28*smoothstep(.012,.083,-air);
          c=mix(pasirKering,c,smoothstep(-.009,.014,air));
          float bibir=1.-smoothstep(.003,.038,abs(air+.005*a));
          c=mix(c,vec3(.91,.96,.93),bibir*(.63+.19*b));
        }
        vec2 proyeksi=(v-penyu)*vec2(aspek,1.)/max(.001,r);
        // Kontak pendek di bawah perut melengkapi bayangan seluruh siluet di pasir.
        vec2 pijak=proyeksi-vec2(.015,-.34);
        float kontak=exp(-dot(pijak*pijak,vec2(1.04,5.8)));
        c*=1.-kontak*.84*smoothstep(.52,.86,naik)*(1.-.56*basah);
        if(basah>0.){
          // Jejak air membuka ke belakang, makin mendatar saat kamera mengarah ke cakrawala.
          vec2 q=proyeksi*vec2(1.,mix(2.3,6.,senja));
          float belakang=-dot(q,arah);
          float samping=dot(q,vec2(-arah.y,arah.x));
          float gelombang=sin(5.*belakang-4.*t+2.*samping)+.52*a+.34*b;
          float jarak=abs(samping)-.78-.34*belakang+.105*gelombang;
          float jejak=(1.-smoothstep(.01,.25,abs(jarak)))*smoothstep(-.8,.14,belakang)*(1.-smoothstep(.15,3.2,belakang));
          float tepiAir=length(q*vec2(1.,.9))+.07*gelombang;
          float pecah=1.-smoothstep(.02,.29,abs(tepiAir-.87));
          vec3 warna=mix(vec3(.46,.84,.86),vec3(.51,.27,.086),senja);
          c+=warna*(.52*jejak+.35*pecah)*(.76+.24*gelombang)*basah*smoothstep(-.012,.02,air);
        }
      }
      vec2 detail=vec2(v.x,.438+delta*.88+.005*a);
      vec3 puncak=texture2D(garis,detail).rgb;
      c=mix(c,puncak,1.-smoothstep(0.,.09,abs(delta)));
      gl_FragColor=vec4(c,ujung);
      #include <colorspace_fragment>
    }`,
    -81,
  )

  const cipratan = lapis(
    /*glsl*/ `
    uniform sampler2D busa;
    void main(){
      float delta=v.y-batas();
      float tebal=.11+.28*pow(abs(v.x-.5)*2.,2.);
      vec2 q=vec2(v.x*.89+.046+.026*sin(waktu+delta*9.),.73+delta/tebal);
      vec4 c=texture2D(busa,q);
      c.a*=smoothstep(0.,.52,q.y)*(1.-smoothstep(.925,1.,q.y))*.88;
      gl_FragColor=c;
      #include <colorspace_fragment>
    }`,
    30,
  )
  const v = new Vector3()
  return (bingkai: Bingkai, aktor: JejakPenyu) => {
    const { muncul, menujuAir, senja, cam, pitch, aspek, waktu } = bingkai
    jejak(bingkai)
    bayang(muncul, aktor)
    latar.visible = muncul > 0.19
    cipratan.visible = muncul > 0.19 && muncul < 0.8
    if (!latar.visible) return
    u.waktu.value = waktu
    u.naik.value = muncul
    u.menujuAir.value = menujuAir
    u.basah.value = aktor.basah
    u.x.value = cam.position.x - 12
    u.senja.value = senja
    u.aspek.value = aspek
    u.cakrawala.value = 0.5 - Math.tan((pitch * Math.PI) / 180) / tinggiPandang(1)
    v.copy(aktor.posisi).project(cam)
    u.penyu.value.set(0.5 + v.x * 0.5, 0.5 + v.y * 0.5)
    u.arah.value.set(Math.cos(aktor.arah), Math.sin(aktor.arah))
    u.r.value = aktor.r / tinggiPandang(cam.position.z - aktor.posisi.z)
    u.pandang.value.setFromMatrix4(cam.matrixWorld)
  }
}
