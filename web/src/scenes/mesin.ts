import { PerspectiveCamera, Scene, Timer, WebGLRenderer, type Texture } from 'three'
import { pasangInteraksi } from '@/components/landing/interaksi'
import { buatLangit } from './bab1'
import { buatLaut } from './bab2'
import { buatTerumbu } from './bab3'
import { buatKlaster } from './bab4'
import { buatDangkal } from './bab5'
import { buatPantai } from './bab6'
import { buatDermaga } from './bab7'
import { buatNapas } from './camera/napas'
import { buatJalur, langkah } from './camera/path'
import { ALUR, FOV, OBJEK_MASALAH, UJI_FPS } from './config'
import { buatRiak } from './effects/riak'
import { buatLensa } from './effects/selam'
import { bersihkan } from './lapisan'
import { buatPemuat, lebarBerkas } from './loader/assets'
import { buatPenyu } from './penyu'

export interface OpsiMesin {
  panggung: HTMLElement
  wadah: HTMLElement
  diam: { nilai: boolean }
  kemajuan(p: number): void
  siap(): void
  gagal(alasan: 'webgl' | 'muat' | 'fps'): void
}

const permukaan = [
  'bab1-01-langit',
  'bab1-02-awan',
  'bab1-03-pulau-jauh',
  'bab1-04-laut',
  'bab2-02-pulau',
  'bab2-relief',
  'bab2-05-awan-dekat',
  'bab2-06-penyu-atas',
  'transisi-laut-atas',
  'bab3-01-air-dalam',
]
const terumbu = ['bab3-02-terumbu-jauh', 'transisi-karang-dekat', ...Object.values(OBJEK_MASALAH)]

