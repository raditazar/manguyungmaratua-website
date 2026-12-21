import {
  MathUtils,
  Matrix4,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
} from 'three'

// Tinggi (meter), frekuensi ruang X/Z dan kecepatan fase. Lambung dan kisi laut
// mengambil sampel gelombang yang sama, termasuk saat gerak dijeda.
const ombak = [
  [0.064, 1.54, 2.2, 1.62],
  [0.033, -2.25, 3.7, 2.12],
  [0.016, 3.52, 6.2, -2.55],
]
export function tinggiAir(x: number, z: number, waktu: number) {
  let y = 0
  for (const [a, kx, kz, f] of ombak) y += a * Math.sin(kx * x + kz * z + f * waktu)
  return y
}
/** Lampu ke-i dari pangkal dermaga, `urutan` 0 sampai 1. Rumus yang sama dipakai pantulan di air. */
const JEDA_LAMPU = 0.17
const LAMA_LAMPU = 0.32
export const nyalaLampu = (urutan: number, i: number) =>
  MathUtils.smoothstep(urutan, i * JEDA_LAMPU, i * JEDA_LAMPU + LAMA_LAMPU)
export const gelombang = ombak
  .map(([a, kx, kz, f]) => `${a}*sin(dot(p,vec2(${kx},${kz})) + ${f}*waktu)`)
  .join('+')

/** Permukaan transparan menulis kedalaman sebelum geometri kayu digambar.
 * Warna laut berasal dari panorama, sedangkan bayangan jatuh langsung di ombak. */
export function buatAirDermaga() {
  const seragam = {
    waktu: { value: 0 },
    nyala: { value: 0 },
    adaPerahu: { value: false },
    kePerahu: { value: new Matrix4() },
    keDermaga: { value: new Matrix4() },
  }
  const bahan = new ShaderMaterial({
    lights: true,
    transparent: true,
    depthWrite: true,
    uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...seragam },
    vertexShader: `
      #include <common>
      #include <shadowmap_pars_vertex>
      uniform float waktu;
      varying vec3 dunia;
      void main(){
        vec4 worldPosition=modelMatrix*vec4(position,1.);
        vec2 p=worldPosition.xz;
        worldPosition.y=${gelombang};
        dunia=worldPosition.xyz;
        vec4 mvPosition=viewMatrix*worldPosition;
        vec3 transformedNormal=normalMatrix*normal;
        gl_Position=projectionMatrix*mvPosition;
        #include <shadowmap_vertex>
      }`,
    fragmentShader: `
      #include <common>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      uniform float waktu,nyala;
      uniform bool adaPerahu;
      uniform mat4 kePerahu,keDermaga;
      varying vec3 dunia;
      void main(){
        vec3 lokal=(keDermaga*vec4(dunia,1.)).xyz;
        vec3 perahu=(kePerahu*vec4(dunia,1.)).xyz;
        // Jauh dari objek, biarkan pemandangan bawah air tetap terlihat.
        if((abs(lokal.x)>9.||lokal.z < -26.)&&(!adaPerahu||length(perahu.xz)>7.))discard;
        float acak=sin(dunia.z*31.+sin(dunia.x*9.+waktu)*1.3-waktu*3.6+13.*dunia.y);
        float kilau=.5+.5*sin(dunia.x*12.+dunia.z*19.+waktu*2.7+acak);
        float bayang=(1.-getShadowMask())*(.69+.048*acak);
        float jarak=abs(lokal.x)-1.32;
        float tiang=clamp(round(-lokal.z/2.94),-2.,8.);
        vec2 relatif=vec2(jarak,lokal.z+tiang*2.94);
        float kaki=length(relatif);
        float tepi=smoothstep(-25.,-23.,lokal.z);
        float kontak=.39*(1.-smoothstep(.9,2.25,abs(lokal.x)))*tepi;
        kontak+=.47*(1.-smoothstep(.08,.41,kaki));
        float busa=.42*(1.-smoothstep(.01,.077,abs(kaki-.14+.022*acak)));
        float mulai=max(tiang,0.)*${JEDA_LAMPU / 2};
        float lampu=smoothstep(mulai,mulai+${LAMA_LAMPU},nyala)*(1.-mod(abs(tiang),2.))*(1.-smoothstep(.12,.94,
                       length(relatif*vec2(1.8,.79)+vec2(dunia.y,.04*acak))))*kilau*kilau;
        if(adaPerahu && abs(perahu.x)<3.4){
          // Irisan lambung di ketinggian ombak ini, dalam koordinat lokal perahu.
          float u=min(1.,abs(perahu.x)/2.16);
          float u4=u*u*u*u;
          float cekung=(.48+.24*u4-perahu.y)/(.69*(1.-.8*u4));
          float lebar=.73*(1.-.97*u4)*sqrt(max(0.,1.-cekung*cekung));
          float d=max(abs(perahu.z)-lebar,max(cekung-1.,abs(perahu.x)-2.16));
          float riak=d+.021*acak+.024*sin(waktu*2.+perahu.x*9.);
          kontak=max(kontak,.8*(1.-smoothstep(.04,.78,d)));
          float pecah=.5+.5*sin(6.*perahu.x+waktu*1.57+2.1*acak);
          busa+=(.22+.61*pecah)*(1.-smoothstep(.008,.106,abs(riak-.05)));
          busa+=.34*(1.-smoothstep(.05,.76,d))*pow(.5+.5*sin(riak*29.-waktu*3.),4.);
        }
        float dasar=min(.9,max(kontak,bayang)+.18*min(kontak,bayang));
        float pantul=clamp(.63*lampu+busa*(.46+.54*kilau),0.,1.);
        vec3 terang=mix(vec3(.95,.89,.74),vec3(1.,.42,.09),step(busa,lampu));
        float alpha=dasar+(1.-dasar)*pantul;
        vec3 warna=mix(vec3(.001,.003,.014),terang,pantul/max(.001,alpha));
        gl_FragColor=vec4(warna,alpha);
        #include <colorspace_fragment>
      }`,
  })
  const air = new Mesh(new PlaneGeometry(42, 37, 210, 185).rotateX(-Math.PI / 2), bahan)
  air.receiveShadow = true
  air.renderOrder = -16
  return { air, seragam }
}
