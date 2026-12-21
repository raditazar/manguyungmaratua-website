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
      const folder = nama.split('-')[0]
      janji = pemuat.loadAsync(`/landing/${folder}/${lebar}/${nama}.webp`).then((t) => {
        if (nama !== 'bab2-relief') t.colorSpace = SRGBColorSpace
        t.anisotropy = anisotropi
        return t
      })
      cache.set(nama, janji)
    }
    return janji
  }

  async function buang() {
    for (const janji of cache.values())
      janji.then(
        (t) => t.dispose(),
        () => undefined,
      )
    cache.clear()
  }

  return { muat, buang }
}

export type Pemuat = ReturnType<typeof buatPemuat>
