import * as migration_20261129_092125_initial from './20261129_092125_initial';
import * as migration_20261129_100934_forms from './20261129_100934_forms';

export const migrations = [
  {
    up: migration_20261129_092125_initial.up,
    down: migration_20261129_092125_initial.down,
    name: '20261129_092125_initial',
  },
  {
    up: migration_20261129_100934_forms.up,
    down: migration_20261129_100934_forms.down,
    name: '20261129_100934_forms'
  },
];
