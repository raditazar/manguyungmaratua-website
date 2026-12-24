import { useSyncExternalStore } from 'react'

export type ModeLanding = 'poster' | '3d'

const KURANGI_GERAK = '(prefers-reduced-motion: reduce)'

interface NavigatorLengkap extends Navigator {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

let webgl: boolean | null = null
function adaWebgl() {
  if (webgl === null) {
    const konteks = document.createElement('canvas').getContext('webgl2')
    webgl = !!konteks
    konteks?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webgl
}

/**
 * Kriteria versi tanpa 3D (TECH-SPEC 9, PRD B4), selain uji WebGL. `?mode=poster|3d` memaksa salah satunya untuk uji.
 * Isinya juga disisipkan sebagai skrip inline (Tirai.tsx), jadi tidak boleh memakai apa pun dari luar fungsi ini.
 */
export function layak3d(): boolean {
  const paksa = new URLSearchParams(location.search).get('mode')
  if (paksa === 'poster' || paksa === '3d') return paksa === '3d'
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const nav = navigator as NavigatorLengkap
  if (nav.connection?.saveData || /2g|3g/.test(nav.connection?.effectiveType ?? '')) return false
  return (nav.deviceMemory ?? 8) >= 4 && (nav.hardwareConcurrency || 8) >= 4
}

function modeSekarang(): ModeLanding {
  if (!layak3d()) return 'poster'
  const paksa = new URLSearchParams(location.search).get('mode') === '3d'
  return paksa || adaWebgl() ? '3d' : 'poster'
}

function langganan(ubah: () => void) {
  const mq = matchMedia(KURANGI_GERAK)
  mq.addEventListener('change', ubah)
  return () => mq.removeEventListener('change', ubah)
}

/** Poster atau 3D untuk landing. Di server dan sebelum hidrasi selalu poster (PRD B3). */
export function useModeLanding(): ModeLanding {
  return useSyncExternalStore(langganan, modeSekarang, () => 'poster')
}
