import { getProject, types } from '@theatre/core'
import studio from '@theatre/studio'
import { IDLE, TR } from './config'

/** Panel pengaturan hanya dimuat melalui ?studio di next dev. */
export function pasangStudio() {
  studio.initialize()
  const sheet = getProject('Landing Maratua').sheet('Perjalanan')
  const n = (v: number, range: [number, number]) =>
    types.number(v, { range, nudgeMultiplier: 0.01 })
  const gerak = sheet.object('Kamera dan air', {
    angin: n(TR.angin, [0, 3]),
    cahaya: n(TR.cahaya, [0, 2]),
    amplitudo: n(TR.amplitudo, [0, 1.5]),
    bank: n(TR.bank, [0, 15]),
    awan: n(TR.awan, [0, 1]),
    bayang: n(TR.bayang, [0, 0.8]),
    angkat: n(TR.angkat, [0.35, 0.65]),
    tunduk: n(TR.tunduk, [-5, 5]),
    gelombang: n(TR.gelombang, [0, 2]),
    bias: n(TR.bias, [0, 2]),
    kayuh: n(TR.kayuh, [0.3, 2]),
    parallax: n(IDLE.parallax, [0, 0.02]),
    riak: n(IDLE.riak.kuat, [0, 0.04]),
  })
  studio.setSelection([gerak])
  return gerak.onValuesChange(({ parallax, riak, ...nilai }) => {
    Object.assign(TR, nilai)
    IDLE.parallax = parallax
    IDLE.riak.kuat = riak
  })
}
