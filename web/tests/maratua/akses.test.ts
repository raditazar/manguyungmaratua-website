import { randomUUID } from 'node:crypto'
import { Forbidden, getPayload, ValidationError, type Payload } from 'payload'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import type { Maratua, User } from '@/lib/cms/payload-types'
import { bawaanMaratua } from '@/lib/cms/globals/Maratua'
import { getMaratua } from '@/server/maratua'
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: vi.fn() }))

const prefix = 'uji-' + randomUUID()
const opsi = { slug: 'maratua', overrideAccess: false, depth: 0 } as const
let payload: Payload
let semula: Maratua
let admin: User
let editor: User
let kontributor: User
function ubah(user: User, data: Partial<Maratua>) {
  return payload.updateGlobal({ ...opsi, user, data, context: { lewatiRevalidasi: true } })
}
beforeAll(async () => {
  if (!process.env.DATABASE_URL_TEST || process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST)
    throw Error('Uji memerlukan DATABASE_URL_TEST.')
  payload = await getPayload({ config: (await import('@payload-config')).default })
  function akun(peran: User['peran']) {
    return payload.create({
      collection: 'users',
      data: {
        nama: peran,
        email: prefix + '-' + peran + '@example.com',
        password: 'kata-sandi-uji',
        peran,
        klaster: peran === 'kontributor' ? 'agro' : null,
      },
    })
  }
  admin = await akun('admin')
  editor = await akun('editor')
  kontributor = await akun('kontributor')
  semula = await payload.findGlobal(opsi)
})
afterAll(async () => {
  if (!payload) return
  try {
    if (semula)
      await ubah(admin, {
        kartuHero: { ...bawaanMaratua.kartuHero, ...semula.kartuHero },
        kampung: semula.kampung ?? bawaanMaratua.kampung,
        jaga: semula.jaga ?? [],
        contoh: semula.contoh ?? false,
      })
    await payload.delete({
      collection: 'programs',
      where: { nama: { contains: prefix } },
      context: { lewatiRevalidasi: true },
    })
    await payload.delete({ collection: 'users', where: { email: { contains: prefix } } })
  } finally {
    await payload.destroy()
  }
})
it('publik dapat membaca, hanya editor dan admin dapat menyunting', async () => {
  await expect(payload.findGlobal(opsi)).resolves.toBeDefined()
  const kartuHero = { judul: 'Uji', isi: 'Teluk Harapan' }
  await expect(ubah(kontributor, { kartuHero })).rejects.toBeInstanceOf(Forbidden)
  expect((await ubah(editor, { kartuHero })).kartuHero).toMatchObject(kartuHero)
})
const alam = { tab: 'alam', judul: 'Penyu', isi: 'Jaga penyu' } as const
it('membatasi tiga kartu per tab', async () => {
  await expect(ubah(editor, { jaga: [alam, alam, alam, alam] })).rejects.toBeInstanceOf(
    ValidationError,
  )
  expect(
    (await ubah(editor, { jaga: [alam, alam, alam, { ...alam, tab: 'ekonomi' }] })).jaga,
  ).toHaveLength(4)
})
it('menolak pin di luar peta', async () => {
  await expect(
    ubah(editor, { kampung: { ...bawaanMaratua.kampung, telukHarapan: { pinX: 101, pinY: 43 } } }),
  ).rejects.toBeInstanceOf(ValidationError)
})
it('hanya admin dapat mengubah contoh', async () => {
  await ubah(admin, { contoh: false })
  expect((await ubah(editor, { contoh: true })).contoh).toBe(false)
  expect((await ubah(admin, { contoh: true })).contoh).toBe(true)
})
it('hanya menampilkan program terbit di kartu publik', async () => {
  function buat(draft: boolean) {
    return payload.create({
      collection: 'programs',
      user: editor,
      overrideAccess: false,
      draft,
      context: { lewatiRevalidasi: true },
      data: {
        nama: prefix + (draft ? ' Draf' : ' Terbit'),
        slug: '',
        klaster: 'agro',
        kampung: ['teluk-harapan'],
        status: 'rencana',
        subjudul: 'Uji',
        _status: draft ? 'draft' : 'published',
      },
    })
  }
  const draf = await buat(true)
  const terbit = await buat(false)
  await ubah(editor, {
    jaga: [
      { ...alam, program: draf.id },
      { ...alam, program: terbit.id },
    ],
  })
  expect((await getMaratua()).jaga.map((k) => k.program)).toEqual([
    null,
    { slug: terbit.slug, nama: terbit.nama },
  ])
})
