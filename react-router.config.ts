import type { Config } from '@react-router/dev/config';
import { copyFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { projectSlugs } from './app/content/projects';
import { SITE_URL } from './app/lib/site';

const english = ['/', '/quick', ...projectSlugs.map((slug) => `/projects/${slug}`)];
const pages = [...english, ...english.map((path) => (path === '/' ? '/ms' : `/ms${path}`))];

// GitHub Pages serves folders with a slash at the end.
const publicUrl = (path: string) => `${SITE_URL}${path === '/' ? '/' : `${path}/`}`;

export default {
  ssr: false,
  prerender: pages,
  async buildEnd({ reactRouterConfig }) {
    const out = join(reactRouterConfig.buildDirectory, 'client');
    // GitHub Pages serves 404.html for unknown addresses.
    await copyFile(join(out, '__spa-fallback.html'), join(out, '404.html'));
    const urls = pages.map((path) => `  <url><loc>${publicUrl(path)}</loc></url>`).join('\n');
    await writeFile(
      join(out, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    );
  },
} satisfies Config;
