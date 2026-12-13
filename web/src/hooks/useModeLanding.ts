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

/** Kriteria versi tanpa 3D (TECH-SPEC 9, PRD B4). `?mode=poster|3d` memaksa salah satunya untuk uji. */
function modeSekarang(): ModeLanding {
  const paksa = new URLSearchParams(location.search).get('mode')
  if (paksa === 'poster' || paksa === '3d') return paksa
  if (matchMedia(KURANGI_GERAK).matches) return 'poster'
  const nav = navigator as NavigatorLengkap
  if (nav.connection?.saveData || /2g|3g/.test(nav.connection?.effectiveType ?? '')) return 'poster'
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency || 8) < 4) return 'poster'
  return adaWebgl() ? '3d' : 'poster'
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
