import { PARTIKEL } from './config'
import { kilau } from './effects/partikel'
import { susunLapisan, type Bab, type Konteks } from './lapisan'

/** Bab 1: langit (latar layar), awan bergeser, pulau jauh, laut dengan kilau matahari, penyu bersirip. */
export function buildBab(ctx: Konteks): Bab {
  const bab = susunLapisan(1, ctx)
  const laut = bab.lapisan.get('bab1-04-laut')
  if (laut) {
    const jumlah = PARTIKEL.kilau[ctx.hp ? 1 : 0]
    bab.grup.add(kilau(jumlah, { ...laut.persegi, z: laut.z }, ctx.uWaktu, ctx.px))
  }
  return bab
}
