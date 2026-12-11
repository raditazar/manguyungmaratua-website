import { Forbidden, type CollectionBeforeChangeHook } from 'payload'

export const tegakkanReview: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.user?.peran === 'kontributor') {
    if (data._status === 'published' || !req.user.klaster) throw new Forbidden(req.t)
    data.klaster = req.user.klaster
  }
  return data
}
