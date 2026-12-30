import mira from '~/images/mira.webp';
import notes from '~/images/notes.webp';
import personManagement from '~/images/person-management.webp';
import pocketledger from '~/images/pocketledger.webp';
import pokedex from '~/images/pokedex.webp';
import type { ProjectSlug } from './projects';

export const pictures: Record<ProjectSlug, string> = {
  pocketledger,
  mira,
  pokedex,
  'person-management': personManagement,
  notes,
};
