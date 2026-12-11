'use client'

import { ReactLenis } from 'lenis/react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

export function SmoothScroll() {
  const kurangiGerak = usePrefersReducedMotion()

  if (kurangiGerak) return null

  return <ReactLenis root options={{ lerp: 0.1, anchors: true }} />
}
