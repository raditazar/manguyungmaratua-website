import { ALUR, TUJUAN_BAB } from '@/scenes/config'
import { langkah } from '@/scenes/camera/path'
import { geserPasir } from '@/scenes/effects/jejak'

/** Tautan poster tetap dapat dipakai tanpa JS. Dalam 3D targetnya terbuka di atas adegan. */
export function pasangInteraksi(panggung: HTMLElement, gambarUlang: () => void) {
  const bab = Array.from(panggung.querySelectorAll<HTMLElement>('[data-segmen]'))
  const pemicu = '[data-pin],[data-kata],[data-cahaya]'
  const jangkar = Array.from(panggung.querySelectorAll<HTMLAnchorElement>(pemicu))
  const indeks = Array.from(panggung.querySelectorAll<HTMLElement>('[data-indeks]'))
  const rak = panggung.querySelector<HTMLElement>('[data-rak]')
  const mitra = panggung.querySelector<HTMLElement>('[data-mitra]')
  const aksi = panggung.querySelector<HTMLElement>('[data-aksi]')!
  const geserSendiri = matchMedia('(max-width: 47.99rem), (max-aspect-ratio: .95)')
  const batas = [
    (ALUR.terbang + ALUR.atol) / 2,
    (ALUR.selam + ALUR.laut) / 2,
    (ALUR.naik + ALUR.terumbu) / 2,
    (ALUR.dangkal + ALUR.program) / 2,
    (ALUR.muncul + ALUR.pantai) / 2,
    (ALUR.lepas + ALUR.dermaga) / 2,
  ]
  const redup2 = panggung.querySelector<HTMLElement>('[data-redup="2"]')!
  const redup3 = panggung.querySelector<HTMLElement>('[data-redup="3"]')!
  const gaya = jangkar.map((el) => el.style.cssText)
  const panel = panggung.querySelector<HTMLElement>('[data-panel]')!
  const isiPanel = Array.from(panel.querySelectorAll<HTMLElement>('[data-isi]'))
  const pilihan = Array.from(panel.querySelectorAll<HTMLElement>('[data-pilih]'))
  function pilihKampung(kunci = 'telukHarapan') {
    for (const el of isiPanel) el.hidden = el.dataset.isi !== kunci
    for (const el of pilihan) el.setAttribute('aria-pressed', String(el.dataset.pilih === kunci))
    for (const el of jangkar)
      if (el.dataset.pin) el.setAttribute('aria-expanded', String(el.dataset.pin === kunci))
    panel.scrollTop = 0
  }
  function sorot(e: PointerEvent | FocusEvent) {
    if (e instanceof PointerEvent && e.pointerType !== 'mouse') return
    const el = e.currentTarget as HTMLAnchorElement
    const aktif = e.type === 'pointerenter' || (e.type === 'focus' && el.matches(':focus-visible'))
    el.toggleAttribute('data-sorot', aktif)
    gambarUlang()
  }
  let terbuka: { isi: HTMLElement; asal: HTMLAnchorElement; y: number } | undefined
  let pratinjau: HTMLDialogElement | undefined
  function bukaProgram(link: HTMLAnchorElement, dialog: HTMLDialogElement) {
    const y = window.scrollY
    const x = rak?.scrollLeft ?? 0
    pratinjau = dialog
    dialog.addEventListener(
      'close',
      () => {
        pratinjau = undefined
        link.focus({ preventScroll: true })
        if (rak) rak.scrollLeft = x
        if (window.scrollY !== y && panggung.isConnected)
          window.scrollTo({ top: y, behavior: 'instant' })
      },
      { once: true },
    )
    dialog.showModal()
    dialog.scrollTop = 0
  }
  function tutup(fokus: boolean) {
    if (!terbuka) return
    const { isi, asal } = terbuka
    delete isi.dataset.buka
    delete panggung.dataset.detail
    asal.setAttribute('aria-expanded', 'false')
    gambarUlang()
    if (fokus) asal.focus({ preventScroll: true })
    terbuka = undefined
  }
  function klik(e: MouseEvent) {
    if (panggung.dataset.mode !== '3d') return
    if (!(e.target instanceof Element) || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    if (e.target.closest('button[data-tutup]')) return tutup(true)
    if (pratinjau && e.target === pratinjau) {
      const r = pratinjau.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        pratinjau.close()
      return
    }
    const kunci = e.target.closest<HTMLElement>('[data-pilih]')?.dataset.pilih
    if (kunci) return pilihKampung(kunci)
    const link = e.target.closest<HTMLAnchorElement>('[data-program] a')
    if (link) {
      const slug = link.closest<HTMLElement>('[data-program]')?.dataset.program
      const dialog = document.getElementById('pratinjau-' + slug)
      if (dialog instanceof HTMLDialogElement) {
        e.preventDefault()
        e.stopPropagation()
        bukaProgram(link, dialog)
      }
      return
    }
    const asal = e.target.closest<HTMLAnchorElement>(pemicu)
    if (!asal) {
      if (!terbuka?.isi.contains(e.target)) tutup(false)
      return
    }
    const isi = document.getElementById(asal.hash.slice(1))
    if (!isi || !panggung.contains(isi)) return
    e.preventDefault()
    // Lenis juga mencegat tautan # di window. Jangan gulir ke posisi kartu yang baru dibuka.
    e.stopPropagation()
    if (asal.hasAttribute('data-pin')) {
      const pin = asal.dataset.pin
      return pilihKampung(pin)
    }
    const sama = asal === terbuka?.asal
    tutup(sama)
    if (sama) return
    terbuka = { isi, asal, y: window.scrollY }
    isi.dataset.buka = ''
    panggung.dataset.detail = asal.dataset.kata ?? asal.dataset.cahaya
    asal.setAttribute('aria-expanded', 'true')
    gambarUlang()
    isi.scrollTop = 0
    isi.querySelector('button')?.focus({ preventScroll: true })
  }
  function tombol(e: KeyboardEvent) {
    if (e.key !== 'Escape') return
    if (terbuka) {
      e.preventDefault()
      tutup(true)
    } else if (!pratinjau) pilihKampung()
  }
  for (const el of jangkar) {
    el.setAttribute('aria-controls', el.dataset.pin ? panel.id : el.hash.slice(1))
    el.setAttribute('aria-expanded', 'false')
    if (!el.hasAttribute('data-pin')) {
      el.addEventListener('pointerenter', sorot)
      el.addEventListener('pointerleave', sorot)
      el.addEventListener('focus', sorot)
      el.addEventListener('blur', sorot)
    }
  }
  pilihKampung()
  panggung.addEventListener('click', klik)
  document.addEventListener('keydown', tombol)
  let terakhir = -1
  let babAktif = -1
  function ukurUlang() {
    terakhir = -1
    gambarUlang()
  }
  window.addEventListener('resize', ukurUlang)
  const program = rak?.querySelectorAll('a')
  program?.forEach((el) => el.setAttribute('aria-haspopup', 'dialog'))
  return {
    perbarui(s: number) {
      if (terbuka && Math.abs(window.scrollY - terbuka.y) > 8) tutup(false)
      if (s === terakhir) return
      terakhir = s
      const awal = 1 - langkah(s, 0.18, ALUR.terbang + 0.08)
      const pulau =
        langkah(s, ALUR.atol - 0.35, ALUR.atol) * (1 - langkah(s, ALUR.selam, ALUR.selam + 0.28))
      const tampil = (mulai: number, akhir: number) =>
        langkah(s, mulai - 0.25, mulai) * (1 - langkah(s, akhir, akhir + 0.26))
      const laut = tampil(ALUR.laut, ALUR.naik)
      const klaster = tampil(ALUR.terumbu, ALUR.dangkal)
      const kartu = tampil(ALUR.program, ALUR.muncul)
      const pantai = tampil(ALUR.pantai, ALUR.pulang)
      const dermaga = langkah(s, ALUR.dermaga - 0.12, ALUR.dermaga + 0.13)
      const aktif = batas.filter((t) => s >= t).length
      if (aktif !== babAktif) {
        babAktif = aktif
        panggung.dataset.bab = String(aktif + 1)
        indeks.forEach((el, i) => {
          if (i === aktif) el.setAttribute('aria-current', 'step')
          else el.removeAttribute('aria-current')
        })
      }
      if (rak && kartu > 0 && !geserSendiri.matches && !pratinjau) {
        rak.scrollLeft = (rak.scrollWidth - rak.clientWidth) * langkah(s, ALUR.program, ALUR.muncul)
      }
      ;[awal, pulau, laut, klaster, kartu, pantai, dermaga].forEach((nilai, i) => {
        const el = bab[i]
        el.style.opacity = String(nilai)
        el.inert = nilai < 0.72
        el.toggleAttribute('data-aktif', i === aktif)
      })
      redup2.style.opacity = String(pulau)
      redup3.style.opacity = String(laut)
      const ajakan = langkah(s, ALUR.dermaga, ALUR.dermaga + 0.29)
      bab[6].style.setProperty('--aksi', String(ajakan))
      if (mitra) {
        const tampilLogo = langkah(s, ALUR.dermaga + 0.22, ALUR.akhir)
        mitra.style.opacity = String(tampilLogo)
        mitra.inert = tampilLogo < 0.5
      }
      aksi.inert = ajakan < 0.5
      if (pantai > 0)
        bab[5].style.setProperty('--geser', geserPasir(s, innerWidth / innerHeight) * 100 + 'vw')
      const n = Math.max(0, TUJUAN_BAB.filter((t) => s >= t).length - 1)
      const ke = TUJUAN_BAB[n + 1]
      const sela = ke === undefined ? 0 : (s - TUJUAN_BAB[n]) / (ke - TUJUAN_BAB[n])
      panggung.style.setProperty('--kedalaman', String((n + sela) / (TUJUAN_BAB.length - 1)))
    },
    buang() {
      tutup(false)
      pilihKampung()
      pratinjau?.close()
      window.removeEventListener('resize', ukurUlang)
      program?.forEach((el) => el.removeAttribute('aria-haspopup'))
      delete panggung.dataset.bab
      if (mitra) {
        mitra.inert = false
        mitra.style.removeProperty('opacity')
      }
      aksi.inert = false
      bab[6].style.removeProperty('--aksi')
      bab[5].style.removeProperty('--geser')
      if (rak) rak.scrollLeft = 0
      panggung.removeEventListener('click', klik)
      document.removeEventListener('keydown', tombol)
      for (const el of bab) {
        el.style.removeProperty('opacity')
        el.inert = false
        delete el.dataset.aktif
      }
      jangkar.forEach((el, i) => {
        el.removeEventListener('pointerenter', sorot)
        el.removeEventListener('pointerleave', sorot)
        el.removeEventListener('focus', sorot)
        el.removeEventListener('blur', sorot)
        delete el.dataset.sorot
        el.style.cssText = gaya[i]
        el.removeAttribute('aria-expanded')
        el.removeAttribute('aria-controls')
      })
      panggung.style.removeProperty('--kedalaman')
    },
  }
}
