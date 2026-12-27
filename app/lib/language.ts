import { useLocation } from 'react-router';
import { en } from '~/content/en';
import { ms } from '~/content/ms';
import type { Lang, Words } from '~/content/types';

const words: Record<Lang, Words> = { en, ms };

export const languageOf = (pathname: string): Lang => (/^\/ms(\/|$)/.test(pathname) ? 'ms' : 'en');

export const wordsFor = (lang: Lang) => words[lang];

/** Address of a page in a language. `path` is the English one, such as "/quick". */
export const pathIn = (lang: Lang, path: string) => {
  if (lang === 'en') return path;
  return path === '/' ? '/ms' : `/ms${path}`;
};

export const englishPath = (pathname: string) => pathname.replace(/^\/ms(?=\/|$)/, '').replace(/\/+$/, '') || '/';

export const useLanguage = () => {
  const { pathname } = useLocation();
  const lang = languageOf(pathname);
  return { lang, w: words[lang], path: englishPath(pathname), to: (path: string) => pathIn(lang, path) };
};
