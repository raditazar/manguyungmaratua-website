'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

// Seperempat jarak gulir tersisa untuk membaca pengantar di atas foto penuh.
const PORSI_EKSPANSI = 0.75

/**
 * Hero yang foto tengahnya membesar mengikuti posisi gulir asli (Lenis ikut menggerakkan window,
 * jadi event scroll tetap sinkron). Gerak hanya aktif bila ada foto dan pengguna tidak meminta
 * kurangi gerakan; tanpa itu hero setinggi satu layar dan tidak menahan gulir.
 */
export function HeroEkspansi({
  className,
  bisaGerak,
  children,
}: {
  className?: string
  bisaGerak: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const kurangiGerak = usePrefersReducedMotion()
  const gerak = bisaGerak && !kurangiGerak

  useEffect(() => {
    const el = ref.current
    const panggung = el?.firstElementChild as HTMLElement | null
    if (!el || !panggung || !gerak) return

    const hitung = () => {
      const jarak = el.offsetHeight - panggung.offsetHeight
      const p = jarak > 0 ? -el.getBoundingClientRect().top / jarak / PORSI_EKSPANSI : 0
      el.style.setProperty('--p', Math.min(Math.max(p, 0), 1).toFixed(4))
      el.toggleAttribute('data-penuh', p >= 1)
    }
    hitung()
    window.addEventListener('scroll', hitung, { passive: true })
    window.addEventListener('resize', hitung)
    return () => {
      window.removeEventListener('scroll', hitung)
      window.removeEventListener('resize', hitung)
      el.style.removeProperty('--p')
      el.removeAttribute('data-penuh')
    }
  }, [gerak])

  return (
    <section
      ref={ref}
      id="hero"
      className={className}
      aria-labelledby="judul-hero"
      data-ekspansi
      data-gerak={gerak || undefined}
    >
      {children}
    </section>
  )
}
