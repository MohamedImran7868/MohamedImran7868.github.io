import mira from '~/images/mira.webp';
import notes from '~/images/notes.webp';
import personManagement from '~/images/person-management.webp';
import pokedex from '~/images/pokedex.webp';
import type { ProjectSlug } from './projects';

// PocketLedger has no real screenshot yet, so the TV draws one.
export const pictures: Partial<Record<ProjectSlug, string>> = {
  mira,
  pokedex,
  'person-management': personManagement,
  notes,
};
