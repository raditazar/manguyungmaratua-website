import { SRGBColorSpace, TextureLoader, type Texture } from 'three'

/** 960 atau 1920 px, sama seperti pilihan srcset poster di layar yang sama. */
export const lebarBerkas = (): 960 | 1920 =>
  Math.max(innerWidth, (innerHeight * 16) / 9) * devicePixelRatio > 1400 ? 1920 : 960

/** Tekstur lapisan dengan cache, jadi susun ulang saat resize tidak mengunduh lagi. */
export function buatPemuat(lebar: 960 | 1920, anisotropi: number) {
  const pemuat = new TextureLoader()
  const cache = new Map<string, Promise<Texture>>()

  function muat(nama: string) {
    let janji = cache.get(nama)
    if (!janji) {
      janji = pemuat.loadAsync(`/landing/${nama.slice(0, 4)}/${lebar}/${nama}.webp`).then((t) => {
        t.colorSpace = SRGBColorSpace
        t.anisotropy = anisotropi
        return t
      })
      cache.set(nama, janji)
    }
    return janji
  }

  /** Muat beberapa berkas sekaligus dan laporkan kemajuan 0 sampai 1. */
  async function muatSemua(nama: string[], kemajuan?: (p: number) => void) {
    let selesai = 0
    return Promise.all(
      nama.map((n) =>
        muat(n).then((t) => {
          kemajuan?.(++selesai / nama.length)
          return t
        }),
      ),
    )
  }

  async function buang() {
    for (const janji of cache.values())
      janji.then(
        (t) => t.dispose(),
        () => undefined,
      )
    cache.clear()
  }

  return { muat, muatSemua, buang }
}

export type Pemuat = ReturnType<typeof buatPemuat>
