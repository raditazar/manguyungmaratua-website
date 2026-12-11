import * as migration_20261211_172127_awal from './20261211_172127_awal';
import * as migration_20261211_190746_program from './20261211_190746_program';

export const migrations = [
  {
    up: migration_20261211_172127_awal.up,
    down: migration_20261211_172127_awal.down,
    name: '20261211_172127_awal',
  },
  {
    up: migration_20261211_190746_program.up,
    down: migration_20261211_190746_program.down,
    name: '20261211_190746_program'
  },
];
