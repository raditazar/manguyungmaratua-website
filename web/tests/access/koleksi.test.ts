import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import {
  createLocalReq,
  Forbidden,
  getPayload,
  ValidationError,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import type { User } from '@/lib/cms/payload-types'
import { toGambar } from '@/server/gambar'

vi.mock('next/cache', () => ({ revalidateTag: vi.fn() }))

const awalan = `uji-${randomUUID()}`
const password = 'kata-sandi-uji-123'
let payload: Payload
let admin: User
let editor: User
let kontributor: User
let direktori: string
const akun = (nama: string) => ({
  nama: `${awalan}-${nama}`,
  email: `${awalan}-${nama}@example.com`,
  password,
})

async function gambar(size?: number) {
  const data = await sharp({
    create: { width: 2500, height: 1800, channels: 3, background: '#336699' },
  })
    .png()
    .toBuffer()
  return {
    data,
    size: size ?? data.length,
    mimetype: 'image/png',
    name: `${awalan}-${randomUUID()}.png`,
  }
}

function pdf(size?: number) {
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Resources << >> >>\nendobj\n',
  ]
  let isi = '%PDF-1.4\n'
  const offsets = objects.map((object) => {
    const offset = Buffer.byteLength(isi)
    isi += object
    return offset
  })
  const xref = Buffer.byteLength(isi)
  isi += `xref\n0 4\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}`
  isi += `trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  const data = Buffer.from(isi)
  return {
    data,
    size: size ?? data.length,
    mimetype: 'application/pdf',
    name: `${awalan}-${randomUUID()}.pdf`,
  }
}

beforeAll(async () => {
  if (
    !process.env.DATABASE_URL_TEST ||
    process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST
  ) {
    throw new Error('Test hanya boleh menggunakan DATABASE_URL_TEST yang dipetakan Vitest.')
  }
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', '')
  const config = await (await import('@payload-config')).default
  direktori = await mkdtemp(path.join(tmpdir(), 'manguyung-access-'))
  for (const collection of config.collections) {
    if (collection.upload) collection.upload.staticDir = path.join(direktori, collection.slug)
  }
  payload = await getPayload({ config })
  admin = await payload.create({ collection: 'users', data: { ...akun('admin'), peran: 'admin' } })
  editor = await payload.create({
    collection: 'users',
    overrideAccess: false,
    user: admin,
    data: { ...akun('editor'), peran: 'editor' },
  })
  kontributor = await payload.create({
    collection: 'users',
    overrideAccess: false,
    user: admin,
    data: { ...akun('kontributor'), peran: 'kontributor', klaster: 'saintek' },
  })
})

afterAll(async () => {
  try {
    if (payload) {
      await payload.delete({ collection: 'media', where: { alt: { contains: awalan } } })
      await payload.delete({ collection: 'dokumen', where: { judul: { contains: awalan } } })
      await payload.delete({ collection: 'users', where: { email: { contains: awalan } } })
    }
  } finally {
    if (payload) await payload.destroy()
    if (
      direktori &&
      path.dirname(path.resolve(direktori)) === path.resolve(tmpdir()) &&
      path.basename(direktori).startsWith('manguyung-access-')
    ) {
      await rm(direktori, { recursive: true, force: true })
    }
    vi.unstubAllEnvs()
  }
})

describe('Users melalui Local API', () => {
  it('admin membuat akun, peran bawaan kontributor, klaster admin dan editor kosong', async () => {
    const user = await payload.create({
      collection: 'users',
      overrideAccess: false,
      user: admin,
      data: { ...akun('bawaan'), klaster: 'agro' } as RequiredDataFromCollectionSlug<'users'>,
    })
    expect(user.peran).toBe('kontributor')
    expect(admin.klaster).toBeNull()
    expect(editor.klaster).toBeNull()
  })

  it('editor, kontributor, dan publik tidak dapat membuat akun', async () => {
    for (const user of [editor, kontributor, null]) {
      await expect(
        payload.create({
          collection: 'users',
          overrideAccess: false,
          user,
          data: { ...akun(`terlarang-${user?.id ?? 'publik'}`), peran: 'admin' },
        }),
      ).rejects.toBeInstanceOf(Forbidden)
    }
  })

  it('publik tidak membaca akun; kontributor hanya dirinya; editor dan admin membaca semua', async () => {
    await expect(
      payload.find({ collection: 'users', overrideAccess: false, user: null }),
    ).rejects.toBeInstanceOf(Forbidden)
    const sendiri = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: kontributor,
    })
    expect(sendiri.docs.map(({ id }) => id)).toEqual([kontributor.id])
    for (const user of [admin, editor]) {
      const hasil = await payload.find({
        collection: 'users',
        overrideAccess: false,
        user,
        where: { email: { contains: awalan } },
      })
      expect(hasil.docs.map(({ id }) => id)).toEqual(
        expect.arrayContaining([admin.id, editor.id, kontributor.id]),
      )
    }
  })

  it('kontributor dapat mengganti nama tetapi tidak peran atau klaster', async () => {
    const hasil = await payload.update({
      collection: 'users',
      id: kontributor.id,
      overrideAccess: false,
      user: kontributor,
      data: { nama: `${awalan}-nama-baru`, peran: 'admin', klaster: 'medika' },
    })
    expect(hasil).toMatchObject({
      nama: `${awalan}-nama-baru`,
      peran: 'kontributor',
      klaster: 'saintek',
    })
    const tersimpan = await payload.findByID({
      collection: 'users',
      id: kontributor.id,
      overrideAccess: false,
      user: kontributor,
    })
    expect(tersimpan).toMatchObject({ peran: 'kontributor', klaster: 'saintek' })
  })

  it('pengguna tidak mengubah akun lain atau menghapus akun', async () => {
    for (const user of [editor, kontributor]) {
      await expect(
        payload.update({
          collection: 'users',
          id: admin.id,
          overrideAccess: false,
          user,
          data: { nama: 'Dilarang' },
        }),
      ).rejects.toThrow()
      await expect(
        payload.delete({ collection: 'users', id: user.id, overrideAccess: false, user }),
      ).rejects.toBeInstanceOf(Forbidden)
    }
  })

  it('password 9 karakter ditolak pada pembuatan dan pembaruan', async () => {
    await expect(
      payload.create({
        collection: 'users',
        overrideAccess: false,
        user: admin,
        data: { ...akun('pendek'), peran: 'editor', password: '123456789' },
      }),
    ).rejects.toBeInstanceOf(ValidationError)
    await expect(
      payload.update({
        collection: 'users',
        id: kontributor.id,
        overrideAccess: false,
        user: kontributor,
        data: { password: '123456789' },
      }),
    ).rejects.toBeInstanceOf(ValidationError)
  })

  it('kontributor tanpa klaster ditolak', async () => {
    await expect(
      payload.create({
        collection: 'users',
        overrideAccess: false,
        user: admin,
        data: { ...akun('tanpa-klaster'), peran: 'kontributor' },
      }),
    ).rejects.toBeInstanceOf(ValidationError)
  })
})

describe('Media melalui Local API', () => {
  it('kontributor mengunggah dan mengubah, publik membaca, penghapusan hanya editor/admin', async () => {
    const media = await payload.create({
      collection: 'media',
      overrideAccess: false,
      user: kontributor,
      data: { alt: `${awalan}-pantai`, memuatOrang: true, izinFoto: true },
      file: await gambar(),
    })
    expect(media).toMatchObject({ mimeType: 'image/webp', width: 2400 })
    expect(media.sizes?.hp).toMatchObject({ width: 828, mimeType: 'image/webp' })
    expect(media.sizes?.desktop).toMatchObject({ width: 1600, mimeType: 'image/webp' })
    expect(media.sizes?.og).toMatchObject({ width: 1200, height: 630, mimeType: 'image/jpeg' })
    const terbuka = await payload.findByID({
      collection: 'media',
      id: media.id,
      overrideAccess: false,
      user: null,
    })
    expect(toGambar(terbuka)).toMatchObject({
      alt: `${awalan}-pantai`,
      width: 2400,
      ukuran: { og: { width: 1200, height: 630 } },
    })
    await payload.update({
      collection: 'media',
      id: media.id,
      overrideAccess: false,
      user: kontributor,
      data: { keterangan: 'Pantai Maratua' },
    })
    await expect(
      payload.delete({
        collection: 'media',
        id: media.id,
        overrideAccess: false,
        user: kontributor,
      }),
    ).rejects.toBeInstanceOf(Forbidden)
    await payload.delete({ collection: 'media', id: media.id, overrideAccess: false, user: editor })
  })

  it('unggahan tanpa alt dan foto orang tanpa izin ditolak', async () => {
    await expect(
      payload.create({
        collection: 'media',
        overrideAccess: false,
        user: kontributor,
        data: { alt: '' },
        file: await gambar(),
      }),
    ).rejects.toBeInstanceOf(ValidationError)
    await expect(
      payload.create({
        collection: 'media',
        overrideAccess: false,
        user: kontributor,
        data: { alt: `${awalan}-tanpa-izin`, memuatOrang: true, izinFoto: false },
        file: await gambar(),
      }),
    ).rejects.toBeInstanceOf(ValidationError)
  })

  it('berkas bukan gambar dan gambar melebihi 8 MB ditolak', async () => {
    for (const file of [pdf(), await gambar(8 * 1024 * 1024 + 1)]) {
      await expect(
        payload.create({
          collection: 'media',
          overrideAccess: false,
          user: kontributor,
          data: { alt: `${awalan}-invalid` },
          file,
        }),
      ).rejects.toBeInstanceOf(ValidationError)
    }
  })
})

describe('Dokumen melalui Local API', () => {
  it('kontributor tidak dapat membuat, editor mengunggah PDF, publik membaca', async () => {
    await expect(
      payload.create({
        collection: 'dokumen',
        overrideAccess: false,
        user: kontributor,
        data: { judul: `${awalan}-ditolak` },
        file: pdf(),
      }),
    ).rejects.toBeInstanceOf(Forbidden)
    const dokumen = await payload.create({
      collection: 'dokumen',
      overrideAccess: false,
      user: editor,
      data: { judul: `${awalan}-proposal` },
      file: pdf(),
    })
    expect(
      await payload.findByID({
        collection: 'dokumen',
        id: dokumen.id,
        overrideAccess: false,
        user: null,
      }),
    ).toMatchObject({ mimeType: 'application/pdf' })
  })

  it('berkas selain PDF, tanpa judul, dan PDF melebihi 15 MB ditolak', async () => {
    for (const file of [await gambar(), pdf(15 * 1024 * 1024 + 1)]) {
      await expect(
        payload.create({
          collection: 'dokumen',
          overrideAccess: false,
          user: editor,
          data: { judul: `${awalan}-invalid` },
          file,
        }),
      ).rejects.toBeInstanceOf(ValidationError)
    }
    await expect(
      payload.create({
        collection: 'dokumen',
        overrideAccess: false,
        user: editor,
        data: { judul: '' },
        file: pdf(),
      }),
    ).rejects.toBeInstanceOf(ValidationError)
  })
})

describe('Pengaturan melalui Local API', () => {
  it('publik membaca; publik, editor, dan kontributor tidak mengubah', async () => {
    expect(
      await payload.findGlobal({ slug: 'pengaturan', overrideAccess: false, user: null }),
    ).toHaveProperty('statusKkn')
    for (const user of [null, editor, kontributor]) {
      await expect(
        payload.updateGlobal({
          slug: 'pengaturan',
          overrideAccess: false,
          user,
          data: { statusKkn: 'selesai' },
        }),
      ).rejects.toBeInstanceOf(Forbidden)
    }
  })

  it('admin mengubah dan membatalkan cache; transaksi uji dibatalkan setelahnya', async () => {
    const { revalidateTag } = await import('next/cache')
    const transactionID = await payload.db.beginTransaction()
    if (!transactionID) throw new Error('Transaksi uji tidak tersedia.')
    const req = await createLocalReq({ user: admin }, payload)
    req.transactionID = transactionID
    try {
      const hasil = await payload.updateGlobal({
        slug: 'pengaturan',
        overrideAccess: false,
        req,
        user: admin,
        data: { statusKkn: 'selesai' },
      })
      expect(hasil.statusKkn).toBe('selesai')
      expect(revalidateTag).toHaveBeenCalledWith('pengaturan', { expire: 0 })
    } finally {
      await payload.db.rollbackTransaction(transactionID)
    }
  })
})
