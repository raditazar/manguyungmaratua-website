'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'

// Pola tab WAI-ARIA: satu tab aktif bisa difokus, panah kiri/kanan, Home, dan End berpindah tab.
export function useDaftarTab<T extends string>(kunci: readonly T[], awal: T = kunci[0]) {
  const [aktif, setAktif] = useState<T>(awal)
  const awalan = useId()
  const tombol = useRef(new Map<T, HTMLButtonElement>())

  const pindah = (tujuan: T) => {
    setAktif(tujuan)
    tombol.current.get(tujuan)?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const posisi = kunci.indexOf(aktif)
    const tujuan = {
      ArrowRight: kunci[(posisi + 1) % kunci.length],
      ArrowLeft: kunci[(posisi - 1 + kunci.length) % kunci.length],
      Home: kunci[0],
      End: kunci[kunci.length - 1],
    }[event.key]
    if (!tujuan) return
    event.preventDefault()
    pindah(tujuan)
  }

  const idTab = (k: T) => `${awalan}-tab-${k}`
  const idPanel = `${awalan}-panel`

  const propsTab = (k: T) => ({
    ref: (el: HTMLButtonElement | null) => {
      if (el) tombol.current.set(k, el)
      else tombol.current.delete(k)
    },
    type: 'button' as const,
    role: 'tab',
    id: idTab(k),
    'aria-selected': k === aktif,
    'aria-controls': idPanel,
    tabIndex: k === aktif ? 0 : -1,
    onClick: () => setAktif(k),
    onKeyDown,
  })

  const propsPanel = {
    role: 'tabpanel',
    id: idPanel,
    'aria-labelledby': idTab(aktif),
    tabIndex: 0,
  }

  return { aktif, propsTab, propsPanel }
}
