import type { CollectionConfig } from 'payload'

import { isAdmin, isEditorAtauAdmin } from '../access'
import type { User } from '../payload-types'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna', plural: 'Pengguna' },
  admin: {
    useAsTitle: 'nama',
    defaultColumns: ['nama', 'peran', 'klaster'],
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 600000,
    tokenExpiration: 7200,
  },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: ({ req }) => {
      if (isEditorAtauAdmin({ req })) return true
      return req.user ? { id: { equals: req.user.id } } : false
    },
    update: ({ req }) => {
      if (isAdmin({ req })) return true
      return req.user ? { id: { equals: req.user.id } } : false
    },
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, originalDoc, req }) => {
        if (!data) return data
        if (operation === 'create' && !req.user) {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.peran = 'admin'
        }
        const peran = data.peran ?? originalDoc?.peran ?? 'kontributor'
        if (peran !== 'kontributor') data.klaster = null
        return data
      },
    ],
  },
  fields: [
    { name: 'nama', label: 'Nama', type: 'text', required: true },
    {
      name: 'peran',
      label: 'Peran',
      type: 'select',
      required: true,
      defaultValue: 'kontributor',
      access: { update: isAdmin },
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Kontributor', value: 'kontributor' },
      ],
    },
    {
      name: 'klaster',
      label: 'Klaster',
      type: 'select',
      access: { update: isAdmin },
      hasMany: false,
      admin: { condition: (data) => data.peran === 'kontributor' },
      options: [
        { label: 'Saintek', value: 'saintek' },
        { label: 'Soshum', value: 'soshum' },
        { label: 'Agro', value: 'agro' },
        { label: 'Medika', value: 'medika' },
        { label: 'Multidisipliner', value: 'multidisipliner' },
      ],
      validate: (value, { siblingData }) =>
        (siblingData as Partial<User>).peran !== 'kontributor' ||
        Boolean(value) ||
        'Klaster wajib bagi kontributor.',
    },
    {
      name: 'password',
      label: 'Kata sandi',
      type: 'text',
      hasMany: false,
      hidden: true,
      virtual: true,
      access: { read: () => false },
      validate: (value, { operation }) => {
        if (operation === 'update' && !value) return true
        return (
          (typeof value === 'string' && value.length >= 10) || 'Kata sandi minimal 10 karakter.'
        )
      },
    },
  ],
}
