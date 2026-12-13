import { Mesh, PlaneGeometry, ShaderMaterial, type Scene } from 'three'
import { type Bingkai, type Tekstur } from './lapisan'

/** Dasar pasir dan berkas cahaya di kolom air yang sama selama kamera naik. */
export function buatDangkal(scene: Scene, t: Tekstur) {
  const u = {
    kolom: { value: t('transisi-kolom-air') },
    biru: { value: t('bab4-01-air') },
    toska: { value: t('bab5-01-air-dangkal') },
    pasir: { value: t('bab5-02-dasar-pasir') },
    naik: { value: 0 },
    cahaya: { value: 0 },
    x: { value: 0 },
    aspek: { value: 1 },
    waktu: { value: 0 },
    dorong: { value: 0 },
  }
  const bidang = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: u,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: /*glsl*/ `
      varying vec2 v;
      uniform sampler2D kolom,biru,toska,pasir;
      uniform float naik,cahaya,x,aspek,waktu,dorong;
      void main(){
        float t=waktu*.56;
        vec2 p=vec2((v.x-.5)*min(aspek*.56,.85)+.45+x*.009,v.y*.94+.03);
        p.x+=.006*sin(p.y*11.+t);
        p.y+=.005*sin(p.x*23.-t);
        vec3 air=texture2D(kolom,vec2(p.x,.03+naik*.29+cahaya*.35+.32*p.y)).rgb;
        vec3 warna=mix(texture2D(biru,p).rgb,texture2D(toska,p).rgb,cahaya);
        vec3 c=mix(air,warna,smoothstep(.32,.96,naik)*.78);
        float garis=sin(52.*p.x-14.*p.y+t)+sin(31.*p.x-12.*p.y-t*.7);
        c+=vec3(.028,.061,.048)*pow(max(garis,0.),1.8)*v.y;
        float h=.47+.26*dorong;
        float kaki=v.y/h+1.4*(1.-cahaya);
        if(kaki<1.){
          float px=(v.x-.5)*min(.66,aspek*.44)*(1.-.12*dorong)+.34+x*.022;
          vec4 dasar=texture2D(pasir,vec2(px,kaki));
          vec2 a=vec2(px,kaki*.52)*28.;
          float j=sin(a.x+sin(a.y+t))+sin(a.y*1.25+cos(a.x+t*.6)-t*.74);
          float riak=pow(max(0.,1.-abs(j)*.8),6.);
          vec3 bias=mix(vec3(.04,.44,.55),dasar.rgb,.73+.18*dorong);
          c=mix(c,bias+vec3(.18,.24,.21)*riak,dasar.a*smoothstep(.3,.87,cahaya));
        }
        gl_FragColor=vec4(c,smoothstep(.0,.73,naik+.11*(v.y-.5)*sin(naik*3.14159)));
        #include <colorspace_fragment>
      }`,
    }),
  )
  bidang.frustumCulled = false
  bidang.renderOrder = -95
  scene.add(bidang)
  return ({ cam, aspek, karang, dangkal, muncul, waktu }: Bingkai) => {
    bidang.visible = karang > 0 && muncul < 0.86
    u.naik.value = karang
    u.cahaya.value = dangkal
    u.x.value = cam.position.x
    u.aspek.value = aspek
    u.waktu.value = waktu
    u.dorong.value = muncul
  }
}
