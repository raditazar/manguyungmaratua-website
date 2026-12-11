import styles from './Bab1Poster.module.css'

type Lapisan = {
  nama: string
  className: string
  w960: [number, number]
  w1920: [number, number]
  sizes: string
  utama?: boolean
}

const LAPISAN: Lapisan[] = [
  {
    nama: 'bab1-01-langit',
    className: styles.langit,
    w960: [960, 540],
    w1920: [1920, 1080],
    sizes: 'max(100vw, 178vh)',
    utama: true,
  },
  {
    nama: 'bab1-02-awan',
    className: styles.awan,
    w960: [960, 252],
    w1920: [1920, 504],
    sizes: 'max(100vw, 178vh)',
  },
  {
    nama: 'bab1-03-pulau-jauh',
    className: styles.pulau,
    w960: [854, 55],
    w1920: [1707, 110],
    sizes: '(max-aspect-ratio: 3/4) 160vh, 50vw',
  },
  {
    nama: 'bab1-04-laut',
    className: styles.laut,
    w960: [960, 540],
    w1920: [1920, 1080],
    sizes: 'max(100vw, 178vh)',
    utama: true,
  },
  {
    nama: 'bab1-06-penyu',
    className: styles.penyu,
    w960: [554, 323],
    w1920: [1108, 646],
    sizes: '(max-aspect-ratio: 3/4) 55vw, 16vw',
  },
]

const src = (lebar: 960 | 1920, nama: string) => `/landing/bab1/${lebar}/${nama}.webp`

export function Bab1Poster() {
  return (
    <div className={styles.adegan} aria-hidden="true">
      <div className={styles.bingkai}>
        {LAPISAN.map((l) => (
          // Lapisan statis dari public/ dengan srcset buatan sendiri, jadi next/image tidak diperlukan.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={l.nama}
            className={l.className}
            src={src(960, l.nama)}
            srcSet={`${src(960, l.nama)} ${l.w960[0]}w, ${src(1920, l.nama)} ${l.w1920[0]}w`}
            sizes={l.sizes}
            width={l.w960[0]}
            height={l.w960[1]}
            alt=""
            decoding="async"
            fetchPriority={l.utama ? 'high' : 'auto'}
          />
        ))}
      </div>
    </div>
  )
}
