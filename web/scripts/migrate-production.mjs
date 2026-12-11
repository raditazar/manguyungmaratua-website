import { spawnSync } from 'node:child_process'

// Skema produksi hanya berubah lewat migrasi. Build pratinjau dan lokal tidak menyentuh database.
if (process.env.VERCEL_ENV !== 'production') {
  console.log('Lewati migrasi: bukan build produksi.')
  process.exit(0)
}

const hasil = spawnSync('pnpm', ['payload', 'migrate'], { stdio: 'inherit', shell: true })
process.exit(hasil.status ?? 1)
