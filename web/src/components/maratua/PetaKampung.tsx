'use client'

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

export function PetaKampung({
  kampung,
  jumlahProgram,
}: {
  kampung: Record<KunciKampung, BlokKampung>
  jumlahProgram: Record<KunciKampung, number>
}) {
  const [terpilih, setTerpilih] = useState<KunciKampung | null>(null)
  const wadah = useRef<HTMLDivElement>(null)
  const pin = useRef(new Map<KunciKampung, HTMLButtonElement>())
  const idKartu = useId()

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
  const nama = terpilih ? LABEL_KAMPUNG[KAMPUNG_DARI_KUNCI[terpilih]] : ''
  const jumlah = terpilih ? jumlahProgram[terpilih] : 0

  return (
    <div className={styles.wadah} ref={wadah}>
      <div className={styles.peta}>
        <div className={styles.kanvas}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ilustrasi statis, ukuran tetap */}
          <img
            className={styles.gambar}
            src="/maratua/peta-atol.webp"
            width={1240}
            height={1122}
            alt="Lukisan atol Maratua dari udara: pulau berbentuk cincin dengan laguna di tengahnya. Teluk Harapan di sisi barat, Payung-Payung di sisi selatan."
            loading="lazy"
            decoding="async"
          />
          {URUTAN.map((k) => {
            const aktif = k === terpilih
            return (
              <button
                key={k}
                ref={(el) => {
                  if (el) pin.current.set(k, el)
                }}
                type="button"
                className={styles.pin}
                style={{ left: `${kampung[k].pin.x}%`, top: `${kampung[k].pin.y}%` }}
                aria-expanded={aktif}
                aria-controls={aktif ? idKartu : undefined}
                data-aktif={aktif || undefined}
                onClick={() => setTerpilih(aktif ? null : k)}
              >
                <span className={styles.titik} aria-hidden="true" />
                <span className={styles.label}>{LABEL_KAMPUNG[KAMPUNG_DARI_KUNCI[k]]}</span>
              </button>
            )
          })}
        </div>
        <p className={styles.catatan}>Ilustrasi, bukan skala. Ketuk titik untuk melihat program.</p>

        {blok && terpilih && (
          <section id={idKartu} className={styles.kartu} aria-label={`Info ${nama}`}>
            <div className={styles.kepalaKartu}>
              <h3 className={styles.namaKampung}>{nama}</h3>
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
                Lihat {jumlah} program di {nama}
              </Link>
            )}
          </section>
        )}
      </div>
      <p className={styles.atribusi}>
        Bentuk pulau mengikuti garis pantai{' '}
        <a href="https://www.openstreetmap.org/copyright" rel="noopener">
          © OpenStreetMap contributors
        </a>{' '}
        (ODbL).
      </p>
    </div>
  )
}
