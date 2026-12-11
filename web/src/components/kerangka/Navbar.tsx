'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { Tombol } from '@/components/dasar/Tombol'
import { Merek } from './Merek'
import { NAVIGASI, sedangAktif } from './navigasi'
import styles from './Navbar.module.css'

const BATAS_KACA = 24

export function Navbar({ proposalUrl }: { proposalUrl: string | null }) {
  const pathname = usePathname()
  const menuRef = useRef<HTMLDialogElement>(null)
  const [tergulir, setTergulir] = useState(false)

  useEffect(() => {
    const periksa = () => setTergulir(window.scrollY > BATAS_KACA)
    periksa()
    window.addEventListener('scroll', periksa, { passive: true })
    return () => window.removeEventListener('scroll', periksa)
  }, [])

  // Pindah halaman menutup menu HP.
  useEffect(() => {
    menuRef.current?.close()
  }, [pathname])

  const bukaMenu = () => menuRef.current?.showModal()
  const tutupMenu = () => menuRef.current?.close()

  return (
    <header className={styles.navbar} data-tergulir={tergulir || undefined}>
      <div className={`wadah ${styles.dalam}`}>
        <Merek />

        <nav className={styles.desktop} aria-label="Utama">
          <ul className={styles.daftar}>
            {NAVIGASI.map((t) => {
              const aktif = sedangAktif(pathname, t.href)
              return (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    className={styles.tautan}
                    aria-current={aktif ? 'page' : undefined}
                  >
                    {t.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {proposalUrl ? (
          <Tombol varian="teks" href={proposalUrl} download className={styles.cta}>
            Unduh proposal
          </Tombol>
        ) : null}

        <button
          type="button"
          className={styles.tombolMenu}
          aria-haspopup="dialog"
          aria-controls="menu-hp"
          onClick={bukaMenu}
        >
          Menu
        </button>
      </div>

      <dialog
        id="menu-hp"
        ref={menuRef}
        className={styles.menu}
        aria-label="Menu"
        data-lenis-prevent
      >
        <div className={`wadah ${styles.dalam}`}>
          <Merek />
          <button type="button" className={styles.tombolMenu} onClick={tutupMenu}>
            Tutup
          </button>
        </div>

        <nav className={`wadah ${styles.isiMenu}`} aria-label="Utama">
          <ul className={styles.daftarMenu}>
            {NAVIGASI.map((t) => {
              const aktif = sedangAktif(pathname, t.href)
              return (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    className={styles.tautanMenu}
                    aria-current={aktif ? 'page' : undefined}
                    onClick={tutupMenu}
                  >
                    {t.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          {proposalUrl ? (
            <Tombol varian="utama" href={proposalUrl} download lebar>
              Unduh proposal
            </Tombol>
          ) : null}
        </nav>
      </dialog>
    </header>
  )
}
