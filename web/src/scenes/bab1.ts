import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3, type Scene } from 'three'
import { TR } from './config'
import { langkah } from './camera/path'
import { type Bingkai, type Tekstur } from './lapisan'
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
    cahaya: { value: 1 },
    aspek: { value: 1 },
    dalam: { value: 0 },
    geser: { value: 0 },
    surya: { value: new Vector2() },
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
      uniform float cahaya,horizon, aspek, waktu, dalam, geser;
      uniform vec2 surya;
      void main(){
        vec3 c;
        if (dalam<.001){
          float y=v.y-horizon;
          float x=(v.x-.5)*min(1.,aspek*.64)+.5;
          // Jaga lingkar matahari dari lukisan tetap bulat pada layar potret.
          vec2 delta=(v-surya)*vec2(aspek,1.);
          float zoom=min(1.64,1.77/aspek);
          vec2 langitUV=vec2(.166,.788)+delta*vec2(.5625,1.)*zoom;
          langitUV.y=mix(.045+.743*y/max(.01,surya.y-horizon),langitUV.y,smoothstep(-.21,-.055,delta.y));
          c=texture2D(langit,langitUV).rgb;
          c=mix(c,vec3(.044,.22,.52),smoothstep(.99,1.35,langitUV.y));
          vec2 q=vec2((x-.5)*.93+.5+.027*sin(waktu*.07),y*2.65+.24);
          vec4 a=texture2D(awan,q);
          float sorot=exp(-dot(delta,delta)*9.);
          c=mix(c,a.rgb*mix(vec3(.93,.97,1.),vec3(1.14,1.04,.91),sorot),a.a*(1.-smoothstep(.91,1.,q.y)));
          vec2 uv=vec2((v.x-.5)*min(1.85,aspek*1.15)+.5,y*17.+.28);
          vec4 p=texture2D(jauh,uv);
          vec3 pulau=mix(p.rgb*vec3(.93,1.,.93),vec3(.44,.68,.77),.08);
          float tepi=p.a*smoothstep(0.,.04,uv.x)*(1.-smoothstep(.96,1.,uv.x))*(1.-smoothstep(.92,1.,uv.y));
          c=mix(c,pulau,tepi);
          c=mix(c,vec3(.73,.9,1.),.68*smoothstep(.84,.98,v.y));
        }else{
          vec2 q=vec2((v.x-.5)*min(.86,aspek*.59)+.5-geser*.1,v.y*.94+.03);
          q.x+=.006*sin(q.y*12.+waktu*.45)+.003*sin(q.y*40.-waktu*.63);
          q.y+=.004*sin(q.x*23.+waktu*.32);
          vec3 lampu=texture2D(air,q).rgb;
          float ray=sin(43.*q.x+11.*q.y+waktu*.27)+.6*sin(67.*q.x+18.*q.y-waktu*.38);
          lampu=mix(vec3(.006,.085,.18),lampu*vec3(.81,1.12,1.07),.62+.38*v.y);
lampu+=cahaya*vec3(.045,.094,.09)*pow(max(ray,0.),2.)*v.y*(1.-.65*v.x);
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
  const arah = new Vector3()
  return {
    surya: u.surya.value,
    gerak({ aspek, selam, pitch, waktu, renang, cam, matahari }: Bingkai) {
      const h = 0.5 - Math.tan((Math.max(-60, pitch) * Math.PI) / 180) / tinggiPandang(1)
      arah.copy(matahari).transformDirection(cam.matrixWorldInverse)
      const layar = tinggiPandang(Math.max(0.1, -arah.z))
      u.surya.value.set(0.5 + arah.x / (layar * aspek), 0.5 + arah.y / layar)
      u.horizon.value = h
      u.aspek.value = aspek
      u.waktu.value = waktu
      u.cahaya.value = TR.cahaya
      u.geser.value = renang * 0.24
      u.dalam.value = langkah(selam, 0.36, 0.92)
    },
  }
}
