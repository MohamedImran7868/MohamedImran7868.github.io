import mira1 from '~/images/mira-1.webp';
import mira2 from '~/images/mira-2.webp';
import mira3 from '~/images/mira-3.webp';
import personManagement1 from '~/images/person-management-1.webp';
import pocketledger1 from '~/images/pocketledger-1.webp';
import pokedex1 from '~/images/pokedex-1.webp';
import pokedex2 from '~/images/pokedex-2.webp';
import pokedex3 from '~/images/pokedex-3.webp';
import talabiaChess1 from '~/images/talabia-chess-1.webp';
import talabiaChess2 from '~/images/talabia-chess-2.webp';
import talabiaChess3 from '~/images/talabia-chess-3.webp';
import type { ProjectSlug } from './projects';

/** Screens of each project. The first one is also shown on its device in the 3D scene. */
export const pictures: Record<ProjectSlug, [string, ...string[]]> = {
  pocketledger: [pocketledger1],
  mira: [mira1, mira2, mira3],
  pokedex: [pokedex1, pokedex2, pokedex3],
  'person-management': [personManagement1],
  'talabia-chess': [talabiaChess1, talabiaChess2, talabiaChess3],
};
