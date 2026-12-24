'use client'

import 'leaflet/dist/leaflet.css'

import type { FitBoundsOptions, LatLngBoundsLiteral, Map as PetaLeaflet } from 'leaflet'
import { Link } from '@/components/kerangka/TransisiHalaman'
import { useEffect, useId, useRef, useState } from 'react'

import {
  LABEL_KAMPUNG,
  KAMPUNG_DARI_KUNCI,
  type BlokKampung,
  type KunciKampung,
} from '@/types/contract'
import styles from './PetaKampung.module.css'

const URUTAN: KunciKampung[] = ['telukHarapan', 'payungPayung']

// Titik pusat kampung dari OpenStreetMap. Data pin persen lama di CMS khusus ilustrasi, tidak dipakai di sini.
const TITIK: Record<KunciKampung, [number, number]> = {
  telukHarapan: [2.2455214, 118.5642336],
  payungPayung: [2.1946263, 118.5988961],
}

// Seluruh Pulau Maratua (pusat sekitar 2,23 LU 118,60 BT), supaya kedua kampung tampil dalam konteks atolnya.
const PULAU: LatLngBoundsLiteral = [
  [2.165, 118.53],
  [2.3, 118.67],
]

// Kiri atas memberi ruang tombol zoom, kanan bawah ruang atribusi.
const OPSI_PAS: FitBoundsOptions = {
  paddingTopLeft: [60, 16],
  paddingBottomRight: [16, 28],
  animate: false,
}

// Titik pin berada 22px dari tepi kiri elemennya; label menjorok ke kanan titik.
const JANGKAR = 22
const TEPI = 12

