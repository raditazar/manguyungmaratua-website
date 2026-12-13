import { Color, PerspectiveCamera, Scene, Timer, Vector3, WebGLRenderer, type Texture } from 'three'

import { buildBab as bab1 } from './bab1'
import { buildBab as bab2 } from './bab2'
import { buildBab as bab3 } from './bab3'
import { buatNapas } from './camera/napas'
import { cerita, POSE_BAB } from './camera/path'
import { ADEGAN, FOV, IDLE, LAUT, PARTIKEL, RUANG, TR, UJI_FPS } from './config'
import { awanPartikel } from './effects/partikel'
import { buatPenutup } from './effects/penutup'
import { buatRiak } from './effects/riak'
import { gerakBenda, type Bab, type Konteks } from './lapisan'
import { buatPemuat, lebarBerkas } from './loader/assets'
import { pandang, potongLatar, type Pandang } from './tata'

export interface OpsiMesin {
  /** Pembungkus Bab 1 sampai 3; anak `[data-segmen]` menandai segmen scroll, berurutan. */
  panggung: HTMLElement
  /** Wadah sticky setinggi layar tempat kanvas dipasang. */
  wadah: HTMLElement
  /** Lapisan kilat permukaan air saat menyelam. */
  kilat: HTMLElement
  /** Gerak idle berhenti selama `nilai` benar: tombol Jeda gerak, atau uji `?diam`. Dibaca tiap frame. */
  diam: { nilai: boolean }
  kemajuan(p: number): void
  siap(): void
  gagal(alasan: 'webgl' | 'muat' | 'fps'): void
}

const PEMBANGUN = [bab1, bab2, bab3]
const LANGIT = new Color('#9FD6FF')
const DALAM = new Color('#0E4A6E')

/** Nama berkas yang dibutuhkan satu bab, termasuk potongan penyu bersirip. */
function berkasBab(nomor: 1 | 2 | 3) {
  return ADEGAN[nomor].lapisan.flatMap((l) => {
    const r = RUANG[l.nama]
    if (!r) return []
    if (!r.sirip) return [l.nama]
    return ['badan', 'sirip-depan-dekat', 'sirip-depan-jauh'].map((b) => `${l.nama}-${b}`)
  })
}

