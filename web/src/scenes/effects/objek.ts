import { Mesh, PlaneGeometry, ShaderMaterial, type Texture } from 'three'

/** Ruang di luar siluet menampung bayangan dan cahaya yang tersebar di air. */
export function objekLaut(gambar: Texture) {
  const bahan = new ShaderMaterial({
    uniforms: {
      jarak: { value: 0 },
      cahaya: { value: 1 },
      gambar: { value: gambar },
      sorot: { value: 0 },
      muncul: { value: 0 },
      waktu: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 titik;
      void main(){
        titik=(uv-.5)*1.8+.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D gambar;
      uniform float jarak,cahaya,muncul, sorot, waktu;
      varying vec2 titik;
      // Mipmap menyaring alpha ilustrasi tanpa membuat salinan atau bayangan persegi.
      float siluet(vec2 p, float bias) {
        vec2 tepi=min(p,1.-p);
        return texture2D(gambar,p,bias).a*smoothstep(0.,.09,min(tepi.x,tepi.y));
      }
      void main(){
        vec2 p=titik;
        vec2 d=p-.5;
        vec2 tepi=min(p,1.-p);
        vec4 cat=texture2D(gambar,p);
        float a=cat.a*smoothstep(0.,.015,min(tepi.x,tepi.y));
        vec2 q=(p-(.5+vec2(.044,-.076)*(1.+jarak*.5)))*.92+.5;
        vec2 s=vec2(.047,.036)*(1.+.6*jarak);
        float bayang=.25*(siluet(q+s,3.7)+siluet(q-s,3.7)
          +siluet(q+vec2(-s.x,s.y),3.7)+siluet(q+vec2(s.x,-s.y),3.7));
        float sebar=exp(-dot(d,d)*6.8);
        float halo=sorot*(.47*sebar+.3*siluet(d*.78+.5,3.65));
        float gelap=bayang*(.48-.15*jarak)*(1.-.42*sorot);
        float latar=halo+gelap*(1.-halo);
        vec3 warna=vec3(.001,.032,.064)*gelap*(1.-halo)+vec3(.38,.98,.86)*halo;
        float garis=sin(11.*p.x+13.*p.y+waktu*.8)+sin(18.*p.y-9.*p.x-waktu*.63);
        float kilap=pow(max(0.,garis*.5),6.);
        float atas=clamp(.3+.72*p.y-.25*p.x,0.,1.);
        vec3 c=cat.rgb*mix(vec3(.54,.84,.92),vec3(1.25,1.2,1.1),sorot);
        c*=.64+.54*atas;
        c+=vec3(.015,.091,.11)*(1.-sorot)+vec3(.47,.9,.88)*kilap*cahaya*atas*(.16+.2*sorot);
        c+=vec3(.11,.23,.19)*sorot*atas*atas;
        float alpha=a+latar*(1.-a);
        vec3 rgb=(c*a+warna*(1.-a))/max(.0001,alpha);
        gl_FragColor=vec4(rgb,alpha*muncul);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new Mesh(new PlaneGeometry(1.8, 1.8), bahan)
  obj.renderOrder = -12
  return obj
}
