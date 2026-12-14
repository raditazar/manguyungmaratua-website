import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { id } from '@payloadcms/translations/languages/id'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Dokumen } from './collections/Dokumen'
import { Program } from './collections/Program'
import { Anggota } from './collections/Anggota'
import { Mitra } from './collections/Mitra'
import { Pengaturan } from './globals/Pengaturan'
import { Maratua } from './globals/Maratua'
import { HalamanTim } from './globals/HalamanTim'
import { HalamanMitra } from './globals/HalamanMitra'
import { TeksLanding } from './globals/TeksLanding'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    user: Users.slug,
    components: { beforeDashboard: ['/components/admin/KesiapanRilis#KesiapanRilis'] },
    importMap: {
      baseDir: path.resolve(dirname, '../..'),
      importMapFile: path.resolve(dirname, '../../app/(payload)/admin/importMap.js'),
    },
  },
  collections: [Users, Media, Dokumen, Program, Anggota, Mitra],
  globals: [Pengaturan, Maratua, HalamanTim, HalamanMitra, TeksLanding],
  i18n: { supportedLanguages: { id }, fallbackLanguage: 'id' },
  plugins: [
    vercelBlobStorage({
      collections: {
        media: { disablePayloadAccessControl: true },
        dokumen: { disablePayloadAccessControl: true },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      alwaysInsertFields: true,
    }),
  ],
  upload: { limits: { fileSize: 15 * 1024 * 1024 }, abortOnLimit: true },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
})
