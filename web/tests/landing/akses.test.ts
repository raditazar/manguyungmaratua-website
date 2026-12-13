import { randomUUID } from 'node:crypto'
import { Forbidden, getPayload, ValidationError, type Payload } from 'payload'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import type { TeksLanding, User } from '@/lib/cms/payload-types'
import { getTeksLanding } from '@/server/landing'
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: vi.fn() }))

const prefix = 'uji-' + randomUUID()
const opsi = { slug: 'teksLanding', overrideAccess: false, depth: 0 } as const
let payload: Payload
let semula: TeksLanding
let editor: User
let kontributor: User
function ubah(user: User, data: Partial<TeksLanding>) {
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
  editor = await akun('editor')
  kontributor = await akun('kontributor')
  semula = await payload.findGlobal(opsi)
})

afterAll(async () => {
  if (!payload) return
  try {
    if (semula)
      await ubah(editor, {
        bab1: { judul: semula.bab1?.judul ?? null },
        bab3: { masalah: { air: { program: semula.bab3?.masalah?.air?.program ?? null } } },
        bab5: { programUnggulan: semula.bab5?.programUnggulan ?? [] },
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

it('publik dapat membaca, editor dapat menyunting dan kontributor ditolak', async () => {
  await expect(payload.findGlobal(opsi)).resolves.toBeDefined()
  const bab1 = { judul: 'Uji' }
  await expect(ubah(kontributor, { bab1 })).rejects.toBeInstanceOf(Forbidden)
  expect((await ubah(editor, { bab1 })).bab1).toMatchObject(bab1)
})

it('menolak judul bab pertama sepanjang 31 karakter', async () => {
  await expect(ubah(editor, { bab1: { judul: 'a'.repeat(31) } })).rejects.toBeInstanceOf(
    ValidationError,
  )
})

function buat(nomor: number, draft = false) {
  return payload.create({
    collection: 'programs',
    user: editor,
    overrideAccess: false,
    draft,
    context: { lewatiRevalidasi: true },
    data: {
      nama: prefix + ' ' + nomor,
      slug: '',
      klaster: 'agro',
      kampung: ['teluk-harapan'],
      status: 'rencana',
      subjudul: 'Uji',
      _status: draft ? 'draft' : 'published',
    },
  })
}

it('menerima lima program unggulan dan menolak enam', async () => {
  const ids = []
  for (let i = 0; i < 6; i++) ids.push((await buat(i)).id)
  await expect(ubah(editor, { bab5: { programUnggulan: ids } })).rejects.toBeInstanceOf(
    ValidationError,
  )
  const lima = ids.slice(0, 5)
  expect((await ubah(editor, { bab5: { programUnggulan: lima } })).bab5?.programUnggulan).toEqual(
    lima,
  )
})

it('menampilkan hanya program terbit sesuai urutan editor', async () => {
  const a = await buat(6)
  const b = await buat(7)
  const draf = await buat(8, true)
  await ubah(editor, {
    bab3: { masalah: { air: { program: draf.id } } },
    bab5: { programUnggulan: [b.id, draf.id, a.id] },
  })
  const data = await getTeksLanding()
  expect(data.bab3.masalah.air.program).toBeNull()
  expect(data.bab5.programUnggulan).toEqual([b.slug, a.slug])
  await ubah(editor, { bab3: { masalah: { air: { program: a.id } } } })
  expect((await getTeksLanding()).bab3.masalah.air.program).toEqual({ slug: a.slug, nama: a.nama })
})
