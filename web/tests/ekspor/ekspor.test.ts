import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { eksporKonten, type EksporKonten } from '@/server/ekspor'

const nama = 'uji-' + randomUUID()
const opsi = { collection: 'programs', context: { lewatiRevalidasi: true } } as const
let payload: Payload
let hasil: EksporKonten
let programId: number
let userId: number

beforeAll(async () => {
  if (!process.env.DATABASE_URL_TEST || process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST)
    throw Error('Uji memerlukan DATABASE_URL_TEST.')
  payload = await getPayload({ config: (await import('@payload-config')).default })
  const user = await payload.create({
    collection: 'users',
    data: { nama, email: nama + '@contoh.test', password: randomUUID(), peran: 'admin' },
  })
  userId = user.id
  const program = await payload.create({
    ...opsi,
    draft: true,
    data: { nama, klaster: 'saintek', _status: 'draft' },
  })
  programId = program.id
  hasil = await eksporKonten(payload)
})

afterAll(async () => {
  if (!payload) return
  try {
    if (programId) await payload.delete({ ...opsi, id: programId })
    if (userId) await payload.delete({ collection: 'users', id: userId })
  } finally {
    await payload.destroy()
  }
})

it('mengekspor semua koleksi dan global tanpa koleksi internal', () => {
  const koleksi = payload.config.collections
    .map((c) => c.slug)
    .filter((s) => !s.startsWith('payload-'))
  const global = payload.config.globals.map((g) => g.slug)
  expect(Object.keys(hasil.koleksi).sort()).toEqual(koleksi.sort())
  expect(Object.keys(hasil.global).sort()).toEqual(global.sort())
})

it('hanya menyertakan identitas dan peran pengguna', () => {
  expect(hasil.koleksi.users).toContainEqual(expect.objectContaining({ id: userId, nama }))
  for (const user of hasil.koleksi.users) {
    expect(Object.keys(user as object).sort()).toEqual(['email', 'id', 'klaster', 'nama', 'peran'])
  }
})

it('menyertakan program draf', () => {
  expect(hasil.koleksi.programs).toContainEqual(
    expect.objectContaining({ id: programId, _status: 'draft' }),
  )
})
