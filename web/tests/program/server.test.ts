import { expect, it, vi } from 'vitest'
import { getProgramList, getProgramLain, getSlugProgram, getProgramBySlug } from '@/server/program'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))

const publik = { collection: 'programs', overrideAccess: false, draft: false, depth: 1 }
const dok = (nama: string, klaster: string, urutan: number | null) => ({
  nama,
  slug: nama,
  klaster,
  urutan,
  kampung: ['teluk-harapan'],
  subjudul: 'Contoh',
  status: 'rencana',
})
const docs = [
  dok('Agro', 'agro', 0),
  dok('Kosong', 'saintek', null),
  dok('Beta', 'saintek', 1),
  dok('Alfa', 'saintek', 1),
  dok('Nol', 'saintek', 0),
]
it('mengurutkan klaster, urutan kosong terakhir, lalu nama', async () => {
  find.mockResolvedValueOnce({ docs: [...docs] })
  expect((await getProgramList()).map((p) => p.nama)).toEqual([
    'Nol',
    'Alfa',
    'Beta',
    'Kosong',
    'Agro',
  ])
  expect(find).toHaveBeenLastCalledWith(expect.objectContaining({ ...publik, pagination: false }))
})
it('mencari detail publik menurut slug dan memberi null untuk slug asing', async () => {
  find.mockResolvedValueOnce({ docs: [] })
  expect(await getProgramBySlug('asing')).toBeNull()
  expect(find).toHaveBeenLastCalledWith({
    ...publik,
    where: { slug: { equals: 'asing' } },
    limit: 1,
  })
})
it('meminta klaster yang sama tanpa slug sendiri, mengurutkan dan membatasi tiga', async () => {
  find.mockResolvedValueOnce({ docs: docs.slice(1) })
  expect((await getProgramLain('Sendiri', 'saintek')).map((p) => p.slug)).toEqual([
    'Nol',
    'Alfa',
    'Beta',
  ])
  expect(find).toHaveBeenLastCalledWith({
    ...publik,
    where: { klaster: { equals: 'saintek' }, slug: { not_equals: 'Sendiri' } },
    pagination: false,
  })
})
it('mengambil semua slug publik', async () => {
  find.mockResolvedValueOnce({ docs: [{ slug: 'pesisir' }] })
  expect(await getSlugProgram()).toEqual(['pesisir'])
  expect(find).toHaveBeenLastCalledWith({ ...publik, pagination: false, select: { slug: true } })
})
