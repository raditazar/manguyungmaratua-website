import { randomBytes, randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import config from '@payload-config'
import { getPayload } from 'payload'
import { fileAkun, hapusAkun } from './global-teardown'

export default async function setup() {
  const payload = await getPayload({ config })
  await hapusAkun(payload)
  const akun = (peran: string) => ({
    email: `e2e-${peran}-${randomUUID()}@contoh.test`,
    password: randomBytes(18).toString('base64url'),
  })
  const admin = akun('admin')
  const kontributor = akun('kontributor')
  await mkdir('test-results', { recursive: true })
  await writeFile(fileAkun, JSON.stringify({ admin, kontributor }), { mode: 0o600 })
  await payload.create({
    collection: 'users',
    data: { ...admin, nama: 'Admin Uji', peran: 'admin' },
  })
  await payload.create({
    collection: 'users',
    data: { ...kontributor, nama: 'Kontributor Uji', peran: 'kontributor', klaster: 'saintek' },
  })
}
