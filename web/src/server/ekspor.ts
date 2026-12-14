import type { Payload } from 'payload'

export interface EksporKonten {
  koleksi: Record<string, unknown[]>
  global: Record<string, unknown>
}

export async function eksporKonten(payload: Payload): Promise<EksporKonten> {
  const hasil: EksporKonten = { koleksi: {}, global: {} }
  const opsi = { limit: 0, depth: 0, draft: true, pagination: false }
  for (const { slug } of payload.config.collections) {
    if (slug.startsWith('payload-')) continue
    if (slug === 'users') {
      const { docs } = await payload.find({
        ...opsi,
        collection: slug,
        select: { email: true, nama: true, peran: true, klaster: true },
      })
      hasil.koleksi.users = docs.map(({ id, email, nama, peran, klaster }) => ({
        id,
        email,
        nama,
        peran,
        klaster,
      }))
    } else {
      hasil.koleksi[slug] = (await payload.find({ ...opsi, collection: slug })).docs
    }
  }
  for (const { slug } of payload.config.globals) {
    hasil.global[slug] = await payload.findGlobal({ slug, depth: 0, draft: true })
  }
  return hasil
}
