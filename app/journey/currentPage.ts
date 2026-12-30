import { useSyncExternalStore } from 'react';
import type { Page } from '~/content/types';

let current: Page = 'hello';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const setCurrentPage = (page: Page) => {
  if (page === current) return;
  current = page;
  listeners.forEach((listener) => listener());
};

/** The page of the journey the visitor is on. */
export const useCurrentPage = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => 'hello' as Page,
  );
