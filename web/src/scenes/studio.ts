import { getProject, types } from '@theatre/core'
import studio from '@theatre/studio'

import { IDLE, TR } from './config'

/**
 * Panel Theatre.js untuk menyetel angka transisi dan gerak idle sambil melihat hasilnya.
 * Hanya dimuat di `next dev` dengan `?studio`; angka hasilnya disalin ke config.ts, dan situs tidak memuat Theatre.
 */
export function pasangStudio() {
  studio.initialize()
  const sheet = getProject('Landing Maratua').sheet('Setelan')
  const n = (v: number, range: [number, number]) =>
    types.number(v, { range, nudgeMultiplier: 0.01 })

  const transisi = sheet.object('Transisi Bab 1 ke 2', {
    tutup: n(TR.tutup, [0, 1]),
    ganti: n(TR.ganti, [0, 1]),
    buka: n(TR.buka, [0, 1]),
    majuA: n(TR.majuA, [0, 20]),
    naikA: n(TR.naikA, [0, 10]),
    tinggiB: n(TR.tinggiB, [0, 60]),
    putarB: n(TR.putarB, [0, 45]),
    zoom: n(TR.zoom, [0, 6]),
    tepi: n(TR.tepi, [0.02, 0.4]),
    skala: n(TR.skala, [0.5, 6]),
  })
  transisi.onValuesChange((v) => Object.assign(TR, v))
  studio.setSelection([transisi])

  sheet
    .object('Gerak idle', {
      susulScroll: n(IDLE.susulScroll, [1, 30]),
      parallax: n(IDLE.parallax, [0, 0.05]),
      napasGeser: n(IDLE.napas.geser, [0, 0.03]),
      napasPutar: n(IDLE.napas.putar, [0, 2]),
      siripSudut: n(IDLE.sirip.sudut, [0, 40]),
      siripKayuh: n(IDLE.sirip.kayuh, [0.8, 6]),
      riakKuat: n(IDLE.riak.kuat, [0, 0.08]),
    })
    .onValuesChange((v) => {
      IDLE.susulScroll = v.susulScroll
      IDLE.parallax = v.parallax
      IDLE.napas.geser = v.napasGeser
      IDLE.napas.putar = v.napasPutar
      IDLE.sirip.sudut = v.siripSudut
      IDLE.sirip.kayuh = v.siripKayuh
      IDLE.riak.kuat = v.riakKuat
    })
}
