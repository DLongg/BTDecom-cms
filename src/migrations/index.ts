import * as migration_20261129_092125_initial from './20261129_092125_initial';
import * as migration_20261129_100934_forms from './20261129_100934_forms';
import * as migration_20261129_124018_recruitment_hero_partners from './20261129_124018_recruitment_hero_partners';
import * as migration_20261203_102140_editor_permissions from './20261203_102140_editor_permissions';
import * as migration_20261203_114129_redirects_contact_seo from './20261203_114129_redirects_contact_seo';
import * as migration_20261203_120021_trash_audit_schedule from './20261203_120021_trash_audit_schedule';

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
    name: '20261129_124018_recruitment_hero_partners',
  },
  {
    up: migration_20261203_102140_editor_permissions.up,
    down: migration_20261203_102140_editor_permissions.down,
    name: '20261203_102140_editor_permissions',
  },
  {
    up: migration_20261203_114129_redirects_contact_seo.up,
    down: migration_20261203_114129_redirects_contact_seo.down,
    name: '20261203_114129_redirects_contact_seo',
  },
  {
    up: migration_20261203_120021_trash_audit_schedule.up,
    down: migration_20261203_120021_trash_audit_schedule.down,
    name: '20261203_120021_trash_audit_schedule'
  },
];
