import { Mesh, PlaneGeometry, ShaderMaterial, type Scene } from 'three'
import { TR } from './config'
import { langkah } from './camera/path'
import { lukisan, panorama, type Bingkai, type Tekstur } from './lapisan'
import { tinggiPandang } from './tata'

/** Langit, cakrawala dan kolom air di kejauhan. Laut di depannya ada di bidang Y=0. */
export function buatLangit(scene: Scene, t: Tekstur) {
  const u = {
    langit: { value: t('bab1-01-langit') },
    awan: { value: t('bab1-02-awan') },
    jauh: { value: t('bab1-03-pulau-jauh') },
    air: { value: t('bab3-01-air-dalam') },
    horizon: { value: 0.45 },
    waktu: { value: 0 },
    aspek: { value: 1 },
    dalam: { value: 0 },
    geser: { value: 0 },
  }
  const latar = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: u,
      depthWrite: false,
      depthTest: false,
      vertexShader: /* glsl */ `
      varying vec2 v;
      void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }
    `,
      fragmentShader: /* glsl */ `
      varying vec2 v;
      uniform sampler2D langit, awan, jauh, air;
      uniform float horizon, aspek, waktu, dalam, geser;
      void main(){
        vec3 c;
        if (dalam<.001){
          float y=v.y-horizon;
          float x=(v.x-.5)*min(1.,aspek*.64)+.5;
          c=texture2D(langit,vec2(x,clamp(y*1.68+.04,0.,1.))).rgb;
          vec2 q=vec2((x-.5)*.93+.5+.027*sin(waktu*.07),y*2.65+.24);
          vec4 a=texture2D(awan,q);
          c=mix(c,a.rgb,a.a*(1.-smoothstep(.91,1.,q.y)));
          vec2 uv=vec2((v.x-.5)*min(1.85,aspek*1.15)+.5,y*17.+.28);
          vec4 p=texture2D(jauh,uv);
          c=mix(c,p.rgb,p.a*smoothstep(0.,.04,uv.x)*(1.-smoothstep(.96,1.,uv.x))*(1.-smoothstep(.92,1.,uv.y)));
        }else{
          vec2 q=vec2((v.x-.5)*min(.86,aspek*.59)+.5-geser*.1,v.y*.94+.03);
          q.x+=.006*sin(q.y*12.+waktu*.45)+.003*sin(q.y*40.-waktu*.63);
          q.y+=.004*sin(q.x*23.+waktu*.32);
          vec3 lampu=texture2D(air,q).rgb;
          float ray=sin(43.*q.x+11.*q.y+waktu*.27)+.6*sin(67.*q.x+18.*q.y-waktu*.38);
          lampu+=vec3(.025,.052,.054)*pow(max(ray,0.),2.)*v.y*v.y;
          c=mix(vec3(.026,.48,.56)*(.6+.55*v.y),lampu,dalam);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
  latar.renderOrder = -100
  latar.frustumCulled = false
  scene.add(latar)
  const sela = lukisan(t('bab2-05-awan-dekat'), 40)
  const dekat = panorama(t('transisi-awan-tembus'), 41, 0.24)
  return {
    sela,
    dekat,
    gerak({ aspek, terbang, selam, pitch, waktu, renang }: Bingkai) {
      const h = 0.5 - Math.tan((pitch * Math.PI) / 180) / tinggiPandang(1)
      u.horizon.value = h
      u.aspek.value = aspek
      u.waktu.value = waktu
      u.geser.value = renang * 0.24
      u.dalam.value = langkah(selam, 0.36, 0.92)
      const maju = langkah(terbang, 0.05, 0.95)
      const lewat = langkah(terbang, 0, 0.57)
      const d = 9 - 4 * maju - 3 * selam
      const tinggi = tinggiPandang(d)
      const w = tinggi * Math.max(aspek * 1.08, 1.95)
      sela.position.set(Math.sin(waktu * 0.09) * w * 0.02, 0, -d)
      sela.scale.set(w * (1 + selam), w * 0.5625 * (1 + selam), 1)
      sela.material.opacity = TR.awan * langkah(terbang, 0.07, 0.32) * (1 - langkah(selam, 0, 0.34))
      sela.visible = sela.material.opacity > 0
      // Melintas miring di depan kamera dengan pusat pandangan selalu terbuka.
      dekat.visible = lewat > 0 && lewat < 1
      if (dekat.visible) {
        const l = tinggiPandang(3) * Math.max(aspek, 1.4)
        const skala = l * (1.2 + lewat * 0.54)
        dekat.position.set(l * (-0.27 - 0.26 * lewat), l * (0.38 - lewat * 0.83), -3)
        dekat.rotation.z = 0.21 + lewat * 0.2
        dekat.scale.set(skala, skala * 0.5625, 1)
        dekat.material.opacity = TR.awan * Math.sin(Math.PI * lewat) ** 2
      }
      return h
    },
  }
}
