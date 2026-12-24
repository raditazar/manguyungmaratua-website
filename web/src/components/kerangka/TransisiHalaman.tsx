'use client'

import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from 'react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { MinMar } from './MinMar'
import styles from './TransisiHalaman.module.css'

const PEMBUKA: Record<string, string> = {
  '/': 'pulang',
  '/maratua': 'buka peta',
  '/program': 'cek agenda',
  '/jurnal': 'buka catatan',
  '/galeri': 'buka album',
  '/tim': 'panggil kru',
  '/mitra': 'sapa mitra',
}
const LANJUTAN = ['siap berlayar', 'ikut arus', 'meluncur']
const Mulai = createContext<((tujuan: string) => void) | null>(null)
const Memuat = createContext<((aktif: boolean) => void) | null>(null)
export const MenujuBeranda = createContext(false)

export function Link({
  href,
  ...props
}: Omit<ComponentProps<typeof NextLink>, 'href' | 'onNavigate'> & { href: string }) {
  const mulai = useContext(Mulai)
  return (
    <NextLink
      {...props}
      href={href}
      onNavigate={() => {
        const { pathname } = new URL(href, location.href)
        if (
          pathname !== location.pathname &&
          (PEMBUKA[pathname] || pathname.startsWith('/program/'))
        ) {
          mulai?.(pathname)
        }
      }}
    />
  )
}

// Saat streaming, URL baru bisa aktif sementara kerangka daftar program masih terlihat.
export function PenandaMemuat() {
  const tandai = useContext(Memuat)
  useLayoutEffect(() => {
    tandai?.(true)
    return () => tandai?.(false)
  }, [tandai])
  return null
}

export function TransisiHalaman({ children }: { children: ReactNode }) {
  const [tujuan, setTujuan] = useState('')
  const [memuat, setMemuat] = useState(false)
  return (
    <Mulai.Provider value={setTujuan}>
      <Memuat.Provider value={setMemuat}>
        <MenujuBeranda.Provider value={tujuan === '/'}>{children}</MenujuBeranda.Provider>
      </Memuat.Provider>
      {tujuan && <Layar key={tujuan} tujuan={tujuan} memuat={memuat} tutup={setTujuan} />}
    </Mulai.Provider>
  )
}

function Layar({
  tujuan,
  memuat,
  tutup,
}: {
  tujuan: string
  memuat: boolean
  tutup: (tujuan: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()
  const kurangi = usePrefersReducedMotion()
  const [terbaca, setTerbaca] = useState(false)
  const selesai = pathname === tujuan && !memuat && (terbaca || kurangi)

  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    const batal = () => tutup('')
    const baca = setTimeout(() => setTerbaca(true), 1050)
    const batas = setTimeout(batal, 8000)
    window.addEventListener('popstate', batal)
    return () => {
      el.close()
      clearTimeout(baca)
      clearTimeout(batas)
      window.removeEventListener('popstate', batal)
    }
  }, [tutup])

  useEffect(() => {
    if (!selesai) return
    const akhir = setTimeout(() => tutup(''), kurangi ? 0 : 150)
    return () => clearTimeout(akhir)
  }, [selesai, kurangi, tutup])

  return (
    <dialog
      ref={dialog}
      className={styles.layar}
      data-selesai={selesai || undefined}
      data-lenis-prevent
      aria-label="Memuat halaman"
      onCancel={() => tutup('')}
    >
      <span role="status" className="sr-only">
        Memuat halaman…
      </span>
      <AnimasiMinMar tujuan={tujuan} />
    </dialog>
  )
}

export function AnimasiMinMar({ tujuan }: { tujuan: string }) {
  const [putaran, setPutaran] = useState(0)
  const pembuka = PEMBUKA[tujuan] ?? 'intip kegiatan'
  const teks = 'MinMar ' + (putaran === 0 ? pembuka : LANJUTAN[putaran - 1])

  return (
    <div
      className={styles.baris}
      aria-hidden="true"
      onAnimationIteration={(e) => {
        if (e.target instanceof SVGSVGElement) setPutaran((n) => (n + 1) % (LANJUTAN.length + 1))
      }}
    >
      <MinMar />
      <span className={styles.teks} key={teks}>
        {Array.from(teks, (huruf, i) =>
          huruf === ' ' ? (
            ' '
          ) : (
            <span
              key={i}
              className={styles.huruf}
              style={{ '--jeda': `${(i * 160) / (teks.length - 1)}ms` } as CSSProperties}
            >
              {huruf}
            </span>
          ),
        )}
        <span className={styles.buih}>
          <i />
          <i />
          <i />
        </span>
      </span>
    </div>
  )
}
