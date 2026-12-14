'use client'

import { PublishButton, useAuth } from '@payloadcms/ui'
import type { PublishButtonClientProps } from 'payload'

import type { User } from '@/lib/cms/payload-types'

// Server sudah menolak publish dari kontributor; tombolnya disembunyikan supaya tidak menyesatkan.
export function TombolPublish(props: PublishButtonClientProps) {
  const { user } = useAuth<User>()
  if (user?.peran === 'kontributor') return null
  return <PublishButton {...props} />
}
