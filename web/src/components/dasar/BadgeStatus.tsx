import { LABEL_STATUS, type KunciStatus } from './label'
import styles from './Pil.module.css'

export function BadgeStatus({ status }: { status: KunciStatus }) {
  return (
    <span className={`${styles.pil} ${styles.status} ${styles[status]}`}>
      {LABEL_STATUS[status]}
    </span>
  )
}
