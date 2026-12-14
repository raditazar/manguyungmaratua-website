import { existsSync } from 'node:fs'
import { readFile, unlink } from 'node:fs/promises'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

export const fileAkun = 'test-results/e2e-akun.json'

export async function hapusAkun(payload: Payload) {
  if (!existsSync(fileAkun)) return
  const { admin, kontributor } = JSON.parse(await readFile(fileAkun, 'utf8'))
  const email = [admin.email, kontributor.email]
  if (!email.every((alamat) => /^e2e-(admin|kontributor)-[a-z0-9-]+@contoh\.test$/.test(alamat)))
    throw Error('Alamat akun uji tidak valid.')
  const { errors } = await payload.delete({ collection: 'users', where: { email: { in: email } } })
  if (errors.length) throw Error('Gagal menghapus akun uji.')
  await unlink(fileAkun)
}

export default async function teardown() {
  const payload = await getPayload({ config })
  try {
    await hapusAkun(payload)
  } finally {
    await payload.destroy()
  }
}
