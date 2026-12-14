import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import config from '@payload-config'
import { getPayload } from 'payload'
import { eksporKonten } from '../src/server/ekspor'

const payload = await getPayload({ config })
try {
  const { koleksi, global } = await eksporKonten(payload)
  const tanggal = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Makassar' })
  const folder = path.resolve('ekspor', tanggal)
  await mkdir(folder, { recursive: true })
  for (const [slug, data] of Object.entries({ ...koleksi, ...global })) {
    await writeFile(path.join(folder, slug + '.json'), JSON.stringify(data, null, 2))
  }
  console.log(folder)
} finally {
  await payload.destroy()
}