const ATRIBUSI =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const nama = (k: KunciKampung) => LABEL_KAMPUNG[KAMPUNG_DARI_KUNCI[k]]
const tautanOsm = ([lat, lon]: [number, number]) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`

type Status = 'tunggu' | 'siap' | 'gagal'

export function PetaKampung({
  kampung,
  jumlahProgram,
}: {
  kampung: Record<KunciKampung, BlokKampung>
  jumlahProgram: Record<KunciKampung, number>
}) {
  const [terpilih, setTerpilih] = useState<KunciKampung | null>(null)
  const [dekat, setDekat] = useState(false)
  const [status, setStatus] = useState<Status>('tunggu')
  const wadah = useRef<HTMLDivElement>(null)
  const kanvas = useRef<HTMLDivElement>(null)
  const pin = useRef(new Map<KunciKampung, HTMLElement>())
  const idKartu = useId()

  // Leaflet dan ubin peta baru diunduh saat peta hampir masuk layar.
  useEffect(() => {
    const el = wadah.current
    if (!el) return
    const pengamat = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setDekat(true)
        pengamat.disconnect()
      },
      { rootMargin: '400px 0px' },
    )
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [])

  useEffect(() => {
    const el = kanvas.current
    if (!dekat || !el) return
    let batal = false
    let peta: PetaLeaflet | undefined
    let amati: ResizeObserver | undefined
    const pinSekarang = pin.current

    import('leaflet')
      .then(({ map, tileLayer, marker, divIcon, control, Browser }) => {
        if (batal) return
        const p = map(el, {
          scrollWheelZoom: false,
          // Satu jari di layar sentuh menggulir halaman, bukan menggeser peta.
          dragging: !Browser.mobile,
          zoomSnap: 0.5,
          zoomControl: false,
          // Ukuran diikuti ResizeObserver di bawah, termasuk perubahan wadah tanpa resize jendela.
          trackResize: false,
        })
        peta = p
        control.zoom({ zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(p)
        p.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')

        let ubinMasuk = 0
        tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: ATRIBUSI,
        })
          .on('tileload', () => ubinMasuk++)
          // Semua ubin layar pertama gagal (luring atau diblokir): tampilkan daftar tautan.
          .on('load', () => {
            if (!batal && ubinMasuk === 0) setStatus('gagal')
          })
          .addTo(p)

        // Pandangan harus ada sebelum pin ditambahkan; tanpa itu Leaflet belum membuat elemen pin.
        p.fitBounds(PULAU, OPSI_PAS)

        // Pulau penuh, lalu label kampung dijaga tetap di dalam peta: geser, atau perkecil setengah tingkat.
        const pas = () => {
          p.fitBounds(PULAU, OPSI_PAS)
          for (let i = 0; i < 4; i++) {
            let kiri = Infinity
            let kanan = -Infinity
            pinSekarang.forEach((ikon, k) => {
              const x = p.latLngToContainerPoint(TITIK[k]).x - JANGKAR
              kiri = Math.min(kiri, x)
              kanan = Math.max(kanan, x + ikon.offsetWidth)
            })
            const lebih = kanan - (p.getSize().x - TEPI)
            if (lebih <= 0) return
            if (lebih <= kiri - TEPI) {
              p.panBy([lebih, 0], { animate: false })
              return
            }
            p.setZoom(p.getZoom() - 0.5, { animate: false })
          }
        }

        for (const k of URUTAN) {
          const m = marker(TITIK[k], {
            keyboard: false,
            riseOnHover: true,
            icon: divIcon({
              className: styles.pin,
              iconSize: undefined,
              iconAnchor: [JANGKAR, JANGKAR],
              html: `<span class="${styles.titik}"></span><span class="${styles.label}">${nama(k)}</span>`,
            }),
          }).addTo(p)
          const ikon = m.getElement()
          if (!ikon) continue
          ikon.tabIndex = 0
          ikon.setAttribute('role', 'button')
          ikon.setAttribute('aria-expanded', 'false')
          const pilih = () => setTerpilih((t) => (t === k ? null : k))
          ikon.addEventListener('click', pilih)
          ikon.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            pilih()
          })
          pinSekarang.set(k, ikon)
        }
        pas()

        // Ukuran selalu disegarkan; pandangan hanya dipaskan ulang bila lebarnya berubah.
        let lebar = el.clientWidth
        amati = new ResizeObserver(([e]) => {
          const baru = Math.round(e.contentRect.width)
          if (!baru) return
          p.invalidateSize()
          if (baru === lebar) return
          lebar = baru
          pas()
        })
        amati.observe(el)
        setStatus('siap')
      })
      .catch(() => {
        if (!batal) setStatus('gagal')
      })

    return () => {
      batal = true
      amati?.disconnect()
      pinSekarang.clear()
      peta?.remove()
    }
  }, [dekat])

  // Pin milik Leaflet, jadi status pilihannya ditulis langsung ke elemennya.
  useEffect(() => {
    pin.current.forEach((el, k) => {
      const aktif = k === terpilih
      el.toggleAttribute('data-aktif', aktif)
      el.setAttribute('aria-expanded', String(aktif))
      if (aktif) el.setAttribute('aria-controls', idKartu)
      else el.removeAttribute('aria-controls')
    })
  }, [terpilih, status, idKartu])

  useEffect(() => {
    if (!terpilih) return
    const tutup = (kembalikanFokus: boolean) => {
      if (kembalikanFokus) pin.current.get(terpilih)?.focus()
      setTerpilih(null)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && tutup(true)
    const onLuar = (e: PointerEvent) => {
      if (!wadah.current?.contains(e.target as Node)) tutup(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onLuar)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onLuar)
    }
  }, [terpilih])

  const blok = terpilih ? kampung[terpilih] : null
  const jumlah = terpilih ? jumlahProgram[terpilih] : 0

  return (
    <div className={styles.wadah} ref={wadah}>
      <div className={styles.peta}>
        <div
          ref={kanvas}
          className={styles.kanvas}
          role="region"
          aria-label="Peta Maratua dengan letak Teluk Harapan dan Payung-Payung"
          hidden={status === 'gagal'}
        />

        {status !== 'siap' && (
          <div className={styles.cadangan} data-gagal={status === 'gagal' || undefined}>
            <p className={styles.judulCadangan}>
              {status === 'gagal' ? 'Peta tidak dapat dimuat' : 'Memuat peta Maratua'}
            </p>
            <ul className={styles.daftarCadangan}>
              {URUTAN.map((k) => (
                <li key={k}>
                  <span className={styles.namaCadangan}>{nama(k)}</span>
                  <a href={tautanOsm(TITIK[k])} rel="noopener">
                    Buka di OpenStreetMap
                  </a>
                  {jumlahProgram[k] > 0 && (
                    <Link href={`/program?kampung=${KAMPUNG_DARI_KUNCI[k]}`}>
                      Lihat {jumlahProgram[k]} program
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {status === 'gagal' && (
              <p className={styles.atribusi}>
                Data peta{' '}
                <a href="https://www.openstreetmap.org/copyright" rel="noopener">
                  © OpenStreetMap contributors
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Kartu di bawah peta, bukan di atasnya: tidak menutupi pin atau atribusi dan teks panjang tidak terpotong. */}
      {blok && terpilih && status === 'siap' && (
        <section id={idKartu} className={styles.kartu} aria-label={`Info ${nama(terpilih)}`}>
          <div className={styles.kepalaKartu}>
            <h3 className={styles.namaKampung}>{nama(terpilih)}</h3>
            <button
              type="button"
              className={styles.tutup}
              onClick={() => {
                pin.current.get(terpilih)?.focus()
                setTerpilih(null)
              }}
            >
              Tutup
            </button>
          </div>
          {blok.ringkasan && <p>{blok.ringkasan}</p>}
          {blok.kalimatWarga && (
            <blockquote className={styles.kutipan}>
              <p>{blok.kalimatWarga}</p>
            </blockquote>
          )}
          {jumlah > 0 && (
            <Link
              href={`/program?kampung=${KAMPUNG_DARI_KUNCI[terpilih]}`}
              className={styles.tautan}
            >
              Lihat {jumlah} program di {nama(terpilih)}
            </Link>
          )}
        </section>
      )}
      {status === 'siap' && (
        <p className={styles.catatan}>Pilih nama kampung untuk melihat ringkasan dan programnya.</p>
      )}
    </div>
  )
}
