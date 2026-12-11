import type { Access, AccessArgs } from 'payload'

type PermintaanAkses = Pick<AccessArgs, 'req'>

export const isAdmin = ({ req }: PermintaanAkses): boolean => req.user?.peran === 'admin'

export const isEditorAtauAdmin = ({ req }: PermintaanAkses): boolean =>
  req.user?.peran === 'admin' || req.user?.peran === 'editor'

export const isLoggedIn = ({ req }: PermintaanAkses): boolean => Boolean(req.user)

export const publik = (): boolean => true

export const klasterSendiri: Access = ({ req }) => {
  if (isEditorAtauAdmin({ req })) return true
  if (req.user?.peran !== 'kontributor' || !req.user.klaster) return false
  return { klaster: { equals: req.user.klaster } }
}
