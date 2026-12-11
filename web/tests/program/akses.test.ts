import { randomUUID } from 'node:crypto'
import { getPayload, Forbidden, ValidationError, type Payload } from 'payload'
import { afterAll, beforeAll, it, expect, vi } from 'vitest'
import type { User, Program } from '@/lib/cms/payload-types'
import { getProgramBySlug } from '@/server/program'

vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: vi.fn() }))
const prefix = 'uji-' + randomUUID()
const opsi = {
  collection: 'programs',
  overrideAccess: false,
  context: { lewatiRevalidasi: true },
} as const
let payload: Payload
let admin: User
let editor: User
let agro: User
function buat(nama: string, user: User = editor, data: Partial<Program> = {}, draft = false) {
  return payload.create({
    ...opsi,
    user,
    draft,
    data: {
      nama: prefix + ' ' + nama,
      slug: '',
      klaster: 'agro',
      kampung: ['teluk-harapan'],
      status: 'rencana',
      subjudul: 'Program uji',
      _status: draft ? 'draft' : 'published',
      ...data,
    },
  })
}
beforeAll(async () => {
  if (!process.env.DATABASE_URL_TEST || process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST)
    throw Error('Uji memerlukan DATABASE_URL_TEST.')
  payload = await getPayload({ config: (await import('@payload-config')).default })
  async function akun(peran: User['peran']) {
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
  agro = await akun('kontributor')
})
afterAll(async () => {
  if (!payload) return
  try {
    await payload.delete({ ...opsi, user: admin, where: { nama: { contains: prefix } } })
    await payload.delete({ collection: 'users', where: { email: { contains: prefix } } })
  } finally {
    await payload.destroy()
  }
})
it('draft tersembunyi di daftar publik dan detail slug', async () => {
  const p = await buat('Draf', editor, {}, true)
  const where = { id: { equals: p.id } }
  expect((await payload.find({ ...opsi, user: null, where })).docs).toHaveLength(0)
  expect(await getProgramBySlug(p.slug)).toBeNull()
  expect((await payload.find({ ...opsi, user: editor, draft: true, where })).docs).toHaveLength(1)
})
it('kontributor menerbitkan status di klaster sendiri dan field redaksi tetap terlindungi', async () => {
  const p = await buat('Pesisir', editor, {}, true)
  const hasil = await payload.update({
    ...opsi,
    user: agro,
    id: p.id,
    data: { status: 'berjalan', _status: 'published', nama: 'Baru', subjudul: 'Baru' },
  })
  expect(hasil).toMatchObject({
    _status: 'published',
    status: 'berjalan',
    nama: p.nama,
    subjudul: p.subjudul,
  })
  expect(await getProgramBySlug(p.slug)).toMatchObject({ status: 'berjalan' })
  const asing = await buat('Saintek', editor, { klaster: 'saintek' })
  await expect(
    payload.update({ ...opsi, user: agro, id: asing.id, data: { status: 'selesai' } }),
  ).rejects.toThrow()
})
it('editor membuat program dan hanya admin menghapus', async () => {
  await expect(buat('Dilarang', agro)).rejects.toBeInstanceOf(Forbidden)
  const p = await buat('Boleh')
  for (const user of [editor, agro])
    await expect(payload.delete({ ...opsi, user, id: p.id })).rejects.toBeInstanceOf(Forbidden)
  expect((await payload.delete({ ...opsi, user: admin, id: p.id })).id).toBe(p.id)
})
it('slug otomatis memakai akhiran saat nama sama dan terkunci setelah terbit', async () => {
  const a = await buat('Air Laut!')
  const b = await buat('Air Laut!')
  expect(a.slug).toBe(prefix + '-air-laut')
  expect(b.slug).toBe(a.slug + '-2')
  expect(
    (await payload.update({ ...opsi, user: editor, id: a.id, data: { slug: 'ganti' } })).slug,
  ).toBe(a.slug)
  expect(
    (await payload.update({ ...opsi, user: admin, id: a.id, data: { slug: a.slug + '-baru' } }))
      .slug,
  ).toBe(a.slug + '-baru')
})
it('menolak subjudul 81 karakter dan kampung kosong', async () => {
  await expect(buat('Panjang', editor, { subjudul: 'a'.repeat(81) })).rejects.toBeInstanceOf(
    ValidationError,
  )
  await expect(buat('Kosong', editor, { kampung: [] })).rejects.toBeInstanceOf(ValidationError)
})
