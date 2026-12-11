import styles from './PilStatus.module.css'

export function PilStatus({ label }: { label: string }) {
  return (
    <p className={styles.pil}>
      <span className={styles.titik} aria-hidden="true" />
      {label}
    </p>
  )
}
