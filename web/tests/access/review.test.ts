import {
  Forbidden,
  type PayloadRequest,
  type SanitizedCollectionConfig,
  type SelectField,
  type TextareaField,
} from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { isAdmin, isEditorAtauAdmin, isLoggedIn, klasterSendiri, publik } from '@/lib/cms/access'
import { Users } from '@/lib/cms/collections/Users'
import { review } from '@/lib/cms/fields/review'
import { tegakkanReview } from '@/lib/cms/hooks/tegakkanReview'
import type { User } from '@/lib/cms/payload-types'

function req(peran?: User['peran'], klaster: User['klaster'] = 'saintek'): PayloadRequest {
  return { user: peran ? { id: 1, peran, klaster, collection: 'users' } : null } as PayloadRequest
}

function args(
  peran: User['peran'],
  data: Record<string, unknown>,
  klaster: User['klaster'] = 'saintek',
) {
  return { data, req: req(peran, klaster), operation: 'update', context: {} } as Parameters<
    typeof tegakkanReview
  >[0]
}

describe('tegakkanReview', () => {
  it('menolak publikasi kontributor dengan Forbidden', () => {
    expect(() => tegakkanReview(args('kontributor', { _status: 'published' }))).toThrow(Forbidden)
  })

  it('memaksa klaster akun pada dokumen kontributor', () => {
    expect(tegakkanReview(args('kontributor', { _status: 'draft', klaster: 'medika' }))).toEqual({
      _status: 'draft',
      klaster: 'saintek',
    })
  })

  it('menolak kontributor tanpa klaster dan mengizinkan editor/admin menerbitkan', () => {
    expect(() => tegakkanReview(args('kontributor', { _status: 'draft' }, null))).toThrow(Forbidden)
    for (const peran of ['admin', 'editor'] as const) {
      expect(tegakkanReview(args(peran, { _status: 'published', klaster: 'agro' }))).toEqual({
        _status: 'published',
        klaster: 'agro',
      })
    }
  })
})

describe('field review dan helper akses', () => {
  const tahap = review[0] as SelectField & { hasMany: false }
  const catatan = review[1] as TextareaField

  it('kontributor hanya memilih menulis atau menunggu', async () => {
    for (const value of ['menulis', 'menunggu', 'perlu-revisi', 'disetujui']) {
      const validate = tahap.validate!
      const hasil = await validate(value, { req: req('kontributor') } as Parameters<
        typeof validate
      >[1])
      expect(hasil === true).toBe(value === 'menulis' || value === 'menunggu')
    }
  })

  it('catatan revisi hanya dapat diisi admin dan editor', () => {
    for (const peran of ['admin', 'editor', 'kontributor', undefined] as const) {
      const request = req(peran)
      expect(catatan.access!.create!({ req: request })).toBe(
        peran === 'admin' || peran === 'editor',
      )
      expect(catatan.access!.update!({ req: request })).toBe(
        peran === 'admin' || peran === 'editor',
      )
      expect(isAdmin({ req: request })).toBe(peran === 'admin')
      expect(isEditorAtauAdmin({ req: request })).toBe(peran === 'admin' || peran === 'editor')
      expect(isLoggedIn({ req: request })).toBe(Boolean(peran))
    }
    expect(publik()).toBe(true)
  })

  it('filter klaster membatasi kontributor dan menolak publik', () => {
    expect(klasterSendiri({ req: req('kontributor') })).toEqual({ klaster: { equals: 'saintek' } })
    expect(klasterSendiri({ req: req('kontributor', null) })).toBe(false)
    expect(klasterSendiri({ req: req() })).toBe(false)
    expect(klasterSendiri({ req: req('admin') })).toBe(true)
    expect(klasterSendiri({ req: req('editor') })).toBe(true)
  })
})

describe('bootstrap pengguna', () => {
  it('akun pertama otomatis admin, akun selanjutnya tidak dinaikkan', async () => {
    const hook = Users.hooks!.beforeValidate![0]
    const count = vi
      .fn()
      .mockResolvedValueOnce({ totalDocs: 0 })
      .mockResolvedValueOnce({ totalDocs: 1 })
    const request = { user: null, payload: { count } } as unknown as PayloadRequest
    const input: Parameters<typeof hook>[0] = {
      collection: Users as SanitizedCollectionConfig,
      operation: 'create',
      req: request,
      context: {},
      data: { peran: 'kontributor', klaster: 'saintek' },
    }
    expect(await hook(input)).toMatchObject({ peran: 'admin', klaster: null })
    expect(await hook({ ...input, data: { peran: 'kontributor', klaster: 'agro' } })).toMatchObject(
      { peran: 'kontributor', klaster: 'agro' },
    )
  })
})
