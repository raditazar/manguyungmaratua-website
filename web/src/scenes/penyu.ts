import {
  Color,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Vector4,
  type Scene,
} from 'three'
import { langkah, langkahPantai } from './camera/path'
import { lintasanPasir, SIRIP, TURUN_PASIR } from './effects/jejak'
import { jalurPulang, KETUKAN_BELOK } from './effects/pulang'
import { ALUR, IDLE, TR } from './config'
import { buatRiak, gelombangGLSL } from './effects/riak'
import { tinggiAir } from './effects/airDermaga'
import { tinggiPandang } from './tata'
import type { Bingkai, Tekstur } from './lapisan'

export interface JejakPenyu {
  posisi: Vector3
  arah: number
  r: number
  basah: number
}

/** Tempurung memakai bidang warna dari ilustrasi asli. Sisik mengikuti permukaan sendi. */
function corak(t: Tekstur, bagian: 'sisik' | 'tempurung' | 'perut' | 'tepi', riak: Vector4[]) {
  return new ShaderMaterial({
    transparent: true,
    defines: { [bagian.toUpperCase()]: 1 },
    uniforms: {
      lukisan: { value: t('bab2-06-penyu-atas') },
      waktu: { value: 0 },
      jamLaut: { value: 0 },
      pagi: { value: 1 },
      matahari: { value: new Vector3() },
      udara: { value: 0 },
      riak: { value: riak },
      gelombang: { value: 1 },
      kuatRiak: { value: IDLE.riak.kuat },
      air: { value: 0 },
      pantulan: { value: new Color(0) },
      pasir: { value: 0 },
      masuk: { value: 0 },
      senja: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 sisi, lokal, dunia;
      void main(){
        lokal=position;
        sisi=normalize(normalMatrix*normal);
        dunia=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(dunia,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D lukisan;
      uniform float waktu,air,pasir,senja,masuk;
      uniform vec3 pantulan,matahari;
      uniform float pagi,jamLaut,udara,gelombang;
      ${gelombangGLSL}
      varying vec3 sisi, lokal, dunia;
      vec2 acak(vec2 p){
        return fract(sin(vec2(dot(p,vec2(31.3,7.9)),dot(p,vec2(11.7,61.4))))*4375.3);
      }
      float sisik(vec2 p){
        vec2 f=fract(p), b=floor(p);
        float satu=9., dua=9.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
          vec2 o=vec2(float(x),float(y));
          vec2 d=o+.25+.5*acak(b+o)-f;
          float a=dot(d,d);
          dua=min(max(a,satu),dua);
          satu=min(satu,a);
        }
        return smoothstep(.02,.13,dua-satu);
      }
      void main(){
        vec3 c;
        #ifdef TEMPURUNG
          // Batalkan pelebaran kubah dan sisakan tepi, supaya leher dan sirip di lukisan tidak ikut terbaca.
          vec2 p=.9*vec2(lokal.x,lokal.z/(1.+.14*lokal.x));
          vec2 uv=vec2(255.,236.)+p.x*vec2(-143.,-83.)+p.y*vec2(-59.,107.);
          c=texture2D(lukisan,vec2(uv.x/489.,1.-uv.y/443.)).rgb;
          c=mix(vec3(.22,.078,.023),c,smoothstep(-.12+.13*pagi,.10+.16*pagi,lokal.y));
        #elif defined(SISIK)
          float petak=sisik(vec2(lokal.x*4.5,lokal.z*5.7+lokal.y*2.9));
          c=mix(vec3(.8,.69,.39),vec3(.055,.34,.36),petak*smoothstep(-.6,.15,lokal.y));
        #elif defined(TEPI)
          c=vec3(.63,.33,.11);
        #else
          c=vec3(.89,.72,.39);
        #endif
        vec3 n=normalize(sisi);
        vec3 datang=mix(vec3(-.5,.72,.62),vec3(-.72,.78,-.16),pasir);
        vec3 cahaya=(viewMatrix*vec4(matahari,0.)).xyz;
        datang=mix(datang,cahaya,pagi);
        #ifdef TEMPURUNG
          float tinggi=dot(c,vec3(.3,.6,.1));
          vec2 lereng=vec2(dFdx(tinggi),dFdy(tinggi));
          n=normalize(n-vec3(lereng,0.)*pagi*(1.-udara)*1.3);
        #endif
        float k=dot(n,normalize(datang));
        c*=.6+.52*max(0.,k)+pagi*(.075+.32*max(0.,k));
        vec3 pantul=mix(normalize(vec3(-.28,.55,.92)),normalize(cahaya+vec3(0.,0.,1.)),pagi);
        c+=mix(vec3(.11),vec3(.52,.39,.19),pagi)*pow(max(dot(n,pantul),.0),14.+20.*pagi);
        c+=pagi*vec3(.005,.09,.092)*max(0.,-n.y);
        c*=1.-.24*pasir*(1.-smoothstep(-.4,.14,n.y));
        c*=mix(.39,1.,smoothstep(.02,.32,n.z));
        float a=sin(dunia.x*9.+waktu)+sin(dunia.z*11.+dunia.y*8.-waktu);
        c=mix(c,c*vec3(.64,.94,1.)+vec3(.01,.045,.056)+.115*pow(max(a*.5,0.),5.),air);
        // Sirip yang mengayuh di bawah air tetap terbaca di sela ombak.
        c+=pantulan*(.2+.8*max(n.y,0.));
        c*=mix(vec3(1.),vec3(1.1,.64,.54),senja);
        float batas=dunia.y+.032*a;
        if(pagi>0.){
          float jarak=dunia.y-permukaanPagi(dunia.xz,jamLaut,gelombang,udara,usap(dunia.xz));
          batas=mix(batas,jarak,pagi);
          c+=vec3(.45,.65,.58)*(1.-smoothstep(.004,.026,abs(jarak)))*pagi*(1.-udara);
        }
        float basah=(1.-pasir)*(1.-air)*(1.-smoothstep(mix(-.39,-.15,pagi),.04,batas));
        c=mix(c,vec3(.045,.47,.52),basah*.55);
        // Buih menyentuh sirip lebih dulu, lalu naik di sisi tempurung.
        float garis=dunia.y-.056+.013*a;
        float terendam=masuk*(1.-smoothstep(-.115,.02,garis));
        c=mix(c,vec3(.045,.34,.38),terendam*.81);
        c+=vec3(.36,.49,.42)*masuk*(1.-smoothstep(0.,.021,abs(garis)));
        gl_FragColor=vec4(c,(1.-basah*(.4+.28*pagi))*(1.-terendam*.89));
        #include <colorspace_fragment>
      }
    `,
  })
}
export function buatPenyu(scene: Scene, t: Tekstur, tahap: number, riak = buatRiak().gelombang) {
  const badan = new Group()
  scene.add(badan)
  const kulit = corak(t, 'sisik', riak),
    atas = corak(t, 'tempurung', riak),
    perut = corak(t, 'perut', riak),
    tepi = corak(t, 'tepi', riak)
  const bulat = new SphereGeometry(1, 36, 22)
  const hitam = new MeshBasicMaterial({ color: new Color('#142127'), transparent: true })
  const putih = new MeshBasicMaterial({ color: 0xffffff, transparent: true })
  function bagian(
    induk: Group,
    bahan: ShaderMaterial | MeshBasicMaterial,
    x: number,
    y: number,
    z: number,
    panjang: number,
    tinggi: number,
    lebar: number,
  ) {
    const obj = new Mesh(bulat, bahan)
    obj.castShadow = true
    obj.renderOrder = -5
    obj.position.set(x, y, z)
    obj.scale.set(panjang, tinggi, lebar)
    induk.add(obj)
    return obj
  }
  bagian(badan, perut, 0, -0.095, 0, 0.96, 0.235, 0.7)
  bagian(badan, tepi, -0.04, 0.01, 0, 1.06, 0.104, 0.775)
  const kubah = bagian(badan, atas, -0.04, 0.02, 0, 1.05, 0.48, 0.765)
  kubah.geometry = bulat.clone()
  const pos = kubah.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    pos.setXYZ(i, x, Math.max(-0.09, y) * (1 + x * 0.19), pos.getZ(i) * (1 + x * 0.14))
  }
  kubah.geometry.computeVertexNormals()
  const kepala = new Group()
  badan.add(kepala)
  kepala.position.set(0.72, -0.01, 0)
  bagian(kepala, perut, 0.27, 0, 0, 0.48, 0.166, 0.19)
  bagian(kepala, kulit, 0.61, 0.084, 0, 0.355, 0.255, 0.26)
  bagian(kepala, perut, 0.77, 0.018, 0, 0.205, 0.119, 0.206)
  bagian(badan, perut, -1, -0.058, 0, 0.26, 0.058, 0.073)
  const sirip = [-1, 1].map((arah) => {
    const mata = new Group()
    kepala.add(mata)
    mata.position.set(0.74, 0.14, 0.22 * arah)
    bagian(mata, perut, 0, 0, 0, 0.091, 0.092, 0.042)
    bagian(mata, hitam, 0.01, 0.004, 0.02 * arah, 0.067, 0.073, 0.044)
    bagian(mata, putih, 0.03, 0.035, 0.056 * arah, 0.016, 0.016, 0.013)
    bagian(kepala, hitam, 0.94, 0.103, 0.069 * arah, 0.017, 0.014, 0.014)
    const sendi = new Group()
    badan.add(sendi)
    sendi.position.set(SIRIP.bahu, -0.07, arah * SIRIP.pangkal)
    const dayung = bagian(
      sendi,
      kulit,
      SIRIP.offset,
      0,
      arah * SIRIP.pusat,
      SIRIP.lebar,
      0.079,
      SIRIP.panjang,
    )
    dayung.geometry = bulat.clone()
    const a = dayung.geometry.attributes.position
    for (let i = 0; i < a.count; i++) {
      const z = a.getZ(i) * arah
      a.setX(i, a.getX(i) * (1 - SIRIP.lancip * z) - SIRIP.tekuk * z * z - SIRIP.miring * z)
      a.setY(i, a.getY(i) - 1.65 * z * z)
    }
    dayung.geometry.computeVertexNormals()
    const kaki = bagian(badan, kulit, -0.83, -0.08, arah * 0.49, 0.42, 0.074, 0.184)
    kaki.rotation.y = arah * 0.63
    return { arah, sendi, kaki, mata }
  })
  const jejak = new Points(
    new BufferGeometry(),
    new PointsMaterial({ color: 0xbafaff, size: 0.036, transparent: true, depthWrite: false }),
  )
  const butir = new Float32BufferAttribute(new Float32Array(24 * 3), 3)
  jejak.geometry.setAttribute('position', butir)
  jejak.frustumCulled = false
  badan.add(jejak)
  const ujung = new Vector3()
  const diPasir = new Vector3()
  const tujuan = new Vector3()
  const ukuran: JejakPenyu = { posisi: badan.position, r: 1, arah: 0, basah: 0 }
  const gelap = new Color(0)
  return (
    {
      cam,
      aspek,
      waktu: saat,
      s,
      terbang,
      udara,
      matahari,
      selam,
      renang: lintasan,
      karang,
      tim,
      dangkal,
      kartu,
      muncul,
      jalan,
      menujuAir,
      senja,
    }: Bingkai,
    pantulan = gelap,
    tinggiLayar = 900,
  ) => {
    const t = saat * TR.kayuh
    const lintasanDarat = lintasanPasir(aspek, tahap)
    const pulang = jalurPulang(lintasanDarat, aspek, menujuAir, senja, t)
    ukuran.basah = pulang.basah
    const darat = langkah(muncul, 0.63, 0.98) * (1 - pulang.basah)
    const air = langkah(selam, 0.65, 1) * (1 - dangkal)
    const fase = t * 2.18 + (s * 3.8 + senja * 11) * (1 - air) + air * 0.52 * Math.sin(t * 2.18)
    const amplitudo = MathUtils.lerp(1, TR.amplitudo, air)
    const majuPasir = langkahPantai(jalan)
    const merayap = (majuPasir * lintasanDarat.ketukan + menujuAir * KETUKAN_BELOK) * Math.PI
    const keAir = langkah(selam, 0.26, 0.68)
    const renang = langkah(selam, 0.56, 1)
    const awal = langkah(s, 0, ALUR.terbang)
    const gerak = langkah(s, 0, ALUR.atol)
    const xAwal = Math.min(2.8, aspek * (aspek < 0.95 ? 0.55 : 1.34))
    const x = MathUtils.lerp(xAwal, xAwal * 0.36, awal) * (1 - terbang)
    const z = 2.75 - 1.25 * awal - terbang - 0.38 * selam
    const apung = 0.56 * TR.gelombang * tinggiAir(x, z, saat) * (1 - udara)
    badan.position.set(x + 0.055 * Math.cos(t * 0.82), 0.016 + apung, z)
    const maju = 9 + renang * 3
    const lebar = tinggiPandang(maju) * aspek
    const lintas = aspek < 0.95 ? 0.1 : Math.min(0.12, aspek * 0.055)
    tujuan
      .set(
        (-0.005 - renang * (aspek < 0.95 ? 0.28 : 0.085) + lintas * lintasan) * lebar,
        (-0.02 - renang * (aspek < 0.95 ? 0.205 : 0.135) + 0.018 * Math.sin(lintasan * 5)) *
          tinggiPandang(maju),
        -maju,
      )
      .applyQuaternion(cam.quaternion)
      .add(cam.position)
    tujuan.y = Math.min(-0.12, tujuan.y)
    badan.position.lerp(tujuan, keAir)
    badan.position.y += keAir * 0.055 * Math.sin(t * 1.6 + s * 4)
    badan.position.x += keAir * 0.088 * Math.cos(t * 0.82)
    // Pertahankan siluet minimal 12 piksel pada titik tertinggi.
    const kecil = Math.max(0.32, (12 * tinggiPandang(cam.position.y)) / (2.7 * tinggiLayar))
    const r = MathUtils.lerp(Math.min(0.92, aspek * 1.25), kecil, langkah(terbang, 0.08, 1))
    const dekati = Math.min(0.93, lebar * 0.098)
    ukuran.r = MathUtils.lerp(r, dekati, keAir)
    const potret = aspek < 0.95
    if (karang > 0) {
      // Ketinggian dalam bingkai menyambung ke bidang pasir dan kemudian permukaan laut.
      const posisiTim = potret ? 0.26 + 0.46 * tim : 0.57 + 0.21 * tim
      const posisiProgram = potret ? 0.66 + 0.1 * kartu : 0.75 + 0.09 * kartu
      const kePasir = langkah(muncul, 0.05, 0.86)
      const xAir = MathUtils.lerp(posisiTim, posisiProgram, dangkal)
      const yAir = MathUtils.lerp(potret ? 0.46 : 0.44, potret ? 0.405 : 0.294, dangkal)
      const pantaiX = MathUtils.lerp(lintasanDarat.mulai, lintasanDarat.akhir, majuPasir)
      const px = MathUtils.lerp(xAir, pantaiX, kePasir)
      const py = MathUtils.lerp(yAir, 0.5 + TURUN_PASIR, langkah(muncul, 0.12, 0.91))
      const jarakPandang = 12 - 6.85 * langkah(muncul, 0.38, 0.99)
      const vh = tinggiPandang(jarakPandang)
      tujuan
        .set((px - 0.5) * aspek * vh, (0.5 - py) * vh, -jarakPandang)
        .applyQuaternion(cam.quaternion)
        .add(cam.position)
      const besar = Math.min(0.94, aspek * 1.08)
      ukuran.r = MathUtils.lerp(
        ukuran.r,
        MathUtils.lerp(besar, lintasanDarat.r, langkah(muncul, 0.35, 1)),
        karang,
      )
      diPasir.set(
        lintasanDarat.x + lintasanDarat.panjang * majuPasir,
        lintasanDarat.y,
        lintasanDarat.z,
      )
      tujuan.lerp(diPasir, langkah(muncul, 0.85, 1))
      if (menujuAir > 0) tujuan.set(pulang.x, pulang.y, pulang.z)
      tujuan.y +=
        0.056 * Math.sin(t * 1.62) * (1 - darat) * (1 - pulang.basah) +
        0.004 * Math.sin(merayap * 2) * darat
      badan.position.lerp(tujuan, karang)
    }
    badan.position.x += air * 0.115 * Math.sin(fase - 0.65) * amplitudo
    badan.position.y += air * 0.06 * Math.sin(fase - 0.4) * amplitudo
    jejak.visible = air > 0
    jejak.material.opacity = 0.68 * air * Math.max(0, Math.sin(fase - 0.2)) * amplitudo
    badan.scale.setScalar(ukuran.r)
    const arah = MathUtils.lerp(3.13, 2, gerak) - 1.87 * langkah(s, ALUR.atol, ALUR.laut - 0.1)
    badan.rotation.set(
      (0.08 * Math.sin(fase * 0.5) + renang * 0.22) * (1 - darat) +
        0.035 * Math.sin(merayap) * darat,
      MathUtils.lerp(
        arah + 0.09 * Math.sin(fase * 0.56),
        pulang.arah,
        langkah(muncul, 0.63, 0.98),
      ) -
        2.5 * Math.sin(Math.PI * langkah(muncul, 0, 0.97)),
      0.06 * Math.sin(fase) * (1 - darat) -
        0.96 * Math.sin(Math.PI * keAir) +
        0.43 * Math.sin(karang * Math.PI) +
        0.28 * Math.sin(dangkal * Math.PI) +
        0.32 * Math.sin(muncul * Math.PI) -
        0.14 * Math.sin(pulang.basah * Math.PI),
      'YXZ',
    )
    ukuran.arah = badan.rotation.y
    kepala.rotation.z = 0.085 + 0.09 * Math.sin(fase + 0.5)
    kepala.rotation.y = 0.106 * Math.sin(t * 0.72) + 0.24 * Math.sin(menujuAir * Math.PI)
    for (const { arah, sendi, kaki, mata } of sirip) {
      const tekanan = Math.sin(merayap) * arah
      // Saat bertumpu, ujung dayung dan kaki belakang sejajar dengan dasar perut.
      const angkat = Math.max(0, -tekanan)
      sendi.position.y = -0.07 - 0.055 * darat
      sendi.rotation.x =
        arah *
        MathUtils.lerp(
          (0.58 + 0.08 * air) * amplitudo * Math.sin(fase + arah * 0.13) + 0.04,
          0.05 - 0.115 * angkat,
          darat,
        )
      sendi.rotation.y =
        arah *
        MathUtils.lerp(
          0.36 * amplitudo * Math.cos(fase) - 0.11,
          -0.27 + 0.45 * arah * Math.cos(merayap),
          darat,
        )
      if (jejak.visible) {
        ujung
          .set(
            SIRIP.offset - SIRIP.lebar * (SIRIP.tekuk + SIRIP.miring),
            -0.13,
            arah * (SIRIP.pusat + SIRIP.panjang),
          )
          .applyQuaternion(sendi.quaternion)
          .add(sendi.position)
        for (let i = 0; i < 12; i++) {
          const umur = (i / 12 + t * 0.88) % 1
          butir.setXYZ(
            i + (arah === 1 ? 12 : 0),
            ujung.x - umur * 0.82,
            ujung.y + umur * (0.18 + 0.23 * Math.sin(i * 3)),
            ujung.z + arah * umur * 0.35 * Math.cos(i * 7),
          )
        }
        butir.needsUpdate = true
      }
      kaki.position.y = -0.08 - (0.13 - 0.045 * angkat) * darat
      kaki.rotation.y = arah * (0.63 + 0.24 * tekanan * darat)
      kaki.rotation.x = arah * (0.14 + 0.16 * Math.sin(fase - 0.7) * (1 - darat))
      mata.scale.y = 1 - 0.92 * Math.pow(Math.max(0, Math.cos(t * 1.13)), 170)
    }
    for (const m of [kulit, atas, tepi, perut]) {
      m.uniforms.jamLaut.value = saat
      m.uniforms.pagi.value = 1 - keAir
      m.uniforms.matahari.value.copy(matahari)
      m.uniforms.udara.value = udara
      m.uniforms.gelombang.value = TR.gelombang
      m.uniforms.kuatRiak.value = IDLE.riak.kuat
      m.uniforms.waktu.value = t
      m.uniforms.air.value = keAir * (1 - langkah(muncul, 0.47, 0.75))
      m.uniforms.pasir.value = darat
      m.uniforms.masuk.value = pulang.basah
      m.uniforms.senja.value = senja
      m.uniforms.pantulan.value.copy(pantulan)
    }
    return ukuran
  }
}
