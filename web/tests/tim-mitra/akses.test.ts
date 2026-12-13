import { randomUUID } from 'node:crypto'
import { Forbidden, getPayload, ValidationError, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import type { User } from '@/lib/cms/payload-types'

vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: vi.fn() }))

const nama = 'uji-' + randomUUID()
const opsi = { overrideAccess: false, depth: 0 }
const dpl = { nama, peran: 'dpl', fakultas: 'Teknik' } as const
let payload: Payload
let editor: User
let kontributor: User
let logo: number

beforeAll(async () => {
  if (!process.env.DATABASE_URL_TEST || process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST)
    throw Error('Uji memerlukan DATABASE_URL_TEST.')
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', '')
  payload = await getPayload({ config: (await import('@payload-config')).default })
  function akun(peran: User['peran']) {
    return payload.create({
      collection: 'users',
      data: {
        nama,
        peran,
        email: nama + peran + '@example.com',
        password: 'kata-sandi-uji',
        klaster: peran === 'kontributor' ? 'agro' : null,
      },
    })
  }
  await akun('admin')
  editor = await akun('editor')
  kontributor = await akun('kontributor')
  const data = await sharp({ create: { width: 80, height: 40, channels: 3, background: 'white' } })
    .png()
    .toBuffer()
  logo = (
    await payload.create({
      collection: 'media',
      data: { alt: nama },
      file: { data, size: data.length, mimetype: 'image/png', name: nama + '.png' },
    })
  ).id
})

afterAll(async () => {
  if (!payload) return
  try {
    for (const collection of ['anggota', 'mitra', 'users'] as const)
      await payload.delete({ collection, where: { nama: { equals: nama } } })
    if (logo) await payload.delete({ collection: 'media', id: logo })
  } finally {
    await payload.destroy()
  }
})

it('publik membaca kedua global dan koleksi, hanya editor dan admin boleh membuat', async () => {
  for (const slug of ['halamanTim', 'halamanMitra'] as const)
    await expect(payload.findGlobal({ ...opsi, slug })).resolves.toBeDefined()
  const anggota = { ...opsi, collection: 'anggota', data: dpl } as const
  const mitra = {
    ...opsi,
    collection: 'mitra',
    data: { nama, logo, tingkat: 'utama', tautan: 'https://contoh.id' },
  } as const
  await expect(payload.create({ ...anggota, user: kontributor })).rejects.toBeInstanceOf(Forbidden)
  await expect(payload.create({ ...mitra, user: kontributor })).rejects.toBeInstanceOf(Forbidden)
  const dosen = await payload.create({ ...anggota, user: editor })
  const sponsor = await payload.create({ ...mitra, user: editor })
  expect(await payload.findByID({ ...opsi, collection: 'anggota', id: dosen.id })).toMatchObject(
    dpl,
  )
  expect(await payload.findByID({ ...opsi, collection: 'mitra', id: sponsor.id })).toMatchObject(
    mitra.data,
  )
})

it('menolak anggota tanpa klaster', async () => {
  await expect(
    payload.create({
      ...opsi,
      user: editor,
      collection: 'anggota',
      data: { ...dpl, peran: 'anggota' },
    }),
  ).rejects.toBeInstanceOf(ValidationError)
})
it('menolak tautan HTTP dan nomor tanpa awalan 62', async () => {
  await expect(
    payload.create({
      ...opsi,
      user: editor,
      collection: 'mitra',
      data: { nama, logo, tingkat: 'utama', tautan: 'http://contoh.id' },
    }),
  ).rejects.toBeInstanceOf(ValidationError)
  await expect(
    payload.updateGlobal({
      ...opsi,
      user: editor,
      slug: 'halamanMitra',
      data: { waSponsorship: '0812' },
    }),
  ).rejects.toBeInstanceOf(ValidationError)
})
