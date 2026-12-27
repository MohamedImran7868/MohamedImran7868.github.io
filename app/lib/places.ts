import { type Place, places } from '~/content/types';
import { prefersCalm } from './motion';

export const elementOf = (place: Place) => document.getElementById(place);

/**
 * Where the visitor is between the places, 0 to 5.
 * Each place holds the camera for its middle and hands over near its edges.
 */
export const readStage = () =>
  places.slice(1).reduce((stage, place) => {
    const element = elementOf(place);
    if (!element) return stage;
    const top = element.getBoundingClientRect().top / window.innerHeight;
    return stage + Math.min(1, Math.max(0, (0.95 - top) / 0.75));
  }, 0);

export const goTo = (place: Place, { smoothly = true } = {}) =>
  elementOf(place)?.scrollIntoView({ behavior: smoothly && !prefersCalm() ? 'smooth' : 'instant' });
