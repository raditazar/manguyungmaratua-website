import { Plane, Raycaster, Vector2, Vector3, Vector4, type PerspectiveCamera } from 'three'
import { IDLE } from '../config'
import { gelombang } from './airDermaga'

/** Proyeksikan kursor ke laut. Setiap gelombang menetap di XZ saat kamera bergerak. */
export function buatRiak() {
  const sinar = new Raycaster()
  const laut = new Plane(new Vector3(0, 1, 0), 0)
  const ndc = new Vector2()
  const titik = new Vector3()
  const gelombang = Array.from({ length: IDLE.riak.maks }, () => new Vector4(0, 0, 0, 0))
  let berikut = 0

  return {
    gelombang,
    tambah(cam: PerspectiveCamera, x: number, y: number, kuat: number) {
      sinar.setFromCamera(ndc.set(x * 2 - 1, y * 2 - 1), cam)
      if (!sinar.ray.intersectPlane(laut, titik)) return
      const jarak = titik.distanceTo(cam.position)
      if (jarak >= 38) return
      const jauh = Math.min(1, (38 - jarak) / 22)
      gelombang[berikut].set(titik.x, titik.z, 0, kuat * jauh)
      berikut = (berikut + 1) % gelombang.length
    },
    jalan(dt: number) {
      for (const g of gelombang) {
        if (!g.w) continue
        g.z += dt
        if (g.z >= IDLE.riak.umur) g.w = 0
      }
    },
  }
}

// Tinggi gelombang dan kemiringannya di permukaan yang sama dengan ombak.
export const gelombangGLSL = /* glsl */ `
  uniform vec4 riak[${IDLE.riak.maks}];
  uniform float kuatRiak;
  vec3 usap(vec2 p) {
    vec3 hasil=vec3(0.);
    for(int i=0;i<${IDLE.riak.maks};i++){
      vec4 r=riak[i];
      if(r.w<=0.) continue;
      vec2 d=p-r.xy;
      float s=length(d);
      float q=s-r.z*${IDLE.riak.cepat.toFixed(3)};
      if(abs(q)>1.45) continue;
      float umur=1.-r.z/${IDLE.riak.umur.toFixed(3)};
      float amplitudo=kuatRiak*r.w*umur*umur*smoothstep(0.,.085,r.z)*exp(-q*q*3.9);
      float fase=q*12.5;
      hasil+=amplitudo*vec3(d/max(s,.001)*cos(fase),sin(fase));
    }
    return hasil;
  }
  float permukaanPagi(vec2 p,float waktu,float gelombang,float udara,vec3 gerak){
    return (1.-udara)*(.56*gelombang*(${gelombang})+2.*gerak.z);
  }
`
