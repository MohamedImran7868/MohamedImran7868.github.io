// The first version of the site used /#/project style links, and before that it lived in /imran-portfolio/.
// Notes was one of the projects until December 2026.
const oldPages: Record<string, string> = {
  '': '/',
  '/about': '/#work',
  '/project': '/#projects',
  '/contact': '/#contact',
  '/projects/notes': '/#projects',
  '/ms/projects/notes': '/ms#projects',
};

const pageFor = (path: string) => oldPages[path.replace(/\/+$/, '')];

/** The new address for a link to the old site, if it is one. */
export const newAddressFor = ({ pathname, hash }: { pathname: string; hash: string }) => {
  const path = pathname.replace(/^\/imran-portfolio(?=\/|$)/, '');
  if (hash.startsWith('#/')) return pageFor(hash.slice(1));
  return path === pathname && path === '/' ? undefined : pageFor(path);
};
