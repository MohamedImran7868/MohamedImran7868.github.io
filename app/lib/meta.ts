import type { Lang } from '~/content/types';
import { pathIn } from './language';
import { SITE_URL } from './site';

type Page = { lang: Lang; /** The English path. */ path: string; title: string; description: string; picture: string };

const address = (lang: Lang, path: string) => {
  const full = pathIn(lang, path);
  return `${SITE_URL}${full === '/' ? '/' : `${full}/`}`;
};

/** Title, description, share picture and language links for one page. */
export const pageMeta = ({ lang, path, title, description, picture }: Page) => [
  { title },
  { name: 'description', content: description },
  { property: 'og:type', content: 'website' },
  { property: 'og:title', content: title },
  { property: 'og:description', content: description },
  { property: 'og:url', content: address(lang, path) },
  { property: 'og:image', content: `${SITE_URL}/share/${picture}.jpg` },
  { property: 'og:locale', content: lang === 'ms' ? 'ms_MY' : 'en_US' },
  { name: 'twitter:card', content: 'summary_large_image' },
  { tagName: 'link', rel: 'canonical', href: address(lang, path) },
  { tagName: 'link', rel: 'alternate', hrefLang: 'en', href: address('en', path) },
  { tagName: 'link', rel: 'alternate', hrefLang: 'ms', href: address('ms', path) },
];
