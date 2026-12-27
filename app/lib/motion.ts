import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (listener: () => void) => {
  const media = matchMedia(QUERY);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
};

export const prefersCalm = () => matchMedia(QUERY).matches;

/** True when the visitor asked their device for less motion. */
export const useCalm = () => useSyncExternalStore(subscribe, prefersCalm, () => false);
