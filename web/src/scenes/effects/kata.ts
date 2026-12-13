import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'

/** Latar kata Bab 3, sama dengan `.kata` poster: menjaga kontras minimal 3:1 di atas berkas cahaya. */
const LATAR = 'rgba(4, 30, 50, 0.5)'

/**
 * Kata Bab 3 digambar ke tekstur supaya ikut beriak bersama air. Ukuran, huruf, dan sudutnya dibaca
 * dari tautan HTML yang sama, yang tetap ada di atasnya untuk keyboard, klik, dan pembaca layar.
 * Mengembalikan bidang selebar 1 satuan; diskalakan pemanggil ke ukuran tautan.
 */
export function kataTekstur(tautan: HTMLElement, skala: number) {
  const gaya = getComputedStyle(tautan)
  const w = tautan.offsetWidth
  const h = tautan.offsetHeight
  const kanvas = document.createElement('canvas')
  kanvas.width = Math.ceil(w * skala)
  kanvas.height = Math.ceil(h * skala)
  const g = kanvas.getContext('2d')
  if (g) {
    g.scale(skala, skala)
    g.fillStyle = LATAR
    g.beginPath()
    g.roundRect(0, 0, w, h, parseFloat(gaya.borderTopLeftRadius) || 0)
    g.fill()
    g.font = `${gaya.fontWeight} ${gaya.fontSize} ${gaya.fontFamily}`
    g.fillStyle = g.strokeStyle = '#fff'
    g.textAlign = 'center'
    const teks = tautan.textContent?.trim() ?? ''
    const ukur = g.measureText(teks)
    const garisDasar = h / 2 + (ukur.actualBoundingBoxAscent - ukur.actualBoundingBoxDescent) / 2
    g.fillText(teks, w / 2, garisDasar)
    // Garis bawah tautan ikut digambar, supaya kata tetap terbaca sebagai tautan seperti di poster.
    if (gaya.textDecorationLine.includes('underline')) {
      const ukuran = parseFloat(gaya.fontSize)
      const tebal = parseFloat(gaya.textDecorationThickness) || Math.max(1, ukuran / 16)
      const jarak = parseFloat(gaya.textUnderlineOffset) || ukuran * 0.12
      const y = garisDasar + jarak + tebal / 2
      g.lineWidth = tebal
      g.beginPath()
      g.moveTo((w - ukur.width) / 2, y)
      g.lineTo((w + ukur.width) / 2, y)
      g.stroke()
    }
  }
  const tekstur = new CanvasTexture(kanvas)
  tekstur.colorSpace = SRGBColorSpace
  const bidang = new Mesh(
    new PlaneGeometry(1, h / w),
    new MeshBasicMaterial({ map: tekstur, transparent: true, depthWrite: false }),
  )
  return { bidang, lebarPx: w, tinggiPx: h }
}
