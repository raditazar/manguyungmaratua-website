import { LABEL_KAMPUNG, type Kampung } from '@/types/contract'

export function labelLokasi(kampung: Kampung[]) {
  return kampung.map((k) => LABEL_KAMPUNG[k]).join(' · ')
}
