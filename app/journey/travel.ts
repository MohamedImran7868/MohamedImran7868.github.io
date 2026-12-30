import { pages } from '~/content/types';
import { prefersCalm } from '~/lib/motion';
import { look } from './kit/looks';
import { pageAt, TOTAL } from './plan';

type Glide = { from: number; to: number; done: number; seconds: number };

type Travel = {
  /** A ride in progress. */
  glide: Glide | null;
  /** True when the camera should skip ahead to the scroll position. */
  cut: boolean;
  /** The project the camera is moving in on, or backing away from. */
  project: { index: number; isOpen: boolean };
  /** The project whose case study was just closed, until the home page has gone back to it. */
  returnTo: number | null;
};

/** What the pages ask of the camera. The frame loop reads it. */
export const travel: Travel = { glide: null, cut: false, project: { index: 0, isOpen: false }, returnTo: null };

/** Pixels of scrolling for one screen of the journey. */
const screen = () => (document.documentElement.scrollHeight - window.innerHeight) / TOTAL;

/** How far along the visitor is, in screens. */
export const readPoint = () => window.scrollY / Math.max(1, screen());

export const scrollToPoint = (point: number) => window.scrollTo({ top: point * screen(), behavior: 'instant' });

/** Moves there at once, camera included. */
export const cutTo = (point: number) => {
  travel.glide = null;
  scrollToPoint(point);
  travel.cut = true;
};

/** Rides along to a place. Any scroll or touch by the visitor takes over. */
export const glideTo = (point: number) => {
  if (prefersCalm()) return cutTo(point);
  travel.glide = { from: readPoint(), to: point, done: 0, seconds: 2.2 };
};

const FADE = 380;

/** Goes straight to a place, behind a quick fade in the colour of the page it leads to. */
export const jumpTo = (point: number) => {
  travel.glide = null;
  const veil = document.getElementById('veil');
  const page = pages[pageAt(point).page];
  if (!veil || !page || prefersCalm()) return cutTo(point);
  const shades = look.pages[page][document.documentElement.dataset.theme === 'dark' ? 'night' : 'day'];
  veil.style.background = shades[1];
  veil.dataset.on = 'true';
  window.setTimeout(() => {
    cutTo(point);
    delete veil.dataset.on;
  }, FADE);
};

/** True when the home page is the 3D journey, and false when it is a plain page. */
export const isJourney = () => document.documentElement.dataset.mode === 'journey';
