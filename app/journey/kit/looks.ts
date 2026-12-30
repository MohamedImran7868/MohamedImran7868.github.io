type Shades = [middle: string, edge: string];

/** Silver and graphite. Each page has the light in the middle and the colour at the edge, by day and by night. */
export const look = {
  ink: '#14181E',
  paper: '#F5F7F9',
  accent: { day: '#1F4FD0', night: '#8FB0FF' },
  pages: {
    hello: { day: ['#FFFFFF', '#CBD1D8'], night: ['#343A44', '#0E1115'], isDeep: false },
    projects: { day: ['#FFFFFF', '#D3D9DF'], night: ['#2B3039', '#0E1115'], isDeep: false },
    work: { day: ['#363D48', '#0F1216'], night: ['#262C35', '#090B0E'], isDeep: true },
    approach: { day: ['#FDFDFE', '#C6CDD5'], night: ['#323843', '#0D1014'], isDeep: false },
    contact: { day: ['#2A313C', '#090B0E'], night: ['#1F242D', '#060709'], isDeep: true },
  } satisfies Record<string, { day: Shades; night: Shades; isDeep: boolean }>,
};

/** The name the font has once the site has loaded it. */
export const FONT = '"Manrope Variable", sans-serif';