/** Mesin adegan 3D landing Bab 1 sampai 3 (TECH-SPEC 9). Mengembalikan fungsi untuk menghentikan dan membersihkan. */
export function mulai(o: OpsiMesin): () => void {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  } catch {
    o.gagal('webgl')
    return () => undefined
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  // Kanvas di bawah lapisan redup dan kilat di dalam wadah.
  o.wadah.prepend(renderer.domElement)

  const scene = new Scene()
  const cam = new PerspectiveCamera(FOV, 1, 0.1, 2000)
  scene.add(cam)
  const uWaktu = { value: 0 }
  const timer = new Timer()
  timer.connect(document)
  const hp = innerWidth < 768
  const pemuat = buatPemuat(lebarBerkas(), Math.min(4, renderer.capabilities.getMaxAnisotropy()))
  const napas = buatNapas()
  const riak = buatRiak(renderer)
  // Warna awan dalam ruang linear, sama dengan angka shader prototipe.
  const penutup = buatPenutup(uWaktu, [0.72, 0.83, 0.93], [1, 0.99, 0.97])
  const gelembungTembus = awanPartikel(
    {
      jumlah: PARTIKEL.tembus[hp ? 1 : 0],
      z: [5, 20],
      ukuran: [6, 20],
      cepat: [0.5, 1],
      warna: '#FFFFFF',
      opasitas: 0,
      urutan: 20,
      cincin: true,
    },
    1,
    uWaktu,
    renderer.getPixelRatio(),
  )
  cam.add(gelembungTembus)

  const segmen = [...o.panggung.querySelectorAll<HTMLElement>('[data-segmen]')]
  const redup2 = o.wadah.querySelector<HTMLElement>('[data-redup="2"]')
  const redup3 = o.wadah.querySelector<HTMLElement>('[data-redup="3"]')
  const awalSegmen: number[] = []
  const panjangSegmen: number[] = []
  const gayaAsli = new Map<HTMLElement, string>()
  const latar: Partial<Record<string, Texture>> = {}
  let p: Pandang = pandang(1, 1)
  let babs: Bab[] = []
  let berhenti = false
  let waktu = 0
  let sHalus: number | null = null
  let siapPada: number | null = null
  let bingkaiUji = 0
  let waktuUji = 0

  function ukurSegmen() {
    segmen.forEach((el, i) => {
      awalSegmen[i] = el.getBoundingClientRect().top + scrollY
    })
    segmen.forEach((el, i) => {
      const akhir =
        i < segmen.length - 1 ? awalSegmen[i + 1] : awalSegmen[i] + el.offsetHeight - innerHeight
      panjangSegmen[i] = Math.max(1, akhir - awalSegmen[i])
    })
  }

  /** Posisi scroll sebagai indeks segmen + kemajuan di dalamnya. */
  function posisiScroll() {
    // Batas segmen bisa pecahan piksel sedangkan scrollY dibulatkan, jadi selisih 1px dihitung sudah tiba.
    const y = scrollY + 1
    let k = 0
    while (k < segmen.length - 1 && y >= awalSegmen[k + 1]) k++
    return k + Math.min(1, Math.max(0, (y - 1 - awalSegmen[k]) / panjangSegmen[k]))
  }

  function potongSemuaLatar() {
    for (const [nama, t] of Object.entries(latar)) {
      if (!t) continue
      const l = [...ADEGAN[1].lapisan, ...ADEGAN[3].lapisan].find((x) => x.nama === nama)
      if (!l) continue
      const [ox, oy, rx, ry] = potongLatar(p.aspek, l.ukuran[0] / l.ukuran[1])
      t.offset.set(ox, oy)
      t.repeat.set(rx, ry)
    }
  }

  function susun() {
    p = pandang(o.wadah.clientWidth || innerWidth, o.wadah.clientHeight || innerHeight)
    renderer.setSize(p.lebar, p.tinggi, false)
    cam.aspect = p.aspek
    cam.updateProjectionMatrix()
    const ctx: Konteks = {
      p,
      pemuat,
      uWaktu,
      px: renderer.getPixelRatio(),
      hp,
      panggung: o.panggung,
    }
    babs = PEMBANGUN.map((bangun, i) => {
      const b = bangun(ctx)
      b.grup.position.copy(POSE_BAB[i].p)
      b.grup.quaternion.copy(POSE_BAB[i].r)
      scene.add(b.grup)
      for (const j of b.jangkar) if (!gayaAsli.has(j.el)) gayaAsli.set(j.el, j.el.style.cssText)
      return b
    })
    potongSemuaLatar()
    ukurSegmen()
  }

  function bongkar() {
    for (const b of babs) {
      scene.remove(b.grup)
      b.buang()
    }
    babs = []
  }

  const titik = new Vector3()
  /** Pin Bab 2 dan kata Bab 3 mengikuti titiknya di adegan; tampil hanya saat babnya diam dan bagian layarnya terlihat. */
  function tempelJangkar(babDiam: number | null) {
    const wadah = o.wadah.getBoundingClientRect()
    for (const b of babs) {
      for (const j of b.jangkar) {
        const layar = j.el.closest('[data-layar]')?.getBoundingClientRect()
        const induk = (j.el.offsetParent as HTMLElement | null)?.getBoundingClientRect()
        j.titik.getWorldPosition(titik).project(cam)
        const x = wadah.left + ((titik.x + 1) / 2) * p.lebar
        const y = wadah.top + ((1 - titik.y) / 2) * p.tinggi
        const tampil =
          babDiam === b.nomor &&
          titik.z < 1 &&
          !!layar &&
          !!induk &&
          y > layar.top &&
          y < layar.bottom
        j.el.style.visibility = tampil ? '' : 'hidden'
        if (!tampil || !induk) continue
        const geserX = j.pusat ? j.el.offsetWidth / 2 : 0
        const geserY = j.pusat ? j.el.offsetHeight / 2 : 0
        j.el.style.left = `${x - geserX - induk.left}px`
        j.el.style.top = `${y - geserY - induk.top}px`
      }
    }
  }

  const tepiLaut = new Vector3()
  /** Garis cakrawala Bab 1 di layar (0 bawah, 1 atas), supaya riak hanya di laut. */
  function cakrawala() {
    const laut = babs[0]?.lapisan.get('bab1-04-laut')
    if (!laut) return null
    tepiLaut.set(0, laut.persegi.h / 2, 0)
    laut.obj.localToWorld(tepiLaut).project(cam)
    return (tepiLaut.y + 1) / 2
  }

  function frame() {
    timer.update()
    const mentah = timer.getDelta()
    const dt = Math.min(0.1, mentah)
    if (!o.diam.nilai) waktu += dt
    uWaktu.value = waktu

    const sTarget = posisiScroll()
    sHalus =
      sHalus === null || o.diam.nilai
        ? sTarget
        : sHalus + (sTarget - sHalus) * (1 - Math.exp(-dt * IDLE.susulScroll))
    const c = cerita(sHalus)
    cam.position.copy(c.p)
    cam.quaternion.copy(c.r)
    if (c.putar) cam.rotateZ(c.putar)
    if (!o.diam.nilai) {
      const sejakSiap = siapPada === null ? 0 : (performance.now() - siapPada) / 1000
      napas.terapkan(cam, waktu, dt, Math.min(1, sejakSiap / 2))
      for (const b of babs) gerakBenda(b.benda, waktu)
    }
    cam.updateMatrixWorld()
    babs.forEach((b, i) => {
      b.grup.visible = c.aktif.includes(i)
    })

    const bawahLaut =
      (c.bab === 2 || (c.bab === 1 && c.jenis === 'pindah')) && cam.position.y < LAUT
    scene.background = bawahLaut
      ? (latar['bab3-01-air-dalam'] ?? DALAM)
      : c.aktif[0] === 0
        ? (latar['bab1-01-langit'] ?? LANGIT)
        : LANGIT

    // Kilat permukaan dan gelembung saat menembus laut (Bab 2 ke 3).
    let kilat = 0
    let gelembung = 0
    if (c.jenis === 'pindah' && c.bab === 1) {
      const dy = cam.position.y - LAUT
      kilat = Math.max(0, 1 - Math.abs(dy) / 7)
      gelembung = dy < 0 ? Math.max(0, 1 - -dy / 30) : 0
    }
    o.kilat.style.opacity = String(kilat)
    gelembungTembus.material.uniforms.uOpasitas.value = gelembung * 0.9
    gelembungTembus.material.uniforms.uNaik.value = o.diam.nilai ? 0 : 1

    // Gradasi keterbacaan mengikuti bab yang tampil, bukan bagian DOM yang sedang lewat.
    const separuh = (t: number) => Math.min(1, Math.max(0, t * 2))
    let r2 = 0
    let r3 = 0
    if (c.jenis === 'diam') {
      r2 = c.bab === 1 ? 1 : 0
      r3 = c.bab === 2 ? 1 : 0
    } else if (c.bab === 0) {
      r2 = c.aktif[0] === 1 ? 1 - c.tutup : 0
    } else {
      r2 = 1 - separuh(c.u)
      r3 = separuh(c.u - 0.5)
    }
    if (redup2) redup2.style.opacity = String(r2)
    if (redup3) redup3.style.opacity = String(r3)

    tempelJangkar(c.jenis === 'diam' && c.tutup === 0 ? c.bab + 1 : null)

    // Riak hanya di laut Bab 1 dan di seluruh layar Bab 3 (DESIGN.md 7.3 lapisan C).
    const diBab1 = c.k === 0
    const diBab3 = c.jenis === 'diam' && c.bab === 2
    const adaRiak = riak.jalan(dt)
    if (adaRiak && (diBab1 || diBab3) && !o.diam.nilai) {
      riak.render(scene, cam, p.aspek, diBab1 ? cakrawala() : null)
    } else {
      renderer.render(scene, cam)
    }

    if (c.tutup > 0) {
      const u = penutup.bahan.uniforms
      u.uTutup.value = c.tutup
      u.uZoom.value = c.zoom
      u.uAspek.value = p.aspek
      u.uTepi.value = TR.tepi
      u.uSkala.value = TR.skala
      renderer.autoClear = false
      renderer.render(penutup.adegan, cam)
      renderer.autoClear = true
    }

    if (siapPada === null) {
      siapPada = performance.now()
      o.siap()
    } else if (bingkaiUji >= 0 && mentah < 0.25) {
      // Hanya waktu menggambar yang dihitung: jeda panjang (tab disembunyikan, peramban sibuk sesaat) diabaikan.
      bingkaiUji++
      waktuUji += mentah
      if (waktuUji * 1000 >= UJI_FPS.lamaMs) {
        if (bingkaiUji / waktuUji < UJI_FPS.ambang) o.gagal('fps')
        bingkaiUji = -1
      }
    }
  }

  let waktuRiak = 0
  let riakTerakhir: [number, number] | null = null
  function tambahRiak(e: PointerEvent, kuat: number) {
    const x = e.clientX / innerWidth
    const y = 1 - e.clientY / innerHeight
    riak.tambah(x, y, kuat)
    riakTerakhir = [x, y]
    waktuRiak = performance.now()
  }
  function gerakKursor(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || o.diam.nilai) return
    napas.kursor.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1))
    const x = e.clientX / innerWidth
    const y = 1 - e.clientY / innerHeight
    if (riakTerakhir && Math.hypot((x - riakTerakhir[0]) * p.aspek, y - riakTerakhir[1]) < 0.04)
      return
    if (performance.now() - waktuRiak < 70) return
    tambahRiak(e, 0.55)
  }
  function tekan(e: PointerEvent) {
    if (!o.diam.nilai) tambahRiak(e, 1)
  }

  let tundaUkur = 0
  function ubahUkuran() {
    clearTimeout(tundaUkur)
    tundaUkur = window.setTimeout(() => {
      if (berhenti) return
      const baru = pandang(o.wadah.clientWidth, o.wadah.clientHeight)
      if (baru.lebar === p.lebar && baru.tinggi === p.tinggi) return ukurSegmen()
      bongkar()
      susun()
    }, 200)
  }
  const pengamat = new ResizeObserver(() => {
    ukurSegmen()
    ubahUkuran()
  })

  async function jalankan() {
    await document.fonts.ready
    if (berhenti) return
    susun()
    await pemuat.muatSemua(['bab1-01-langit', ...berkasBab(1)], o.kemajuan)
    for (const nama of ['bab1-01-langit', 'bab3-01-air-dalam']) {
      void pemuat.muat(nama).then((t) => {
        latar[nama] = t
        potongSemuaLatar()
      })
    }
    void pemuat.muatSemua([...berkasBab(2), ...berkasBab(3)])
    if (berhenti) return
    for (const b of babs) b.grup.visible = true
    await renderer.compileAsync(scene, cam)
    await renderer.compileAsync(penutup.adegan, cam)
    if (berhenti) return
    addEventListener('pointermove', gerakKursor)
    addEventListener('pointerdown', tekan)
    pengamat.observe(o.panggung)
    renderer.setAnimationLoop(frame)
    if (
      process.env.NODE_ENV === 'development' &&
      new URLSearchParams(location.search).has('studio')
    ) {
      void import('./studio').then((m) => m.pasangStudio())
    }
  }
  jalankan().catch(() => {
    if (!berhenti) o.gagal('muat')
  })

  return () => {
    berhenti = true
    renderer.setAnimationLoop(null)
    removeEventListener('pointermove', gerakKursor)
    removeEventListener('pointerdown', tekan)
    pengamat.disconnect()
    clearTimeout(tundaUkur)
    bongkar()
    for (const [el, gaya] of gayaAsli) el.style.cssText = gaya
    o.kilat.style.opacity = '0'
    gelembungTembus.geometry.dispose()
    gelembungTembus.material.dispose()
    riak.buang()
    penutup.buang()
    void pemuat.buang()
    timer.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
}
