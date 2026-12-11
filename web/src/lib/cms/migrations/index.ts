import * as migration_20261211_172127_awal from './20261211_172127_awal'

export const migrations = [
  {
    up: migration_20261211_172127_awal.up,
    down: migration_20261211_172127_awal.down,
    name: '20261211_172127_awal',
  },
]
