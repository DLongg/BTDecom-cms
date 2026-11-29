import * as migration_20261129_092125_initial from './20261129_092125_initial';
import * as migration_20261129_100934_forms from './20261129_100934_forms';
import * as migration_20261129_124018_recruitment_hero_partners from './20261129_124018_recruitment_hero_partners';

export const migrations = [
  {
    up: migration_20261129_092125_initial.up,
    down: migration_20261129_092125_initial.down,
    name: '20261129_092125_initial',
  },
  {
    up: migration_20261129_100934_forms.up,
    down: migration_20261129_100934_forms.down,
    name: '20261129_100934_forms',
  },
  {
    up: migration_20261129_124018_recruitment_hero_partners.up,
    down: migration_20261129_124018_recruitment_hero_partners.down,
    name: '20261129_124018_recruitment_hero_partners'
  },
];
