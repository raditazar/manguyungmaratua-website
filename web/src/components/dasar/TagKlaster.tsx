import { LABEL_KLASTER, type KunciKlaster } from './label'
import styles from './Pil.module.css'

export function TagKlaster({ klaster }: { klaster: KunciKlaster }) {
  return (
    <span className={`${styles.pil} ${styles.klaster} ${styles[klaster]}`}>
      {LABEL_KLASTER[klaster]}
    </span>
  )
}
