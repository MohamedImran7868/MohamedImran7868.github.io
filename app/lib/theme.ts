import { useSyncExternalStore } from 'react';
import { store } from './storage';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'theme';
export const LANGUAGE_KEY = 'language';

/**
 * Runs in <head> before the first paint, so the page never flashes the wrong colours, language or layout.
 * The home page is the 3D journey only on devices with a graphics card. Everyone else gets a plain page.
 */
export const beforePaint = `(function(){var d=document.documentElement,g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
d.dataset.theme=g('${THEME_KEY}')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
if(location.pathname==='/'&&g('${LANGUAGE_KEY}')==='ms')location.replace('/ms/'+location.hash);
try{var c=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});if(c){d.dataset.mode='journey';c.getExtension('WEBGL_lose_context')?.loseContext()}}catch(e){}})()`;

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export const toggleTheme = () => {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store(THEME_KEY, next);
  listeners.forEach((listener) => listener());
};

export const useTheme = () => useSyncExternalStore(subscribe, currentTheme, () => 'light' as Theme);
