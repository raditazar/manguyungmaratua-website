// Tanggal KKN ditulis dalam waktu Maratua (WITA).
export function formatTanggal(iso: string | null): string | null {
  if (!iso) return null
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Makassar',
  }).format(new Date(iso))
}
