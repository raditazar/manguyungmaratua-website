import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { revalidateTag } from 'next/cache'
import type { CollectionConfig, RequestContext } from 'payload'

import { LABEL_KAMPUNG, URUTAN_KLASTER } from '../../../types/contract'
import { isAdmin, isEditorAtauAdmin, klasterSendiri } from '../access'

const redaksi = { update: isEditorAtauAdmin }
const sidebar = { position: 'sidebar' as const }

function revalidasi({ context }: { context: RequestContext }) {
  if (!context.lewatiRevalidasi) revalidateTag('program', { expire: 0 })
}

export function slugProgram(nama: string) {
  return nama
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const Program: CollectionConfig = {
  slug: 'programs',
  labels: { singular: 'Program', plural: 'Program' },
  versions: { drafts: true },
  admin: {
    useAsTitle: 'nama',
    defaultColumns: ['nama', 'klaster', 'status'],
    components: {
      edit: { PublishButton: '/components/admin/TombolPublish#TombolPublish' },
    },
  },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    readVersions: ({ req }) => Boolean(req.user),
    create: isEditorAtauAdmin,
    update: klasterSendiri,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data || (data.slug ?? originalDoc?.slug) || !data.nama) return data
        const dasar = slugProgram(data.nama)
        if (!dasar) return data
        // Serialkan alokasi slug sampai dokumen dan versinya selesai tersimpan.
        if (req.transactionID) {
          const sesi = req.payload.db.sessions?.[await req.transactionID]
          if (!sesi) throw new Error('Transaksi Program tidak tersedia.')
          const transaksi = sesi.db as Pick<PostgresAdapter['drizzle'], 'execute'>
          await transaksi.execute(sql`SELECT pg_advisory_xact_lock(hashtext('programs.slug'))`)
        }
        let slug = dasar
        let nomor = 1
        while (true) {
          const opsi = {
            collection: 'programs' as const,
            req,
            depth: 0,
            limit: 1,
            select: { slug: true } as const,
            where: {
              slug: { equals: slug },
              ...(originalDoc?.id != null ? { id: { not_equals: originalDoc.id } } : {}),
            },
          }
          if (
            !(await req.payload.find({ ...opsi, draft: true })).docs.length &&
            !(await req.payload.find(opsi)).docs.length
          )
            break
          nomor += 1
          slug = dasar + '-' + nomor
        }
        data.slug = slug
        return data
      },
    ],
    beforeChange: [
      ({ data, originalDoc }) => {
        data.pernahTerbit = Boolean(originalDoc?.pernahTerbit || data._status === 'published')
        return data
      },
    ],
    afterChange: [revalidasi],
    afterDelete: [revalidasi],
  },
  fields: [
    { name: 'nama', label: 'Nama', type: 'text', required: true, access: redaksi },
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      required: true,
      index: true,
      unique: true,
      admin: sidebar,
      validate: (value: unknown) =>
        (typeof value === 'string' && /^[a-z0-9-]+$/.test(value)) ||
        'Gunakan huruf kecil, angka, atau tanda hubung.',
      access: {
        update: ({ req, doc }) =>
          isAdmin({ req }) || (isEditorAtauAdmin({ req }) && !doc?.pernahTerbit),
      },
    },
    {
      name: 'pernahTerbit',
      label: 'Pernah terbit',
      type: 'checkbox',
      hidden: true,
      access: { create: () => false, update: () => false },
    },
    {
      name: 'klaster',
      label: 'Klaster',
      type: 'select',
      required: true,
      access: redaksi,
      options: URUTAN_KLASTER.map((value) => ({
        value,
        label: value[0].toUpperCase() + value.slice(1),
      })),
    },
    {
      name: 'kampung',
      label: 'Kampung',
      type: 'select',
      hasMany: true,
      required: true,
      access: redaksi,
      options: Object.entries(LABEL_KAMPUNG).map(([value, label]) => ({ value, label })),
    },
    {
      name: 'status',
      enumName: 'tahap_program',
      label: 'Status',
      type: 'select',
      required: true,
      defaultValue: 'rencana',
      admin: sidebar,
      options: ['Rencana', 'Persiapan', 'Berjalan', 'Selesai'].map((label) => ({
        value: label.toLowerCase(),
        label,
      })),
    },
    {
      name: 'subjudul',
      label: 'Subjudul',
      type: 'text',
      required: true,
      maxLength: 80,
      access: redaksi,
    },
    { name: 'kenapa', label: 'Kenapa program ini?', type: 'textarea', access: redaksi },
    ...(['tujuan', 'kegiatan'] as const).map((name) => ({
      name,
      label: name === 'tujuan' ? 'Tujuan' : 'Kegiatan',
      type: 'array' as const,
      access: redaksi,
      maxRows: name === 'tujuan' ? 6 : 8,
      fields: [{ name: 'teks', label: 'Teks', type: 'text' as const, required: true }],
    })),
    { name: 'bersamaSiapa', label: 'Bersama siapa', type: 'textarea', access: redaksi },
    { name: 'waktu', label: 'Waktu', type: 'text', access: redaksi },
    {
      name: 'fotoUtama',
      label: 'Foto utama',
      type: 'upload',
      relationTo: 'media',
      access: redaksi,
    },
    { name: 'urutan', label: 'Urutan', type: 'number', access: redaksi },
    {
      name: 'contoh',
      label: 'Contoh',
      type: 'checkbox',
      defaultValue: false,
      admin: sidebar,
      access: { create: isAdmin, update: isAdmin },
    },
  ],
}
