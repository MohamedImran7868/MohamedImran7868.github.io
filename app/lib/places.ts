import { type Place, places } from '~/content/types';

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

/** Goes straight to a place. The page jumps and the camera flies there, without passing the places in between. */
export const goTo = (place: Place) => elementOf(place)?.scrollIntoView({ behavior: 'instant' });