export function mulai(o: OpsiMesin): () => void {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.shadowMap.enabled = true
  } catch {
    o.gagal('webgl')
    return () => undefined
  }
  const canvas = renderer.domElement
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  o.wadah.prepend(canvas)
  const scene = new Scene()
  const cam = new PerspectiveCamera(FOV, 1, 0.025, 1500)
  scene.add(cam)
  const timer = new Timer()
  timer.connect(document)
  const waktu = { value: 0 }
  const napas = buatNapas()
  const riak = buatRiak()
  const lensa = buatLensa(renderer)
  const pemuat = buatPemuat(lebarBerkas(), Math.min(4, renderer.capabilities.getMaxAnisotropy()))
  const tekstur = new Map<string, Texture>()
  const t = (nama: string) => tekstur.get(nama)!
  let sLalu = -1
  const kontrol = pasangInteraksi(o.panggung, () => {
    sLalu = -1
  })
  let jalur = buatJalur(1)
  let awal = 0
  let tinggi = 1
  let selesai = false
  let terlihat = true
  let lepasStudio: (() => void) | undefined
  const opsi = new URLSearchParams(location.search)
  const paksa = opsi.get('mode') === '3d'
  let skalaRender = 1
  function ukur() {
    sLalu = -1
    tinggi = o.wadah.clientHeight || innerHeight
    const lebar = o.wadah.clientWidth || innerWidth
    awal = o.panggung.getBoundingClientRect().top + scrollY
    cam.aspect = lebar / tinggi
    cam.updateProjectionMatrix()
    jalur = buatJalur(cam.aspect)
    renderer.setPixelRatio(
      skalaRender *
        Math.min(
          devicePixelRatio,
          cam.aspect < 0.95 ? 1.35 : 1.75,
          Math.sqrt(2450000 / (lebar * tinggi)),
        ),
    )
    renderer.setSize(lebar, tinggi, false)
  }
  const pengamat = new ResizeObserver(ukur)
  const pandang = new IntersectionObserver(([entry]) => {
    terlihat = entry.isIntersecting
  })
  let terakhir = 0
  function arah(e: PointerEvent) {
    if (o.diam.nilai || !terlihat || e.pointerType !== 'mouse') return
    const x = e.clientX / innerWidth,
      y = 1 - e.clientY / tinggi
    napas.kursor.set(x * 2 - 1, y * 2 - 1)
    if (sLalu >= 0 && sLalu < ALUR.terbang && e.timeStamp - terakhir > 105) {
      riak.tambah(cam, x, y, 0.58)
      terakhir = e.timeStamp
    }
  }
  function tekan(e: PointerEvent) {
    if (
      !o.diam.nilai &&
      terlihat &&
      sLalu >= 0 &&
      sLalu < ALUR.terbang &&
      !(e.target instanceof Element && e.target.closest('a,button'))
    )
      riak.tambah(cam, e.clientX / innerWidth, 1 - e.clientY / tinggi, 1)
  }
  function hilang() {
    if (!selesai) o.gagal('webgl')
  }
  async function muat(nama: string[]) {
    let n = 0
    await Promise.all(
      nama.map(async (k) => {
        const gambar = await pemuat.muat(k)
        if (selesai) return
        tekstur.set(k, gambar)
        if (nama === permukaan) o.kemajuan(++n / nama.length)
      }),
    )
  }
  async function jalankan() {
    ukur()
    await muat(permukaan)
    if (selesai) return
    const langit = buatLangit(scene, t)
    const laut = buatLaut(scene, t, o.panggung, riak, langit.surya)
    const tahap = Number(o.panggung.querySelector<HTMLElement>('[data-tahap]')?.dataset.tahap ?? 0)
    const penyu = buatPenyu(scene, t, tahap, riak.gelombang)
    let bawah: ReturnType<typeof buatTerumbu> | undefined
    let klaster: ReturnType<typeof buatKlaster> | undefined
    let dangkal: ReturnType<typeof buatDangkal> | undefined
    let pantai: ReturnType<typeof buatPantai> | undefined
    let dermaga: ReturnType<typeof buatDermaga> | undefined
    // Mulai mengunduh sebelum kamera meninggalkan bab yang sedang dibaca.
    let berikut = 0
    const paket = [
      {
        mulai: ALUR.atol,
        nama: [
          'bab4-02-terumbu',
          'bab4-01-air',
          'transisi-kolom-air',
          'bab5-01-air-dangkal',
          'bab5-02-dasar-pasir',
        ],
        buat() {
          klaster = buatKlaster(scene, cam, t, o.panggung)
          dangkal = buatDangkal(scene, t)
        },
      },
      {
        mulai: ALUR.naik,
        nama: [
          'bab6-01-langit-pagi',
          'bab6-02-laut-tepi',
          'bab6-03-pantai',
          'transisi-garis-air',
          'transisi-buih-dekat',
          'transisi-pasir-strip',
          'transisi-laut-strip',
          'bab7-01-langit-senja',
          'bab7-02-laut-senja',
        ],
        buat() {
          pantai = buatPantai(scene, t, tahap)
        },
      },
      {
        mulai: ALUR.program,
        nama: ['bab7-03-dermaga', 'bab7-04-perahu'],
        buat() {
          dermaga = buatDermaga(scene, t)
        },
      },
    ]
    function siapkan(s: number) {
      while (berikut < paket.length && s >= paket[berikut].mulai) {
        const bagian = paket[berikut++]
        void muat(bagian.nama)
          .then(() => {
            if (selesai) return
            bagian.buat()
            sLalu = -1
          })
          .catch((e) => {
            if (process.env.NODE_ENV === 'development') console.warn('[landing]', e)
            if (!selesai) o.gagal('muat')
          })
      }
      // Lompatan scroll boleh melewati lebih dari satu paket yang belum selesai dimuat.
      const batasSiap = !bawah
        ? ALUR.selam
        : !klaster
          ? ALUR.naik
          : !pantai
            ? ALUR.muncul
            : !dermaga
              ? ALUR.pulang
              : ALUR.akhir
      return Math.min(s, batasSiap)
    }
    const muatBawah = async () => {
      await muat(terumbu)
      if (!selesai) {
        bawah = buatTerumbu(scene, cam, t, o.panggung, waktu, renderer.getPixelRatio())
        sLalu = -1
      }
    }
    await renderer.compileAsync(scene, cam)
    if (selesai) return
    void muatBawah().catch(() => {
      if (!selesai) o.gagal('muat')
    })
    addEventListener('pointermove', arah)
    addEventListener('pointerdown', tekan)
    canvas.addEventListener('webglcontextlost', hilang)
    pengamat.observe(o.wadah)
    pandang.observe(o.panggung)
    let siap = false
    let bingkai = 0
    let durasi = 0
    renderer.setAnimationLoop(() => {
      timer.update()
      if (!terlihat || document.hidden || selesai) return
      const dt = timer.getDelta()
      const detik = Math.min(0.08, dt)
      const diam = o.diam.nilai
      // Lenis sudah menghaluskan roda tetikus. Sentuhan dan keyboard memakai posisi dokumen yang sama.
      const s = siapkan(Math.max(0, (scrollY - awal) / tinggi))
      // Di balik layar pemuat cukup satu bingkai: render terus-menerus menunda timer yang membuka layar itu.
      const tertutup = document.querySelector('[data-tampil]')
      if (s === sLalu && siap && ((diam && bawah) || tertutup)) return
      sLalu = s
      if (!diam) waktu.value += detik
      const pose = jalur.baca(s)
      cam.position.copy(pose.p)
      cam.quaternion.copy(pose.r)
      if (!diam) napas.terapkan(cam, waktu.value, detik, Math.min(1, waktu.value / 2))
      cam.updateMatrixWorld()
      const b = { ...pose, s, cam, waktu: waktu.value, aspek: cam.aspect }
      kontrol.perbarui(s)
      langit.gerak(b)
      const refleksi = klaster?.(b, diam ? 0 : detik)
      if (!diam) riak.jalan(detik)
      const aktor = penyu(b, refleksi, tinggi)
      laut(b, aktor)
      bawah?.(b, diam ? 0 : detik)
      dangkal?.(b)
      pantai?.(b, aktor)
      dermaga?.(b)
      const bias =
        langkah(pose.selam, 0.34, 0.54) * (1 - langkah(pose.selam, 0.54, 0.7)) +
        0.42 * langkah(pose.muncul, 0.28, 0.51) * (1 - langkah(pose.muncul, 0.51, 0.79))
      if (bias > 0) {
        lensa.render(scene, cam, cam.aspect, bias, waktu.value * 1.5 + pose.selam * 14)
      } else renderer.render(scene, cam)
      if (!siap) {
        siap = true
        o.siap()
      } else if (!diam && durasi * 1000 < UJI_FPS.lamaMs && dt < 0.25) {
        bingkai++
        durasi += dt
        if (durasi * 1000 >= UJI_FPS.lamaMs) {
          const fps = bingkai / durasi
          if (skalaRender === 1 && fps < (cam.aspect < 0.95 ? 30 : 52)) {
            skalaRender = fps < 25 ? 0.65 : 0.82
            ukur()
            durasi = bingkai = 0
          } else if (!paksa && fps < UJI_FPS.ambang) o.gagal('fps')
        }
      }
    })
    if (process.env.NODE_ENV === 'development' && opsi.has('studio')) {
      const studio = await import('./studio')
      if (!selesai) lepasStudio = studio.pasangStudio()
    }
  }
  void jalankan().catch((err) => {
    if (!selesai) {
      if (process.env.NODE_ENV === 'development') console.warn('[landing]', err)
      o.gagal('muat')
    }
  })
  return () => {
    selesai = true
    renderer.setAnimationLoop(null)
    removeEventListener('pointermove', arah)
    removeEventListener('pointerdown', tekan)
    canvas.removeEventListener('webglcontextlost', hilang)
    pengamat.disconnect()
    pandang.disconnect()
    kontrol.buang()
    lepasStudio?.()
    bersihkan(scene)
    lensa.buang()
    void pemuat.buang()
    timer.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
